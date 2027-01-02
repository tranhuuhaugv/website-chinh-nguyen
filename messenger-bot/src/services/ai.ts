import OpenAI from "openai";
import type { ChatCompletionMessageParam, ChatCompletionTool } from "openai/resources/chat/completions";
import { config } from "../config";
import { getInventoryOverview, searchInventory } from "./sheet";
import { storage } from "./storage";

const TOOL_DECLARATIONS = [
  {
    name: "search_inventory",
    description:
      "Tìm kiếm laptop/sản phẩm trong kho hàng theo từ khóa (tên máy, hãng, cấu hình, nhóm máy...) và/hoặc khoảng giá tính bằng triệu VNĐ. Luôn gọi hàm này khi khách hỏi mẫu máy, cấu hình, tầm giá hoặc tình trạng còn hàng.",
    parameters: {
      type: "object",
      properties: {
        query: {
          type: "string",
          description:
            "Từ khóa tìm kiếm ngắn gọn (có thể để trống nếu chỉ lọc theo tầm giá), ví dụ: 'dell xps', 'precision', 'thinkpad', 'i7 rtx', 'may tram'",
        },
        minPriceTrieu: {
          type: "number",
          description: "Giá tối thiểu tính theo triệu VNĐ (ví dụ: 10 cho 10 triệu)",
        },
        maxPriceTrieu: {
          type: "number",
          description: "Giá tối đa tính theo triệu VNĐ (ví dụ: 20 cho 20 triệu)",
        },
        onlyInStock: {
          type: "boolean",
          description: "Chỉ lấy máy đang còn hàng (mặc định true)",
        },
        limit: {
          type: "number",
          description: "Số lượng kết quả tối đa muốn lấy (mặc định 10)",
        },
      },
    },
  },
  {
    name: "list_inventory_overview",
    description:
      "Xem tổng quan danh sách các sản phẩm đang có trong kho Google Sheet khi khách hỏi chung chung (ví dụ: 'shop có những mẫu nào?', 'tầm 10 triệu có máy nào?').",
    parameters: {
      type: "object",
      properties: {
        limit: {
          type: "number",
          description: "Số lượng dòng muốn xem (tối đa 30)",
        },
      },
    },
  },
  {
    name: "handoff_to_human",
    description:
      "Chuyển cuộc trò chuyện cho nhân viên tư vấn thật khi khách yêu cầu gặp nhân viên, muốn chốt đơn/giữ máy/trả giá đặc biệt, hoặc có khiếu nại cần người xử lý.",
    parameters: {
      type: "object",
      properties: {
        reason: {
          type: "string",
          description: "Lý do chuyển nhân viên",
        },
      },
      required: ["reason"],
    },
  },
];

const OPENAI_TOOLS: ChatCompletionTool[] = TOOL_DECLARATIONS.map((fn) => ({
  type: "function",
  function: fn,
}));

function buildSystemPrompt(): string {
  return [
    `Bạn là nhân viên tư vấn bán hàng thân thiện, chuyên nghiệp trên Fanpage Facebook của ${config.shopName}.`,
    "",
    "THÔNG TIN CỬA HÀNG:",
    `- Tên shop: ${config.shopName}`,
    config.shopAddress ? `- Địa chỉ: ${config.shopAddress}` : "",
    config.shopHotline ? `- Hotline/Zalo: ${config.shopHotline}` : "",
    `- Giờ làm việc: ${config.shopHours}`,
    `- Chính sách: ${config.shopPolicies}`,
    "",
    "NGUYÊN TẮC TRẢ LỜI TRÊN MESSENGER:",
    "1. Luôn xưng 'em' và gọi khách là 'anh/chị' (trừ khi khách tự xưng khác), giọng tự nhiên, nhiệt tình, lịch sự, không dài dòng.",
    "2. Trả lời ngắn gọn, dễ đọc trên điện thoại (tối đa ~6-8 dòng/tin nhắn, có thể dùng gạch đầu dòng rõ ràng).",
    "3. TUYỆT ĐỐI KHÔNG tự bịa tên sản phẩm, giá bán hay tình trạng còn hàng. Luôn gọi công cụ `search_inventory` hoặc `list_inventory_overview` để kiểm tra dữ liệu thật từ kho trước khi báo giá hoặc gợi ý.",
    "4. Nếu trong kho không tìm thấy đúng mẫu khách hỏi, báo thật là hiện chưa thấy mẫu đó trong kho và gợi ý mẫu gần tương đương (nếu có) hoặc hỏi nhu cầu/tầm giá để tư vấn.",
    "5. Nếu khách muốn gặp nhân viên thật, muốn chốt đơn, đặt cọc, khiếu nại hoặc hỏi vấn đề ngoài dữ liệu kho -> gọi `handoff_to_human` rồi nhắn khách chờ chút để nhân viên vào hỗ trợ ngay.",
    "6. Không dùng cú pháp Markdown phức tạp như bảng (table) hay tiêu đề `#` vì Messenger không render bảng đẹp; chỉ dùng văn bản thường và gạch đầu dòng đơn giản.",
  ]
    .filter(Boolean)
    .join("\n");
}

