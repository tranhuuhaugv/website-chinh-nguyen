import express, { type NextFunction, type Request, type Response } from "express";
import { config } from "./config";
import { generateAiReply } from "./services/ai";
import { sendSenderAction, sendTextMessage, verifyMetaSignature } from "./services/messenger";
import { getInventoryOverview, syncInventory } from "./services/sheet";
import { storage } from "./services/storage";

interface RequestWithRawBody extends Request {
  rawBody?: Buffer;
}

interface MessengerEvent {
  sender?: { id: string };
  recipient?: { id: string };
  timestamp?: number;
  message?: {
    mid?: string;
    text?: string;
    is_echo?: boolean;
    app_id?: number;
    attachments?: Array<{ type: string }>;
  };
  postback?: {
    mid?: string;
    title?: string;
    payload?: string;
  };
}

interface MessengerWebhookBody {
  object?: string;
  entry?: Array<{
    id?: string;
    messaging?: MessengerEvent[];
  }>;
}

const app = express();

// Lưu rawBody để verify chữ ký x-hub-signature-256 từ Meta
app.use(
  express.json({
    verify: (req, _res, buf) => {
      (req as RequestWithRawBody).rawBody = buf;
    },
  })
);

// Middleware bảo vệ API quản trị
function requireAdminKey(req: Request, res: Response, next: NextFunction) {
  if (!config.adminApiKey) {
    res.status(403).json({ error: "Chưa cấu hình ADMIN_API_KEY trong .env" });
    return;
  }
  const key = req.header("x-admin-key") || req.query.key;
  if (key !== config.adminApiKey) {
    res.status(401).json({ error: "Sai hoặc thiếu x-admin-key" });
    return;
  }
  next();
}

// ==============================================
// 1. HEALTH CHECK
// ==============================================
app.get("/health", async (_req, res) => {
  let sheetInfo: Record<string, unknown> = { ok: false };
  try {
    const overview = await getInventoryOverview(1);
    sheetInfo = {
      ok: true,
      source: overview.source,
      totalRows: overview.totalRows,
      lastSyncedAt: overview.lastSyncedAt,
    };
  } catch (err) {
    sheetInfo = {
      ok: false,
      error: err instanceof Error ? err.message : "Sheet error",
    };
  }

  res.json({
    status: "ok",
    aiProvider: config.aiProvider,
    aiModel: config.aiProvider === "openai" ? config.openaiModel : config.geminiModel,
    sheet: sheetInfo,
  });
});

// ==============================================
// 2. META MESSENGER WEBHOOK
// ==============================================
app.get("/webhook", (req, res) => {
  const mode = req.query["hub.mode"];
  const token = req.query["hub.verify_token"];
  const challenge = req.query["hub.challenge"];

  if (mode === "subscribe" && token === config.metaVerifyToken) {
    console.log("[Webhook] Xác thực thành công với Meta!");
    res.status(200).send(challenge);
    return;
  }

  console.warn("[Webhook] Xác thực thất bại: sai verify_token.");
  res.sendStatus(403);
});

app.post("/webhook", (req, res) => {
  const signature = req.header("x-hub-signature-256");
  const rawBody = (req as RequestWithRawBody).rawBody;

  if (!verifyMetaSignature(rawBody, signature)) {
    console.warn("[Webhook] Chữ ký x-hub-signature-256 không hợp lệ!");
    res.sendStatus(403);
    return;
  }

  const body = req.body as MessengerWebhookBody;
  if (body.object !== "page") {
    res.sendStatus(404);
    return;
  }

  // Trả 200 OK ngay lập tức để Meta không timeout hoặc gửi lại (retry)
  res.status(200).send("EVENT_RECEIVED");

  for (const entry of body.entry || []) {
    for (const event of entry.messaging || []) {
      handleMessagingEvent(event).catch((err) => {
        console.error("[Webhook] Lỗi xử lý sự kiện:", err);
      });
    }
  }
});

