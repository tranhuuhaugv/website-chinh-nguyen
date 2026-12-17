import type { Product } from "./types";

/**
 * Sắp xếp khối "Sản phẩm nổi bật" trên trang chủ sao cho:
 *  1. Các sản phẩm mới thêm gần đây (hoặc gắn nhãn Mới) luôn hiển thị nổi bật lên đầu.
 *  2. Ưu tiên máy có ảnh thật lên trước máy chưa có ảnh.
 *  3. Xen kẽ thương hiệu nhẹ trong cửa sổ gần (lookahead) để không bị 3–5 máy cùng
 *     hãng dính liền nhau, nhưng vẫn giữ nguyên thứ tự ưu tiên trong từng hãng.
 *  4. Giữ tiếp các sản phẩm admin tích "Nổi bật" (theo thứ tự sort) và bù thêm máy
 *     mới còn hàng để các tab hãng trên trang chủ luôn đầy đặn.
 */

export interface FeaturedCandidate {
  product: Product;
  createdAt: Date;
  isFeatured: boolean;
  isNew: boolean;
  sort: number;
}

const DAY_MS = 24 * 60 * 60 * 1000;
/** Khoảng thời gian (tính từ máy mới nhất) xem là "mới thêm gần đây". */
const RECENT_WINDOW_MS = 45 * DAY_MS;
/** Tối đa số máy mới thêm giữ vị trí ưu tiên đầu trước nhóm Nổi bật đã ghim. */
const RECENT_PRIORITY_CAP = 24;

function hasRealImage(product: Product): boolean {
  return Boolean(product.images?.some((u) => Boolean(u && u.trim())));
}

/**
 * Xen kẽ thương hiệu trong cửa sổ lookahead để tránh 2 thẻ liền nhau trùng hãng
 * trên tab "Tất cả", đồng thời bảo toàn tuyệt đối thứ tự tương đối của các máy
 * cùng một hãng (khi lọc theo tab hãng vẫn ra đúng thứ tự mới nhất / ưu tiên nhất).
 */
export function interleaveByBrand<T extends { brand: string }>(
  items: T[],
  lookahead = 6,
  seedBrands: [string | null, string | null] = [null, null],
): T[] {
  const pool = [...items];
  const result: T[] = [];
  let prevBrand: string | null = seedBrands[0];
  let prev2Brand: string | null = seedBrands[1];

  while (pool.length > 0) {
    let pickIdx = 0;
    if (prevBrand && pool[0].brand === prevBrand) {
      const limit = Math.min(pool.length, lookahead);
      let altIdx = -1;
      for (let i = 1; i < limit; i++) {
        if (pool[i].brand !== prevBrand) {
          if (altIdx === -1) altIdx = i;
          if (pool[i].brand !== prev2Brand) {
            altIdx = i;
            break;
          }
        }
      }
      if (altIdx !== -1) pickIdx = altIdx;
    }

    const picked = pool.splice(pickIdx, 1)[0];
    result.push(picked);
    prev2Brand = prevBrand;
    prevBrand = picked.brand;
  }

  return result;
}

function dedupeById(
  list: FeaturedCandidate[],
  seen: Set<string>,
): FeaturedCandidate[] {
  const out: FeaturedCandidate[] = [];
  for (const item of list) {
    if (seen.has(item.product.id)) continue;
    seen.add(item.product.id);
    out.push(item);
  }
  return out;
}

export function arrangeFeaturedProducts(
  recentCandidates: FeaturedCandidate[],
  featuredCandidates: FeaturedCandidate[],
  limit: number,
): Product[] {
  if (recentCandidates.length === 0 && featuredCandidates.length === 0) {
    return [];
  }

  // Kiểm tra xem toàn bộ danh sách mới nhất có phải từ cùng 1 đợt import hàng loạt
  // (tạo trong cùng 24h) hay không -> tránh để thứ tự ngẫu nhiên của đợt import cũ
  // đè lên danh sách Nổi bật admin đã chọn tay.
  const latestMs = recentCandidates[0]?.createdAt.getTime() ?? 0;
  const oldestRecentMs =
    recentCandidates[recentCandidates.length - 1]?.createdAt.getTime() ?? latestMs;
  const isBulkOnly =
    recentCandidates.length >= 10 && latestMs - oldestRecentMs < DAY_MS;

  const recentCutoff = latestMs - RECENT_WINDOW_MS;
  const newlyAdded = recentCandidates
    .filter((c) =>
      isBulkOnly
        ? c.isNew
        : c.isNew || c.createdAt.getTime() >= recentCutoff,
    )
    .slice(0, RECENT_PRIORITY_CAP);

  const seen = new Set<string>();
  const tierRecent = dedupeById(newlyAdded, seen);
  const tierCurated = dedupeById(featuredCandidates, seen);
  const tierFill = dedupeById(recentCandidates, seen);

  // Tách 2 lớp: có ảnh thật lên trước, chưa có ảnh đẩy xuống cuối.
  const withImgTiers = [
    tierRecent.filter((c) => hasRealImage(c.product)).map((c) => c.product),
    tierCurated.filter((c) => hasRealImage(c.product)).map((c) => c.product),
    tierFill.filter((c) => hasRealImage(c.product)).map((c) => c.product),
  ];
  const noImgTiers = [
    tierRecent.filter((c) => !hasRealImage(c.product)).map((c) => c.product),
    tierCurated.filter((c) => !hasRealImage(c.product)).map((c) => c.product),
    tierFill.filter((c) => !hasRealImage(c.product)).map((c) => c.product),
  ];

  const ordered: Product[] = [];
  for (const tier of [...withImgTiers, ...noImgTiers]) {
    if (tier.length === 0) continue;
    const prevBrand = ordered.length > 0 ? ordered[ordered.length - 1].brand : null;
    const prev2Brand = ordered.length > 1 ? ordered[ordered.length - 2].brand : null;
    ordered.push(...interleaveByBrand(tier, 6, [prevBrand, prev2Brand]));
  }

  return ordered.slice(0, limit);
}
