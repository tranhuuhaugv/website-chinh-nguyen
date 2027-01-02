import crypto from "node:crypto";
import { config } from "../config";
import { storage } from "./storage";

const GRAPH_API_BASE = "https://graph.facebook.com/v21.0";

export function verifyMetaSignature(rawBody: Buffer | undefined, signatureHeader: string | undefined): boolean {
  if (config.skipSignatureCheck) return true;
  if (!config.metaAppSecret) {
    console.warn("[Messenger] Chưa cấu hình META_APP_SECRET -> bỏ qua kiểm tra chữ ký.");
    return true;
  }
  if (!rawBody || !signatureHeader) return false;

  const [algo, receivedHash] = signatureHeader.split("=");
  if (algo !== "sha256" || !receivedHash) return false;

  const expectedHash = crypto
    .createHmac("sha256", config.metaAppSecret)
    .update(rawBody)
    .digest("hex");

  const receivedBuf = Buffer.from(receivedHash, "hex");
  const expectedBuf = Buffer.from(expectedHash, "hex");
  if (receivedBuf.length !== expectedBuf.length) return false;

  return crypto.timingSafeEqual(receivedBuf, expectedBuf);
}

/**
 * Chia tin nhắn dài vượt quá giới hạn 2000 ký tự của Messenger
 */
function splitMessage(text: string, maxLen = 1900): string[] {
  if (text.length <= maxLen) return [text];

  const chunks: string[] = [];
  let remaining = text.trim();

  while (remaining.length > maxLen) {
    let splitIdx = remaining.lastIndexOf("\n", maxLen);
    if (splitIdx < maxLen * 0.5) {
      splitIdx = remaining.lastIndexOf(" ", maxLen);
    }
    if (splitIdx <= 0) {
      splitIdx = maxLen;
    }
    chunks.push(remaining.slice(0, splitIdx).trim());
    remaining = remaining.slice(splitIdx).trim();
  }

  if (remaining) chunks.push(remaining);
  return chunks;
}

export async function sendSenderAction(
  psid: string,
  action: "mark_seen" | "typing_on" | "typing_off"
): Promise<void> {
  if (!config.metaPageAccessToken) return;
  try {
    await fetch(
      `${GRAPH_API_BASE}/me/messages?access_token=${encodeURIComponent(config.metaPageAccessToken)}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          recipient: { id: psid },
          sender_action: action,
        }),
      }
    );
  } catch (err) {
    console.error(`[Messenger] Lỗi gửi sender_action (${action}):`, err);
  }
}

export async function sendTextMessage(psid: string, text: string): Promise<void> {
  if (!config.metaPageAccessToken) {
    throw new Error("Thiếu META_PAGE_ACCESS_TOKEN trong file .env");
  }

  const chunks = splitMessage(text);
  for (const chunk of chunks) {
    const res = await fetch(
      `${GRAPH_API_BASE}/me/messages?access_token=${encodeURIComponent(config.metaPageAccessToken)}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          messaging_type: "RESPONSE",
          recipient: { id: psid },
          message: { text: chunk },
        }),
      }
    );

    const data = (await res.json().catch(() => ({}))) as {
      message_id?: string;
      error?: { message?: string; code?: number };
    };

    if (!res.ok) {
      throw new Error(
        `Messenger Graph API lỗi (${res.status}): ${data.error?.message || JSON.stringify(data)}`
      );
    }

    if (data.message_id) {
      storage.markBotSentMid(data.message_id);
    }
  }
}
