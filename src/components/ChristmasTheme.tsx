import { getSetting } from "@/lib/data";
import { ChristmasOverlay } from "./ChristmasOverlay";

/**
 * Server Component đọc cờ `christmasThemeEnabled` từ DB (Admin > Cài đặt).
 * Khi tắt -> trả về null hoàn toàn (0 DOM, 0 animation, 0 tải client).
 */
export async function ChristmasTheme() {
  let enabled = false;
  try {
    enabled = (await getSetting("christmasThemeEnabled")) === "true";
  } catch {
    // Không bao giờ làm gãy render nếu đọc setting lỗi lúc build
  }

  if (!enabled) return null;
  return <ChristmasOverlay />;
}
