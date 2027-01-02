import fs from "node:fs";
import path from "node:path";
import { config } from "../config";

export interface ChatMessage {
  role: "user" | "assistant";
  content: string;
  timestamp: number;
}

export interface ConversationRecord {
  psid: string;
  messages: ChatMessage[];
  pausedUntil: number | null; // epoch ms; null = bot active
  pauseReason?: string;
  updatedAt: number;
}

interface PersistedState {
  conversations: Record<string, ConversationRecord>;
  processedMids: string[];
  botSentMids: string[];
}

const DATA_DIR = path.resolve(process.cwd(), "data");
const STATE_FILE = path.join(DATA_DIR, "bot-state.json");
const MAX_TRACKED_MIDS = 1000;

class BotStorage {
  private state: PersistedState = {
    conversations: {},
    processedMids: [],
    botSentMids: [],
  };
  private saveTimer: NodeJS.Timeout | null = null;

  constructor() {
    this.load();
  }

  private load() {
    try {
      if (fs.existsSync(STATE_FILE)) {
        const raw = fs.readFileSync(STATE_FILE, "utf8");
        const parsed = JSON.parse(raw) as Partial<PersistedState>;
        this.state = {
          conversations: parsed.conversations || {},
          processedMids: Array.isArray(parsed.processedMids) ? parsed.processedMids : [],
          botSentMids: Array.isArray(parsed.botSentMids) ? parsed.botSentMids : [],
        };
      }
    } catch (err) {
      console.error("[Storage] Không đọc được file state, khởi tạo mới:", err);
    }
  }

  private scheduleSave() {
    if (this.saveTimer) return;
    this.saveTimer = setTimeout(() => {
      this.saveTimer = null;
      this.saveNow();
    }, 300);
  }

  public saveNow() {
    try {
      if (!fs.existsSync(DATA_DIR)) {
        fs.mkdirSync(DATA_DIR, { recursive: true });
      }
      const tmp = `${STATE_FILE}.tmp`;
      fs.writeFileSync(tmp, JSON.stringify(this.state, null, 2), "utf8");
      fs.renameSync(tmp, STATE_FILE);
    } catch (err) {
      console.error("[Storage] Lỗi lưu state:", err);
    }
  }

  public isProcessedMid(mid: string): boolean {
    return this.state.processedMids.includes(mid);
  }

  public markProcessedMid(mid: string) {
    if (!mid) return;
    this.state.processedMids.push(mid);
    if (this.state.processedMids.length > MAX_TRACKED_MIDS) {
      this.state.processedMids = this.state.processedMids.slice(-MAX_TRACKED_MIDS);
    }
    this.scheduleSave();
  }

  public markBotSentMid(mid: string) {
    if (!mid) return;
    this.state.botSentMids.push(mid);
    if (this.state.botSentMids.length > MAX_TRACKED_MIDS) {
      this.state.botSentMids = this.state.botSentMids.slice(-MAX_TRACKED_MIDS);
    }
    this.scheduleSave();
  }

  public isBotSentMid(mid: string): boolean {
    return this.state.botSentMids.includes(mid);
  }

  private ensureConversation(psid: string): ConversationRecord {
    if (!this.state.conversations[psid]) {
      this.state.conversations[psid] = {
        psid,
        messages: [],
        pausedUntil: null,
        updatedAt: Date.now(),
      };
    }
    return this.state.conversations[psid];
  }

  public getHistory(psid: string): ChatMessage[] {
    const conv = this.state.conversations[psid];
    if (!conv) return [];
    return conv.messages.slice(-config.maxHistoryMessages);
  }

  public appendMessage(psid: string, role: "user" | "assistant", content: string) {
    const conv = this.ensureConversation(psid);
    conv.messages.push({ role, content, timestamp: Date.now() });
    if (conv.messages.length > config.maxHistoryMessages * 2) {
      conv.messages = conv.messages.slice(-config.maxHistoryMessages * 2);
    }
    conv.updatedAt = Date.now();
    this.scheduleSave();
  }

  public clearHistory(psid: string) {
    const conv = this.ensureConversation(psid);
    conv.messages = [];
    conv.updatedAt = Date.now();
    this.scheduleSave();
  }

  public pauseBot(psid: string, minutes: number, reason: string) {
    const conv = this.ensureConversation(psid);
    conv.pausedUntil = Date.now() + minutes * 60 * 1000;
    conv.pauseReason = reason;
    conv.updatedAt = Date.now();
    this.scheduleSave();
  }

  public resumeBot(psid: string) {
    const conv = this.ensureConversation(psid);
    conv.pausedUntil = null;
    conv.pauseReason = undefined;
    conv.updatedAt = Date.now();
    this.scheduleSave();
  }

  public isBotPaused(psid: string): boolean {
    const conv = this.state.conversations[psid];
    if (!conv || !conv.pausedUntil) return false;
    if (Date.now() >= conv.pausedUntil) {
      conv.pausedUntil = null;
      conv.pauseReason = undefined;
      this.scheduleSave();
      return false;
    }
    return true;
  }

  public listConversations() {
    return Object.values(this.state.conversations)
      .sort((a, b) => b.updatedAt - a.updatedAt)
      .map((c) => ({
        psid: c.psid,
        messageCount: c.messages.length,
        paused: this.isBotPaused(c.psid),
        pausedUntil: c.pausedUntil ? new Date(c.pausedUntil).toISOString() : null,
        pauseReason: c.pauseReason || null,
        updatedAt: new Date(c.updatedAt).toISOString(),
        lastMessage: c.messages[c.messages.length - 1] || null,
      }));
  }
}

export const storage = new BotStorage();