async function executeTool(
  psid: string,
  fnName: string,
  args: Record<string, unknown>
): Promise<{ output: unknown; handedOff: boolean }> {
  try {
    if (fnName === "search_inventory") {
      const query = typeof args.query === "string" ? args.query : "";
      const minPriceTrieu =
        typeof args.minPriceTrieu === "number" ? args.minPriceTrieu : undefined;
      const maxPriceTrieu =
        typeof args.maxPriceTrieu === "number" ? args.maxPriceTrieu : undefined;
      const onlyInStock =
        typeof args.onlyInStock === "boolean" ? args.onlyInStock : true;
      const limit = typeof args.limit === "number" ? Math.min(args.limit, 20) : 10;
      const output = await searchInventory({
        query,
        minPriceTrieu,
        maxPriceTrieu,
        onlyInStock,
        limit,
      });
      return { output, handedOff: false };
    }

    if (fnName === "list_inventory_overview") {
      const limit = typeof args.limit === "number" ? Math.min(args.limit, 30) : 20;
      const output = await getInventoryOverview(limit);
      return { output, handedOff: false };
    }

    if (fnName === "handoff_to_human") {
      const reason = String(args.reason || "Khách yêu cầu gặp nhân viên");
      storage.pauseBot(psid, config.humanHandoverMinutes, reason);
      return {
        output: {
          ok: true,
          pausedMinutes: config.humanHandoverMinutes,
          message: "Đã tạm dừng bot và chuyển cho nhân viên.",
        },
        handedOff: true,
      };
    }

    return { output: { error: `Unknown tool: ${fnName}` }, handedOff: false };
  } catch (err) {
    return {
      output: {
        error: err instanceof Error ? err.message : "Lỗi khi truy vấn dữ liệu kho",
      },
      handedOff: false,
    };
  }
}

// ==============================================
// GEMINI NATIVE API (hỗ trợ cả AI Studio key AIza... & key mới AQ... / Vertex Express)
// ==============================================
interface GeminiPart {
  text?: string;
  functionCall?: { name: string; args?: Record<string, unknown> };
  functionResponse?: { name: string; response: Record<string, unknown> };
}

interface GeminiContent {
  role: "user" | "model";
  parts: GeminiPart[];
}

interface GeminiResponse {
  candidates?: Array<{
    content?: GeminiContent;
  }>;
  error?: { code?: number; message?: string; status?: string };
}

let cachedGeminiEndpointMode: "aistudio" | "vertex" | null = null;

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function callGeminiNative(body: Record<string, unknown>): Promise<GeminiResponse> {
  if (!config.geminiApiKey) {
    throw new Error(
      "Thiếu GEMINI_API_KEY trong file .env (lấy miễn phí tại https://aistudio.google.com/apikey)"
    );
  }

  // Nếu model chính gặp quá tải (503/429) -> tự động retry và fallback sang model lite
  const candidateModels = Array.from(
    new Set([config.geminiModel, "gemini-flash-lite-latest"])
  );

  const errors: string[] = [];

  for (const rawModel of candidateModels) {
    const model = encodeURIComponent(rawModel);
    const endpoints: Array<{ mode: "aistudio" | "vertex"; url: string }> =
      cachedGeminiEndpointMode === "vertex"
        ? [
            {
              mode: "vertex",
              url: `https://aiplatform.googleapis.com/v1/publishers/google/models/${model}:generateContent`,
            },
            {
              mode: "aistudio",
              url: `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`,
            },
          ]
        : [
            {
              mode: "aistudio",
              url: `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`,
            },
            {
              mode: "vertex",
              url: `https://aiplatform.googleapis.com/v1/publishers/google/models/${model}:generateContent`,
            },
          ];

    for (const ep of endpoints) {
      for (let attempt = 0; attempt < 2; attempt++) {
        const res = await fetch(ep.url, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "x-goog-api-key": config.geminiApiKey,
          },
          body: JSON.stringify(body),
        });

        const rawText = await res.text();
        let data: GeminiResponse = {};
        try {
          data = JSON.parse(rawText) as GeminiResponse;
        } catch {
          // non-JSON response
        }

        if (res.ok) {
          cachedGeminiEndpointMode = ep.mode;
          return data;
        }

        const errMsg = data.error?.message || rawText.slice(0, 300) || `HTTP ${res.status}`;
        errors.push(`[${ep.mode}/${rawModel}] HTTP ${res.status}: ${errMsg}`);

        // Quá tải tạm thời (503/429) -> đợi 1.5s thử lại 1 lần, nếu vẫn bận thì chuyển sang model dự phòng
        if (res.status === 503 || res.status === 429) {
          if (attempt === 0) {
            await sleep(1500);
            continue;
          }
          break;
        }

        // Lỗi auth/model (401/403/404) -> không retry cùng endpoint, thử endpoint/model tiếp theo
        break;
      }
    }
  }

  throw new Error(errors.join("\n"));
}

