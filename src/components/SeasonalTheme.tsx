import { getSetting } from "@/lib/data";
import { ChristmasOverlay } from "./ChristmasOverlay";
import { TetOverlay } from "./TetOverlay";

export type SeasonalThemeId = "none" | "christmas" | "tet2027";

/**
 * Đọc giao diện mùa lễ hội từ DB (Admin > Cài đặt).
 * Ưu tiên khóa mới `seasonalTheme`; tương thích ngược với `christmasThemeEnabled`.
 */
export async function resolveSeasonalTheme(): Promise<SeasonalThemeId> {
  // Cho phép bật nhanh giao diện xem thử ở môi trường dev qua biến môi trường
  // (không đụng DB sản phẩm thật).
  if (process.env.NODE_ENV === "development") {
    const preview = process.env.PREVIEW_SEASONAL_THEME;
    if (preview === "tet2027" || preview === "christmas" || preview === "none") {
      return preview;
    }
  }
  try {
    const [seasonal, legacyXmas] = await Promise.all([
      getSetting("seasonalTheme"),
      getSetting("christmasThemeEnabled"),
    ]);
    if (seasonal === "tet2027" || seasonal === "christmas" || seasonal === "none") {
      return seasonal;
    }
    if (legacyXmas === "true") return "christmas";
  } catch {
    // Không bao giờ làm gãy render nếu đọc setting lỗi lúc build
  }
  return "none";
}

/**
 * Server Component gắn giao diện mùa lễ hội (Tết 2027 / Giáng Sinh).
 * Khi ở chế độ "none" -> trả về null hoàn toàn (0 DOM, 0 animation, 0 tải client).
 */
export async function SeasonalTheme() {
  const theme = await resolveSeasonalTheme();
  if (theme === "tet2027") return <TetOverlay />;
  if (theme === "christmas") return <ChristmasOverlay />;
  return null;
}