async function handleMessagingEvent(event: MessengerEvent): Promise<void> {
  const senderId = event.sender?.id;
  const recipientId = event.recipient?.id;

  // 1) Phát hiện tin nhắn echo từ Fanpage (nhân viên tự vào rep khách)
  if (event.message?.is_echo) {
    const mid = event.message.mid || "";
    const customerPsid = recipientId;

    // Nếu không phải tin nhắn do chính bot gửi -> nhân viên thật vừa trả lời!
    if (customerPsid && !storage.isBotSentMid(mid) && !event.message.app_id) {
      storage.pauseBot(
        customerPsid,
        config.humanHandoverMinutes,
        "Nhân viên đã trực tiếp trả lời trên Fanpage"
      );
      console.log(
        `[Handover] Phát hiện nhân viên trả lời khách ${customerPsid} -> Tạm dừng bot ${config.humanHandoverMinutes} phút.`
      );
    }
    return;
  }

  if (!senderId) return;

  // 2) Chống xử lý trùng khi Meta retry
  const mid = event.message?.mid || event.postback?.mid;
  if (mid) {
    if (storage.isProcessedMid(mid)) {
      return;
    }
    storage.markProcessedMid(mid);
  }

  // 3) Nếu bot đang tạm dừng cho khách này (đã nhường nhân viên) -> bỏ qua
  if (storage.isBotPaused(senderId)) {
    console.log(`[Handover] Đang tạm dừng bot cho khách ${senderId}, bỏ qua tin nhắn.`);
    return;
  }

  // 4) Trích xuất nội dung khách nhắn
  let userText = (event.message?.text || event.postback?.title || "").trim();
  if (!userText && event.message?.attachments?.length) {
    const firstType = event.message.attachments[0]?.type;
    if (firstType === "image") {
      userText =
        "[Khách vừa gửi 1 hình ảnh mà không kèm chữ. Hãy hỏi khéo khách tên sản phẩm hoặc nhu cầu để em tra kho nhanh nhé]";
    } else {
      return;
    }
  }

  if (!userText) return;

  console.log(`[Messenger] Khách (${senderId}): ${userText}`);

  try {
    await sendSenderAction(senderId, "mark_seen");
    await sendSenderAction(senderId, "typing_on");

    const { replyText, handedOff } = await generateAiReply(senderId, userText);

    await sendTextMessage(senderId, replyText);
    await sendSenderAction(senderId, "typing_off");

    console.log(
      `[Messenger] Bot -> (${senderId})${handedOff ? " [HANDOFF]" : ""}: ${replyText.slice(0, 100)}...`
    );
  } catch (err) {
    await sendSenderAction(senderId, "typing_off");
    console.error(`[Messenger] Lỗi trả lời khách ${senderId}:`, err);
  }
}

// ==============================================
// 3. API QUẢN TRỊ & TEST LOCAL
// ==============================================
app.get("/api/conversations", requireAdminKey, (_req, res) => {
  res.json({ conversations: storage.listConversations() });
});

app.post("/api/pause/:psid", requireAdminKey, (req, res) => {
  const psid = String(req.params.psid);
  const minutes = Number(req.body?.minutes) || config.humanHandoverMinutes;
  storage.pauseBot(psid, minutes, "Tạm dừng thủ công qua API");
  res.json({ ok: true, psid, pausedMinutes: minutes });
});

app.post("/api/resume/:psid", requireAdminKey, (req, res) => {
  const psid = String(req.params.psid);
  storage.resumeBot(psid);
  res.json({ ok: true, psid, paused: false });
});

app.post("/api/refresh-sheet", requireAdminKey, async (_req, res) => {
  try {
    const data = await syncInventory(true);
    res.json({
      ok: true,
      source: data.source,
      totalRows: data.items.length,
      inStockCount: data.items.filter((i) => i.soLuong > 0).length,
      headers: data.headers,
    });
  } catch (err) {
    res.status(500).json({
      ok: false,
      error: err instanceof Error ? err.message : "Lỗi đồng bộ Google Sheet",
    });
  }
});

app.post("/api/test-chat", requireAdminKey, async (req, res) => {
  const psid = String(req.body?.psid || "local-test-user");
  const message = String(req.body?.message || "").trim();
  if (!message) {
    res.status(400).json({ error: "Thiếu field 'message'" });
    return;
  }

  try {
    const result = await generateAiReply(psid, message);
    res.json({ ok: true, ...result });
  } catch (err) {
    res.status(500).json({
      ok: false,
      error: err instanceof Error ? err.message : "Lỗi AI",
    });
  }
});

// Khởi động server
app.listen(config.port, () => {
  console.log("==============================================");
  console.log(`Fanpage Messenger AI Bot đang chạy tại cổng ${config.port}`);
  console.log(
    `AI Provider : ${config.aiProvider.toUpperCase()} (${
      config.aiProvider === "openai" ? config.openaiModel : config.geminiModel
    })`
  );
  console.log(
    `Google Sheet: ${
      config.googleSheetId ? `${config.googleSheetId} [${config.googleSheetName}]` : "Đang dùng dữ liệu mẫu (chưa gắn Sheet ID)"
    }`
  );
  console.log("==============================================");

  // Preload kho Google Sheet lúc khởi động
  syncInventory(true).catch((err) => {
    console.warn("[Sheet] Cảnh báo lúc khởi động:", err instanceof Error ? err.message : err);
  });
});