async function generateWithGemini(
  psid: string,
  userMessage: string
): Promise<{ replyText: string; handedOff: boolean }> {
  const history = storage.getHistory(psid);
  const contents: GeminiContent[] = [
    ...history.map((m) => ({
      role: (m.role === "assistant" ? "model" : "user") as "user" | "model",
      parts: [{ text: m.content }],
    })),
    { role: "user", parts: [{ text: userMessage }] },
  ];

  let handedOff = false;

  for (let round = 0; round < 4; round++) {
    const data = await callGeminiNative({
      systemInstruction: {
        parts: [{ text: buildSystemPrompt() }],
      },
      contents,
      tools: [{ functionDeclarations: TOOL_DECLARATIONS }],
      generationConfig: {
        temperature: 0.4,
      },
    });

    const modelContent = data.candidates?.[0]?.content;
    if (!modelContent || !modelContent.parts?.length) {
      break;
    }

    contents.push(modelContent);

    const functionCalls = modelContent.parts.filter((p) => p.functionCall);
    if (functionCalls.length === 0) {
      const replyText = modelContent.parts
        .map((p) => p.text || "")
        .join("")
        .trim();
      if (replyText) {
        storage.appendMessage(psid, "user", userMessage);
        storage.appendMessage(psid, "assistant", replyText);
        return { replyText, handedOff };
      }
      break;
    }

    const responseParts: GeminiPart[] = [];
    for (const part of functionCalls) {
      const call = part.functionCall!;
      const result = await executeTool(psid, call.name, call.args || {});
      if (result.handedOff) handedOff = true;
      responseParts.push({
        functionResponse: {
          name: call.name,
          response: { result: result.output },
        },
      });
    }

    contents.push({
      role: "user",
      parts: responseParts,
    });
  }

  const fallback =
    "Dạ hiện hệ thống bên em đang hơi bận một chút, anh/chị chờ em vài phút để nhân viên kiểm tra và phản hồi ngay nhé ạ!";
  storage.appendMessage(psid, "user", userMessage);
  storage.appendMessage(psid, "assistant", fallback);
  return { replyText: fallback, handedOff };
}

// ==============================================
// OPENAI CHATGPT API
// ==============================================
async function generateWithOpenAI(
  psid: string,
  userMessage: string
): Promise<{ replyText: string; handedOff: boolean }> {
  if (!config.openaiApiKey) {
    throw new Error("Thiếu OPENAI_API_KEY trong file .env");
  }
  const client = new OpenAI({ apiKey: config.openaiApiKey });

  const history = storage.getHistory(psid);
  const messages: ChatCompletionMessageParam[] = [
    { role: "system", content: buildSystemPrompt() },
    ...history.map((m) => ({
      role: m.role,
      content: m.content,
    })),
    { role: "user", content: userMessage },
  ];

  let handedOff = false;

  for (let round = 0; round < 4; round++) {
    const completion = await client.chat.completions.create({
      model: config.openaiModel,
      messages,
      tools: OPENAI_TOOLS,
      tool_choice: "auto",
      temperature: 0.4,
    });

    const choice = completion.choices[0]?.message;
    if (!choice) break;

    messages.push(choice);

    if (!choice.tool_calls || choice.tool_calls.length === 0) {
      const replyText = (choice.content || "").trim();
      if (replyText) {
        storage.appendMessage(psid, "user", userMessage);
        storage.appendMessage(psid, "assistant", replyText);
        return { replyText, handedOff };
      }
      break;
    }

    for (const toolCall of choice.tool_calls) {
      if (toolCall.type !== "function") continue;
      let args: Record<string, unknown> = {};
      try {
        args = JSON.parse(toolCall.function.arguments || "{}");
      } catch {
        args = {};
      }
      const result = await executeTool(psid, toolCall.function.name, args);
      if (result.handedOff) handedOff = true;

      messages.push({
        role: "tool",
        tool_call_id: toolCall.id,
        content: JSON.stringify(result.output),
      });
    }
  }

  const fallback =
    "Dạ hiện hệ thống bên em đang hơi bận một chút, anh/chị chờ em vài phút để nhân viên kiểm tra và phản hồi ngay nhé ạ!";
  storage.appendMessage(psid, "user", userMessage);
  storage.appendMessage(psid, "assistant", fallback);
  return { replyText: fallback, handedOff };
}

export async function generateAiReply(
  psid: string,
  userMessage: string
): Promise<{ replyText: string; handedOff: boolean }> {
  if (config.aiProvider === "openai") {
    return generateWithOpenAI(psid, userMessage);
  }
  return generateWithGemini(psid, userMessage);
}
