import readline from "node:readline";
import { config } from "./config";
import { generateAiReply } from "./services/ai";
import { syncInventory } from "./services/sheet";
import { storage } from "./services/storage";

const TEST_PSID = "cli-tester";

async function main() {
  console.log("==============================================");
  console.log("TEST CHATBOT FANPAGE TRỰC TIẾP TRÊN TERMINAL");
  console.log(
    `AI Provider: ${config.aiProvider.toUpperCase()} (${
      config.aiProvider === "openai" ? config.openaiModel : config.geminiModel
    })`
  );
  console.log("Gõ 'exit' để thoát | Gõ '/reset' để xóa lịch sử chat | Gõ '/sync' để tải lại Sheet");
  console.log("==============================================\n");

  try {
    const inv = await syncInventory(true);
    const inStock = inv.items.filter((i) => i.soLuong > 0).length;
    console.log(
      `[Kho hàng] Đã tải ${inv.items.length} mẫu (${inStock} mẫu còn hàng, nguồn: ${inv.source}).\n`
    );
  } catch (err) {
    console.error("[Kho hàng] Lỗi tải Sheet:", err instanceof Error ? err.message : err);
  }

  const rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout,
  });

  const ask = () => {
    rl.question("Khách: ", async (input) => {
      const text = input.trim();
      if (!text) {
        ask();
        return;
      }
      if (text.toLowerCase() === "exit") {
        storage.saveNow();
        rl.close();
        return;
      }
      if (text === "/reset") {
        storage.clearHistory(TEST_PSID);
        storage.resumeBot(TEST_PSID);
        console.log("[Hệ thống] Đã xóa lịch sử hội thoại.\n");
        ask();
        return;
      }
      if (text === "/sync") {
        try {
          const inv = await syncInventory(true);
          const inStock = inv.items.filter((i) => i.soLuong > 0).length;
          console.log(
            `[Hệ thống] Đã làm mới kho: ${inv.items.length} mẫu (${inStock} mẫu còn hàng).\n`
          );
        } catch (err) {
          console.error("[Hệ thống] Lỗi làm mới Sheet:", err instanceof Error ? err.message : err);
        }
        ask();
        return;
      }

      try {
        const { replyText, handedOff } = await generateAiReply(TEST_PSID, text);
        console.log(`\nBot${handedOff ? " [ĐÃ CHUYỂN NHÂN VIÊN]" : ""}: ${replyText}\n`);
      } catch (err) {
        console.error("\n[Lỗi AI]:", err instanceof Error ? err.message : err, "\n");
      }

      ask();
    });
  };

  ask();
}

main();
