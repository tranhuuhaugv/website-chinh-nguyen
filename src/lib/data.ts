import { cache } from "react";
import { unstable_cache } from "next/cache";
import { prisma } from "./prisma";
import type {
  BannerItem,
  BlogAccent,
  BlogPost,
  Brand,
  Category,
  CategoryIconName,
  CustomerPhoto,
  Product,
  ProductAccent,
  ProductCondition,
  Store,
} from "./types";
import { SITE, HIDDEN_CATEGORY_SLUGS } from "./site";
import { arrangeFeaturedProducts, interleaveByBrand } from "./featured-order";
import { cleanMapUrl, extractEmbedSrc } from "./store-map";
import { sanitizeRichText, toRichHtml } from "./rich-text";
import { NEED_OPTIONS, matchesKeyword, normalizeText } from "./product-query";
import type { Policy, Section } from "./policies";
import {
  EDITABLE_PAGES,
  INFO_PAGES,
  POLICIES,
  POLICY_NAV,
  isValidPageSlug,
} from "./policies";
import type { PcPart } from "./pc-parts";
import { PC_PART_TYPE_KEYS } from "./pc-parts";
import {
  NAV_BRAND_SLUGS,
  isNeedCategory,
  normGroup,
} from "./category-groups";
// Re-export để các file server (CategoryView) vẫn import từ @/lib/data như cũ.
export { normGroup, isNeedCategory };
import {
  ALL_PRODUCTS,
  BLOG_POSTS,
  CATEGORIES,
  CUSTOMER_PHOTOS,
  FEATURED_PRODUCTS,
  FLASH_SALE_PRODUCTS,
} from "./mock-data";

// Lớp truy vấn database (Prisma) cho các trang khách hàng.
// Trả về đúng shape mà component đang dùng (không phải sửa component).

// Chế độ xem local KHÔNG cần database: khi máy chưa cấu hình DATABASE_URL,
// tự trả về dữ liệu mock để `npm run dev` xem được giao diện ngay.
// Trên production (VPS có DATABASE_URL) cờ này = false -> luôn dùng DB thật.
const NO_DB = !process.env.DATABASE_URL;

// Gộp mọi sản phẩm mock (khử trùng theo slug) để tra cứu chi tiết khi NO_DB.
const MOCK_PRODUCTS: Product[] = Array.from(
  new Map(
    [...ALL_PRODUCTS, ...FEATURED_PRODUCTS, ...FLASH_SALE_PRODUCTS].map((p) => [
      p.slug,
      p,
    ]),
  ).values(),
);

type PrismaProductWithBrand = Awaited<
  ReturnType<typeof prisma.product.findFirst>
> & { brand: { name: string } };

/** Chuẩn hoá cột Json "options" -> [{label, price}] (bỏ dòng thiếu/không hợp lệ). */
function parseOptions(raw: unknown): { label: string; price: number }[] {
  if (!Array.isArray(raw)) return [];
  return raw
    .filter(
      (x): x is { label: unknown; price: unknown } =>
        !!x && typeof x === "object",
    )
    .map((x) => ({
      label: String((x as { label?: unknown }).label ?? "").trim(),
      price: Math.max(0, Math.round(Number((x as { price?: unknown }).price)) || 0),
    }))
    .filter((o) => o.label && o.price > 0);
}

function toProduct(p: PrismaProductWithBrand): Product {
  return {
    id: p.id,
    slug: p.slug,
    name: p.name,
    brand: p.brand.name as Brand,
    price: p.price,
    oldPrice: p.oldPrice ?? undefined,
    cpu: p.cpu,
    ram: p.ram,
    storage: p.storage,
    capacity: p.capacity ?? undefined,
    color: p.color ?? undefined,
    gpu: p.gpu ?? undefined,
    mux: p.mux ?? undefined,
    webcam: p.webcam ?? undefined,
    screen: p.screen ?? undefined,
    resolution: p.resolution ?? undefined,
    refresh: p.refresh ?? undefined,
    os: p.os ?? undefined,
    battery: p.battery ?? undefined,
    weight: p.weight ?? undefined,
    ports: p.ports ?? undefined,
    warranty: p.warranty ?? undefined,
    rating: p.rating,
    reviewCount: p.reviewCount,
    installmentPerMonth: p.installmentPerMonth ?? undefined,
    gift: p.gift ?? undefined,
    badge: p.badge ?? undefined,
    isNew: p.isNew,
    isFeatured: p.isFeatured,
    active: p.active ?? true,
    views: p.views ?? 0,
    accent: p.accent as ProductAccent,
    images: p.images ?? [],
    variantSlugs: p.variantSlugs ?? [],
    // Mô tả admin tự soạn (HTML từ CKEditor). toRichHtml lọc XSS + tự đổi dữ
    // liệu CŨ (mảng khối) sang HTML -> mô tả soạn trước đây vẫn hiện.
    // "h3": trang SP đã có h1 (tên máy) + h2 ("Mô tả sản phẩm") ở trên.
    description: toRichHtml(p.description, "h3"),
    condition: (p.condition as ProductCondition) ?? "used",
    stockStatus: p.stockStatus ?? "con_hang",
    options: parseOptions(p.options),
    needs: p.needs ?? [],
    series: p.series ?? undefined,
    category: p.category ?? undefined,
    metaTitle: p.metaTitle ?? undefined,
    metaDescription: p.metaDescription ?? undefined,
  };
}

function toPost(b: {
  slug: string;
  title: string;
  tag: string;
  excerpt: string;
  content: unknown;
  readMinutes: number;
  accent: string;
  date: string;
  image?: string | null;
}): BlogPost {
  return {
    slug: b.slug,
    title: b.title,
    tag: b.tag,
    excerpt: b.excerpt,
    image: b.image ?? undefined,
    content: toRichHtml(b.content),
    readMinutes: b.readMinutes,
    accent: b.accent as BlogAccent,
    date: b.date,
  };
}

const withBrand = { include: { brand: true } } as const;

// --- Sản phẩm ---
// Dùng cho các trang DANH SÁCH (tìm kiếm, danh mục, đếm): bỏ cột `description`
// (HTML nặng, thẻ sản phẩm không dùng -> khỏi tải + khỏi lọc XSS từng máy) và
// cache 60s để mỗi lượt tìm/lọc không query lại toàn bảng.
const loadAllProducts = unstable_cache(
  async (): Promise<Product[]> => {
    const rows = await prisma.product.findMany({
      where: { active: true }, // ẩn (active=false) -> không hiện ngoài web
      ...withBrand,
      omit: { description: true },
      orderBy: { sort: "asc" },
    });
    return rows.map((r) =>
      toProduct({ ...r, description: null } as unknown as PrismaProductWithBrand),
    );
  },
  ["all-products-list"],
  { revalidate: 60, tags: ["products", "site-data"] },
);

export async function getAllProducts(): Promise<Product[]> {
  if (NO_DB) return MOCK_PRODUCTS;
  return loadAllProducts();
}

/** Số máy cho khối Flash Sale trang chủ (bốc ngẫu nhiên từ các máy còn hàng). */
const FLASH_SALE_LIMIT = 16;
/** Trần số máy xét khi bốc ngẫu nhiên (chỉ lấy id + giá, rất nhẹ). */
const FLASH_POOL_CAP = 400;

function shuffle<T>(arr: T[]): T[] {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

/**
 * Flash Sale: bốc NGẪU NHIÊN các máy CÒN HÀNG.
 * Ưu tiên máy admin tích Flash Sale; nếu chưa đủ FLASH_SALE_LIMIT thì bù bằng
 * máy còn hàng đang có giá giảm (oldPrice > price). Trang chủ ISR nên mỗi lần
 * làm mới sẽ ra bộ máy khác; thứ tự còn được xáo lại ở trình duyệt.
 */
export async function getFlashSaleProducts(): Promise<Product[]> {
  if (NO_DB) return shuffle(FLASH_SALE_PRODUCTS);
  const pool = await prisma.product.findMany({
    where: {
      active: true,
      stockStatus: "con_hang",
      OR: [{ isFlashSale: true }, { oldPrice: { not: null } }],
    },
    select: { id: true, isFlashSale: true, price: true, oldPrice: true },
    take: FLASH_POOL_CAP,
  });
  const ticked = pool.filter((p) => p.isFlashSale);
  const discounted = pool.filter(
    (p) => !p.isFlashSale && p.oldPrice != null && p.oldPrice > p.price,
  );
  const ids = [...shuffle(ticked), ...shuffle(discounted)]
    .slice(0, FLASH_SALE_LIMIT)
    .map((p) => p.id);
  if (!ids.length) return [];
  const rows = await prisma.product.findMany({
    where: { id: { in: ids } },
    ...withBrand,
    omit: { description: true },
  });
  const byId = new Map(rows.map((r) => [r.id, r]));
  return shuffle(
    ids
      .map((id) => byId.get(id))
      .filter((r): r is NonNullable<typeof r> => !!r)
      .map((r) =>
        toProduct({ ...r, description: null } as unknown as PrismaProductWithBrand),
      ),
  );
}

/** Số máy tối đa nạp cho khối "Sản phẩm nổi bật" (đủ cho tab "Tất cả" + lọc từng hãng). */
const FEATURED_LIMIT = 48;
const FEATURED_POOL_TAKE = 36;

/**
 * Khối "Sản phẩm nổi bật" trang chủ:
 *  - Chỉ lấy máy đang bật, CÒN HÀNG và không thuộc danh mục tạm ẩn (như Màn hình).
 *  - Tự động đưa các sản phẩm mới thêm gần đây lên đầu (kể cả khi chưa tích tay
 *    "Nổi bật"), sau đó nối tiếp các máy admin tích "Nổi bật" theo thứ tự sort.
 *  - Ưu tiên máy có ảnh thật lên trước và xen kẽ thương hiệu cho bố cục đều mắt.
 *  - Bỏ cột `description` (HTML nặng) để trang chủ tải nhanh.
 */
export async function getFeaturedProducts(): Promise<Product[]> {
  if (NO_DB) return interleaveByBrand(FEATURED_PRODUCTS).slice(0, FEATURED_LIMIT);

  const hiddenCats = Array.from(HIDDEN_CATEGORY_SLUGS);
  const baseWhere = {
    active: true,
    stockStatus: "con_hang",
    ...(hiddenCats.length
      ? { OR: [{ category: null }, { category: { notIn: hiddenCats } }] }
      : {}),
  };

  const [recentRows, featuredRows] = await Promise.all([
    prisma.product.findMany({
      where: baseWhere,
      ...withBrand,
      omit: { description: true },
      orderBy: [{ createdAt: "desc" }],
      take: FEATURED_POOL_TAKE,
    }),
    prisma.product.findMany({
      where: { ...baseWhere, isFeatured: true },
      ...withBrand,
      omit: { description: true },
      orderBy: [{ sort: "asc" }, { createdAt: "desc" }],
      take: FEATURED_POOL_TAKE,
    }),
  ]);

  const toCandidate = (r: (typeof recentRows)[number]) => ({
    product: toProduct({
      ...r,
      description: null,
    } as unknown as PrismaProductWithBrand),
    createdAt: r.createdAt,
    isFeatured: r.isFeatured,
    isNew: r.isNew,
    sort: r.sort,
  });

  return arrangeFeaturedProducts(
    recentRows.map(toCandidate),
    featuredRows.map(toCandidate),
    FEATURED_LIMIT,
  );
}

/**
 * "Sản phẩm mới về" (tab trong ô Flash Sale): ưu tiên máy tích "Mới", nếu chưa
 * tích máy nào thì lấy máy mới thêm gần đây nhất.
 */
const NEW_LIMIT = 12;

export async function getNewProducts(): Promise<Product[]> {
  if (NO_DB) return FEATURED_PRODUCTS;
  const rows = await prisma.product.findMany({
    where: { isNew: true, active: true, stockStatus: "con_hang" },
    ...withBrand,
    orderBy: { createdAt: "desc" },
    take: NEW_LIMIT,
  });
  if (rows.length) {
    return rows.map((r) => toProduct(r as PrismaProductWithBrand));
  }
  const recent = await prisma.product.findMany({
    where: { active: true },
    ...withBrand,
    orderBy: { createdAt: "desc" },
    take: NEW_LIMIT,
  });
  return recent.map((r) => toProduct(r as PrismaProductWithBrand));
}

// React cache: metadata + page + ProductDetailView gọi cùng slug -> chỉ 1 query/request.
const getProductBySlugCached = unstable_cache(async (slug: string): Promise<Product | null> => {
  if (NO_DB) return MOCK_PRODUCTS.find((p) => p.slug === slug) ?? null;
  const row = await prisma.product.findUnique({ where: { slug }, ...withBrand });
  // Ẩn (active=false) -> coi như không tồn tại ngoài web (404).
  if (!row || !row.active) return null;
  return toProduct(row as PrismaProductWithBrand);
}, ["product-by-slug"], { revalidate: 60, tags: ["site-data"] });

export const getProductBySlug = cache(getProductBySlugCached);

/** 1 lựa chọn cấu hình ở trang chi tiết (nút "8GB - 256GB"). */
export interface VariantOption {
  slug: string;
  ram: string;
  storage: string;
  price: number;
  capacity?: string | null;
}

/** "512GB" -> 512, "1TB" -> 1024. Không đọc được -> 0 (xếp lên đầu). */
function dungLuongGB(s: string): number {
  const m = /([\d.]+)\s*(TB|GB)/i.exec(s ?? "");
  if (!m) return 0;
  const n = parseFloat(m[1]);
  if (!Number.isFinite(n)) return 0;
  return m[2].toUpperCase() === "TB" ? n * 1024 : n;
}

/** Xếp nút theo DUNG LƯỢNG tăng dần (RAM rồi ổ cứng), không theo giá: giá
 *  không phải lúc nào cũng tăng theo dung lượng -> nút sẽ nhảy lộn xộn. */
function xepTheoDungLuong(a: VariantOption, b: VariantOption): number {
  return (
    dungLuongGB(a.ram) - dungLuongGB(b.ram) ||
    dungLuongGB(a.storage) - dungLuongGB(b.storage) ||
    a.price - b.price
  );
}

/** Máy ĐANG XEM đứng đầu, các máy nối thêm xếp sau theo dung lượng tăng dần. */
function xepNut(list: VariantOption[], slugDangXem: string): VariantOption[] {
  const dangXem = list.filter((o) => o.slug === slugDangXem);
  const conLai = list
    .filter((o) => o.slug !== slugDangXem)
    .sort(xepTheoDungLuong);
  return [...dangXem, ...conLai];
}

const chonCot = {
  slug: true,
  ram: true,
  storage: true,
  price: true,
  capacity: true,
} as const;

/**
 * Nút chọn "Dung lượng" ở trang chi tiết.
 *
 * LUÔN có nút của chính máy đang xem (dù chưa gán link nào). Gán thêm link thì
 * có thêm nút của máy đó.
 *
 * CHỈ lấy link admin gán ở CHÍNH máy này (1 chiều). KHÔNG tra ngược "ai đang
 * trỏ về đây": gán link ở máy nào thì chỉ máy đó hiện thêm nút, máy kia muốn có
 * thì admin tự gán — mỗi trang admin toàn quyền quyết định.
 */
export async function getProductVariants(
  product: Product,
): Promise<VariantOption[]> {
  const banThan = {
    slug: product.slug,
    ram: product.ram,
    storage: product.storage,
    price: product.price,
    capacity: product.capacity ?? null,
  };
  const links = (product.variantSlugs ?? []).filter((s) => s !== product.slug);
  if (!links.length) return [banThan];

  if (NO_DB) {
    const list = MOCK_PRODUCTS.filter((p) => links.includes(p.slug));
    return xepNut(
      [
        ...list.map((p) => ({
          slug: p.slug,
          ram: p.ram,
          storage: p.storage,
          price: p.price,
          capacity: p.capacity ?? null,
        })),
        banThan,
      ],
      product.slug,
    );
  }

  // Link trỏ tới máy đã xoá -> không tìm thấy -> chỉ còn nút của máy này.
  const rows = await prisma.product.findMany({
    where: { slug: { in: links }, active: true },
    select: chonCot,
  });

  // Kèm chính máy đang xem để nó là nút đang chọn (và đứng đầu).
  return xepNut([...rows, banThan], product.slug);
}

async function getRelatedProductsRaw(
  product: Product,
  limit = 4,
): Promise<Product[]> {
  if (NO_DB) {
    const mapped = MOCK_PRODUCTS.filter((p) => p.slug !== product.slug);
    return [
      ...mapped.filter((p) => p.brand === product.brand),
      ...mapped.filter((p) => p.brand !== product.brand),
    ].slice(0, limit);
  }
  // Chỉ lấy đúng số máy cần (cùng hãng trước, thiếu thì bù hãng khác), bỏ
  // `description` — trước đây tải TOÀN BỘ sản phẩm rồi mới cắt còn `limit`.
  const base = { active: true, slug: { not: product.slug } };
  const query = (where: object, take: number) =>
    prisma.product.findMany({
      where,
      ...withBrand,
      omit: { description: true },
      orderBy: { sort: "asc" },
      take,
    });
  const toP = (r: unknown) =>
    toProduct({ ...(r as object), description: null } as PrismaProductWithBrand);

  const same = await query({ ...base, brand: { name: product.brand } }, limit);
  if (same.length >= limit) return same.map(toP);
  const rest = await query(
    { ...base, brand: { name: { not: product.brand } } },
    limit - same.length,
  );
  return [...same, ...rest].map(toP);
}

export async function getAllProductSlugs(): Promise<string[]> {
  if (NO_DB) return MOCK_PRODUCTS.map((p) => p.slug);
  const rows = await prisma.product.findMany({
    where: { active: true },
    select: { slug: true },
  });
  return rows.map((r) => r.slug);
}

/** Sitemap: slug + ngày sửa thật (để Google biết trang nào vừa đổi). */
export async function getSitemapProducts(): Promise<{ slug: string; updatedAt: Date | null }[]> {
  if (NO_DB) return MOCK_PRODUCTS.map((p) => ({ slug: p.slug, updatedAt: null }));
  return prisma.product.findMany({
    where: { active: true },
    select: { slug: true, updatedAt: true },
  });
}

// Goi y san pham theo tu khoa (dung cho autocomplete o tim kiem).
export async function searchProducts(q: string, limit = 6): Promise<Product[]> {
  const term = q.trim();
  if (!term) return [];

  if (NO_DB) {
    // Che do local: loc mock trong JS nhu cu
    return MOCK_PRODUCTS.filter((p) => matchesKeyword(p, term)).slice(0, limit);
  }

  // Production: tach tu khoa, loc truc tiep tai PostgreSQL - khong lay toan bo SP.
  // Moi tu phai xuat hien trong it nhat 1 truong (ten / CPU / GPU / RAM / o cung).
  const tokens = normalizeText(term).split(' ').filter(Boolean);
  if (!tokens.length) return [];

  const andClauses = tokens.map((token) => ({
    OR: [
      { name:    { contains: token, mode: 'insensitive' as const } },
      { cpu:     { contains: token, mode: 'insensitive' as const } },
      { gpu:     { contains: token, mode: 'insensitive' as const } },
      { ram:     { contains: token, mode: 'insensitive' as const } },
      { storage: { contains: token, mode: 'insensitive' as const } },
      { series:  { contains: token, mode: 'insensitive' as const } },
    ],
  }));

  const rows = await prisma.product.findMany({
    where: { active: true, AND: andClauses },
    // Chi lay fields autocomplete can - khong fetch description/ports/blocks nang
    select: {
      id: true, slug: true, name: true, price: true, oldPrice: true,
      accent: true, images: true, cpu: true, ram: true, storage: true,
      gpu: true, series: true, condition: true, stockStatus: true,
      brand: { select: { name: true } },
    },
    orderBy: { sort: 'asc' },
    take: limit,
  });

  return rows.map((r) => ({
    id: r.id, slug: r.slug, name: r.name, brand: r.brand.name as Brand,
    price: r.price, oldPrice: r.oldPrice ?? undefined,
    cpu: r.cpu, ram: r.ram, storage: r.storage,
    gpu: r.gpu ?? undefined, series: r.series ?? undefined,
    accent: r.accent as ProductAccent, images: r.images ?? [],
    condition: (r.condition as ProductCondition) ?? 'used',
    stockStatus: r.stockStatus ?? 'con_hang',
    // Cac truong autocomplete khong dung - de mac dinh
    capacity: undefined, color: undefined, mux: undefined,
    webcam: undefined, screen: undefined, resolution: undefined,
    refresh: undefined, os: undefined, battery: undefined,
    weight: undefined, ports: undefined, warranty: undefined,
    rating: 5, reviewCount: 0, installmentPerMonth: undefined,
    gift: undefined, badge: undefined, isNew: false,
    isFeatured: false, active: true, views: 0,
    variantSlugs: [], description: undefined, options: [],
    needs: [], category: undefined,
  }));
}

// --- Danh mục ---
async function getCategoriesRaw(): Promise<Category[]> {
  if (NO_DB) return CATEGORIES;
  const rows = await prisma.category.findMany({ orderBy: { sort: "asc" } });
  return rows.map((c) => ({
    slug: c.slug,
    name: c.name,
    icon: c.icon as CategoryIconName,
    tag: c.tag ?? undefined,
    image: c.image ?? undefined,
    group: c.group ?? undefined,
  }));
}

export async function getCategoryName(slug: string): Promise<string | null> {
  if (NO_DB) return CATEGORIES.find((c) => c.slug === slug)?.name ?? null;
  const c = await prisma.category.findUnique({ where: { slug } });
  return c?.name ?? null;
}

// Slug các danh mục ĐƯỢC SUY DIỄN sẵn (không gán bằng ô "Danh mục"):
// - laptop-moi/cu: lọc theo condition
// - laptop-gaming/do-hoa/van-phong: lọc theo needs
// - brand slugs: lọc theo hãng (liệt kê để mock/local đúng; prod chúng có
//   group "thuong-hieu" nên đã bị loại).
const DERIVED_CATEGORY_SLUGS = new Set([
  "laptop-moi",
  "laptop-cu",
  "laptop-gaming",
  "laptop-do-hoa",
  "laptop-van-phong",
  "dell",
  "hp",
  "lenovo",
  "asus",
  "acer",
  "msi",
  "macbook",
]);

/**
 * Danh mục cho ô "Danh mục" ở form sản phẩm — gán trực tiếp vào cột
 * `category`. = mọi danh mục TRỪ: hãng suy diễn (dell/hp...), dòng máy, các mục
 * laptop suy diễn sẵn, và danh mục NHU CẦU (gán bằng ô tick riêng).
 *
 * KHÔNG loại theo bảng Brand: gán 1 SP vào PC sẽ tạo "brand ảo" PC -> nếu loại
 * theo Brand thì PC biến mất sau lần gán đầu. Dùng DERIVED (danh sách hãng
 * thật) để loại hãng, còn PC/Màn hình/Phụ kiện luôn gán được.
 */
export async function getProductCategoryOptions(): Promise<
  { value: string; label: string }[]
> {
  const cats = await getCategories();
  return cats
    .filter((c) => {
      if (normGroup(c.group) === "dong-may") return false;
      if (DERIVED_CATEGORY_SLUGS.has(c.slug)) return false; // hãng thật + laptop suy diễn
      if (isNeedCategory(c)) return false; // nhu cầu -> gán bằng ô tick
      return true;
    })
    .map((c) => ({ value: c.slug, label: c.name }));
}

/**
 * Số sản phẩm mỗi danh mục (cho cây danh mục admin). Đếm ĐÚNG như trang danh
 * mục ngoài web lọc: dòng máy theo cột `series`; hãng theo `brand`; loại máy
 * theo `condition`; nhu cầu theo `needs`.
 */
export async function getCategoryCounts(): Promise<Record<string, number>> {
  const [cats, brands, products] = await Promise.all([
    getCategories(),
    getBrands(),
    getAllProducts(),
  ]);
  const brandSlug = (b: string) => b.toLowerCase().replace(/[^a-z0-9]+/g, "-");
  const NEED_BY_SLUG: Record<string, string> = {
    "laptop-gaming": "gaming",
    "laptop-do-hoa": "do-hoa",
    "laptop-van-phong": "van-phong",
  };
  const counts: Record<string, number> = {};
  for (const b of brands) {
    counts[b.slug] = products.filter((p) => brandSlug(p.brand) === b.slug).length;
  }
  for (const c of cats) {
    let n = 0;
    if (normGroup(c.group) === "dong-may") {
      n = products.filter((p) => p.series === c.slug).length;
    } else if (products.some((p) => brandSlug(p.brand) === c.slug)) {
      n = products.filter((p) => brandSlug(p.brand) === c.slug).length;
    } else if (c.slug === "laptop-moi") {
      n = products.filter((p) => p.condition === "new").length;
    } else if (c.slug === "laptop-cu") {
      n = products.filter((p) => (p.condition ?? "used") === "used").length;
    } else if (isNeedCategory(c) || NEED_BY_SLUG[c.slug]) {
      const legacy = NEED_BY_SLUG[c.slug];
      n = products.filter((p) => {
        const needs = p.needs ?? [];
        return (
          needs.includes(c.slug) ||
          (legacy ? needs.includes(legacy) : false) ||
          p.category === c.slug
        );
      }).length;
    } else {
      // Danh mục gán trực tiếp (PC, Màn hình, hoặc danh mục admin tự thêm).
      n = products.filter((p) => p.category === c.slug).length;
    }
    counts[c.slug] = n;
  }
  return counts;
}

/**
 * FAQ danh mục (văn bản admin nhập) -> mảng {q, a}. Mỗi cặp cách nhau 1 dòng
 * trống; dòng đầu = câu hỏi, các dòng còn lại = trả lời. Cặp thiếu trả lời bị bỏ.
 */
function parseFaq(raw: string | null | undefined): { q: string; a: string }[] {
  if (!raw) return [];
  return raw
    .replace(/\r/g, "")
    .split(/\n\s*\n/)
    .map((block) => {
      const [q, ...rest] = block.trim().split("\n");
      return { q: (q ?? "").trim(), a: rest.join(" ").trim() };
    })
    .filter((x) => x.q && x.a);
}

/** Thông tin SEO của 1 danh mục cho trang khách. `seoContent` đã lọc XSS sẵn. */
export interface CategorySeo {
  name: string;
  metaTitle: string | null;
  metaDescription: string | null;
  faq: { q: string; a: string }[];
  seoContent: string; // HTML đã sanitize; "" nếu chưa soạn
  group: string | null; // "dong-may" -> trang lọc SP theo series
  cover: string | null; // ảnh bìa NGANG riêng (admin tải lên) -> hero trang danh mục
}

async function getCategorySeoRaw(slug: string): Promise<CategorySeo | null> {
  if (NO_DB) {
    const c = CATEGORIES.find((x) => x.slug === slug);
    return c
      ? {
          name: c.name,
          metaTitle: null,
          metaDescription: null,
          faq: [],
          seoContent: "",
          group: null,
          cover: null,
        }
      : null;
  }
  const c = await prisma.category.findUnique({ where: { slug } });
  if (!c) return null;
  return {
    name: c.name,
    metaTitle: c.metaTitle ?? null,
    metaDescription: c.metaDescription ?? null,
    faq: parseFaq(c.faq),
    seoContent: c.seoContent ? sanitizeRichText(c.seoContent) : "",
    group: c.group ?? null,
    cover: c.coverImage ?? null,
  };
}

// Dòng máy mẫu cho chế độ NO_DB (xem giao diện local khi chưa có DB thật).
const MOCK_SERIES: { slug: string; name: string }[] = [
  { slug: "lenovo-legion", name: "Lenovo Legion" },
  { slug: "lenovo-thinkpad", name: "Lenovo ThinkPad" },
  { slug: "lenovo-ideapad", name: "Lenovo IdeaPad" },
  { slug: "dell-xps", name: "Dell XPS" },
  { slug: "dell-latitude", name: "Dell Latitude" },
  { slug: "dell-inspiron", name: "Dell Inspiron" },
  { slug: "asus-rog", name: "Asus ROG" },
  { slug: "asus-tuf", name: "Asus TUF Gaming" },
  { slug: "asus-zenbook", name: "Asus Zenbook" },
  { slug: "hp-pavilion", name: "HP Pavilion" },
  { slug: "hp-victus", name: "HP Victus" },
  { slug: "acer-nitro", name: "Acer Nitro" },
  { slug: "acer-aspire", name: "Acer Aspire" },
];

/** Danh sách dòng máy (Category group="dong-may") cho dropdown form SP + điều hướng. */
async function getSeriesCategoriesRaw(): Promise<
  { slug: string; name: string }[]
> {
  if (NO_DB) return MOCK_SERIES;
  const rows = await prisma.category.findMany({
    where: { group: "dong-may" },
    orderBy: { name: "asc" },
    select: { slug: true, name: true },
  });
  return rows.map((r) => ({ slug: r.slug, name: r.name }));
}

export const getSeriesCategories = unstable_cache(
  getSeriesCategoriesRaw,
  ["series-categories"],
  { revalidate: 60, tags: ["site-data"] },
);

/**
 * Dropdown GỘP "Hãng / Dòng máy" cho form sản phẩm (1 ô thay vì 2). Mỗi option
 * lưu cả hãng lẫn dòng máy dưới dạng "TênHãng||slug-dòng" (slug rỗng = cả hãng).
 * Dòng máy được gom dưới hãng của nó (slug dòng bắt đầu bằng slug hãng).
 */
export async function getBrandSeriesOptions(): Promise<
  { value: string; label: string }[]
> {
  // Danh mục "đứng riêng" (PC, Màn hình, admin tự thêm...) cũng chọn ngay trong
  // ô này. Value "__cat:<slug>" -> lưu vào cột category của sản phẩm.
  const catList = await getProductCategoryOptions();
  const catSlugs = new Set(catList.map((c) => c.value));
  const catOpts = catList.map((c) => ({
    value: `__cat:${c.value}`,
    label: `- ${c.label}`,
  }));
  if (NO_DB) return catOpts;
  const [brands, series] = await Promise.all([
    prisma.brand.findMany({
      orderBy: { name: "asc" },
      select: { name: true, slug: true },
    }),
    prisma.category.findMany({
      where: { group: "dong-may" },
      orderBy: { name: "asc" },
      select: { slug: true, name: true },
    }),
  ]);
  // Hãng = "- Dell" (chọn được = cả hãng); dòng máy thụt vào = "-- Dell XPS".
  // Bỏ "brand ảo" trùng danh mục (gán SP vào PC tạo brand PC) -> tránh hiện 2 lần.
  const opts: { value: string; label: string }[] = [];
  for (const b of brands) {
    if (catSlugs.has(b.slug)) continue;
    opts.push({ value: `${b.name}||`, label: `- ${b.name}` });
    for (const s of series.filter((x) => x.slug.startsWith(`${b.slug}-`))) {
      opts.push({ value: `${b.name}||${s.slug}`, label: `-- ${s.name}` });
    }
  }
  // Danh mục khác xếp cuối để không lẫn với hãng laptop.
  return [...opts, ...catOpts];
}

/**
 * Danh mục cho ĐIỀU HƯỚNG (mega-menu + bộ lọc "Nhu cầu"), gom 3 nhóm theo đúng
 * dữ liệu thật -> link luôn khớp slug (hết 404), thêm danh mục là tự hiện.
 * Nhận diện nhóm: ưu tiên cột `group`; dữ liệu cũ chưa gán group thì đoán theo slug.
 */
async function getNavCategoriesRaw(): Promise<{
  brands: { slug: string; name: string }[];
  needs: { slug: string; name: string }[];
  others: { slug: string; name: string }[];
}> {
  const [allCats, brands, catList] = await Promise.all([
    getCategories(),
    getBrands(),
    getProductCategoryOptions(),
  ]);
  const cats = allCats.filter(
    (c) => normGroup(c.group) !== "dong-may" && !HIDDEN_CATEGORY_SLUGS.has(c.slug),
  );
  const isBrandCat = (c: Category) => {
    const g = normGroup(c.group);
    return g === "thuong-hieu" || (!g && NAV_BRAND_SLUGS.has(c.slug));
  };
  const pick = (c: Category) => ({ slug: c.slug, name: c.name });
  // Slug danh mục đứng riêng (PC, Màn hình, Phụ kiện...) — gán SP tạo "brand ảo"
  // cùng slug. Loại brand ảo khỏi cột hãng để không trùng cột Khác/danh mục.
  const catSlugs = new Set(catList.map((c) => c.value));
  // Cột "Hãng" = HÃNG THẬT (bảng Brand trừ brand ảo) + danh mục thuộc nhóm hãng
  // chưa có trong đó (PC, Màn hình, hoặc hãng 0 sản phẩm). Phụ kiện (nhóm Khác)
  // KHÔNG isBrandCat nên không lọt vào đây.
  const realBrands = brands.filter(
    (b) => !catSlugs.has(b.slug) && !HIDDEN_CATEGORY_SLUGS.has(b.slug),
  );
  const haveSlug = new Set(realBrands.map((b) => b.slug));
  const extraBrandCats = cats
    .filter((c) => isBrandCat(c) && !haveSlug.has(c.slug))
    .map(pick);
  // Ưu tiên thứ tự sort admin đã sắp xếp ở mục Danh mục; hãng chưa có bản ghi
  // Category đứng sau theo alphabet.
  const catRank = new Map(cats.map((c, idx) => [c.slug, idx]));
  const sortedBrands = [...realBrands, ...extraBrandCats].sort((a, b) => {
    const ra = catRank.get(a.slug);
    const rb = catRank.get(b.slug);
    if (ra !== undefined && rb !== undefined) return ra - rb;
    if (ra !== undefined) return -1;
    if (rb !== undefined) return 1;
    return a.name.localeCompare(b.name, "vi");
  });
  return {
    brands: sortedBrands,
    needs: cats.filter(isNeedCategory).map(pick),
    others: cats
      .filter((c) => !isBrandCat(c) && !isNeedCategory(c))
      .map(pick),
  };
}

/** Lấy nguyên bản 1 danh mục cho form sửa admin (gồm cả trường SEO). */
export async function getCategoryEdit(slug: string) {
  if (NO_DB) return null;
  return prisma.category.findUnique({ where: { slug } });
}

async function getBrandBySlugRaw(slug: string): Promise<string | null> {
  if (NO_DB) {
    const p = MOCK_PRODUCTS.find((x) => x.brand.toLowerCase() === slug);
    return p?.brand ?? null;
  }
  const b = await prisma.brand.findUnique({ where: { slug } });
  return b?.name ?? null;
}

/**
 * Toàn bộ thương hiệu THẬT (bảng Brand) — nguồn duy nhất cho mega-menu/nav, để
 * đồng bộ với trình "Quản lý thương hiệu" (thêm hãng là tự hiện ở menu).
 */
async function getBrandsRaw(): Promise<{ slug: string; name: string }[]> {
  if (NO_DB) {
    const names = Array.from(new Set(MOCK_PRODUCTS.map((p) => p.brand)));
    return names
      .sort((a, b) => a.localeCompare(b))
      .map((n) => ({
        slug: n.toLowerCase().replace(/[^a-z0-9]+/g, "-"),
        name: n,
      }));
  }
  const rows = await prisma.brand.findMany({
    orderBy: { name: "asc" },
    select: { name: true, slug: true },
  });
  return rows.map((r) => ({ slug: r.slug, name: r.name }));
}

// --- Blog ---
function blogDateValue(date: string) {
  const [day, month, year] = date.split("/").map(Number);
  return new Date(year, month - 1, day).getTime();
}

function sortPostsNewest(posts: BlogPost[]) {
  return [...posts].sort((a, b) => blogDateValue(b.date) - blogDateValue(a.date));
}

export async function getBlogPosts(): Promise<BlogPost[]> {
  if (NO_DB) return sortPostsNewest(BLOG_POSTS);
  const rows = await prisma.blogPost.findMany({ orderBy: { createdAt: "desc" } });
  return rows.map(toPost);
}

export async function getPostBySlug(slug: string): Promise<BlogPost | null> {
  if (NO_DB) return BLOG_POSTS.find((p) => p.slug === slug) ?? null;
  const row = await prisma.blogPost.findUnique({ where: { slug } });
  return row ? toPost(row) : null;
}

export async function getRelatedPosts(
  post: BlogPost,
  limit = 3,
): Promise<BlogPost[]> {
  if (NO_DB)
    return sortPostsNewest(BLOG_POSTS)
      .filter((p) => p.slug !== post.slug)
      .slice(0, limit);
  const rows = await prisma.blogPost.findMany({
    where: { slug: { not: post.slug } },
    orderBy: { createdAt: "desc" },
    take: limit,
  });
  return rows.map(toPost);
}

export async function getAllPostSlugs(): Promise<string[]> {
  if (NO_DB) return BLOG_POSTS.map((p) => p.slug);
  const rows = await prisma.blogPost.findMany({ select: { slug: true } });
  return rows.map((r) => r.slug);
}

/**
 * Tóm tắt bài viết (KHÔNG lấy cột `content` HTML và KHÔNG chạy JSDOM/DOMPurify)
 * + cache 60s -> dùng cho danh sách thẻ BlogCard & gợi ý bài ở trang sản phẩm
 * để không làm nặng RAM / DB lúc `next build` trên VPS 2GB.
 */
const loadBlogPostSummaries = unstable_cache(
  async (): Promise<BlogPost[]> => {
    if (NO_DB) return sortPostsNewest(BLOG_POSTS);
    const rows = await prisma.blogPost.findMany({
      orderBy: { createdAt: "desc" },
      select: {
        slug: true,
        title: true,
        tag: true,
        excerpt: true,
        readMinutes: true,
        accent: true,
        image: true,
        date: true,
      },
    });
    return rows.map((b) => ({
      slug: b.slug,
      title: b.title,
      tag: b.tag,
      excerpt: b.excerpt,
      image: b.image ?? undefined,
      content: "",
      readMinutes: b.readMinutes,
      accent: b.accent as BlogAccent,
      date: b.date,
    }));
  },
  ["blog-post-summaries"],
  { revalidate: 60, tags: ["site-data"] },
);

/**
 * Danh sách nhẹ các sản phẩm đang còn hàng (chỉ lấy trường cần cho ProductCard)
 * + cache 60s -> dùng cho khối gợi ý laptop ở cuối bài blog.
 */
const loadSuggestProductPool = unstable_cache(
  async (): Promise<Product[]> => {
    if (NO_DB) return MOCK_PRODUCTS;
    const rows = await prisma.product.findMany({
      where: { active: true, stockStatus: "con_hang" },
      orderBy: [{ isFeatured: "desc" }, { sort: "asc" }],
      take: 120,
      select: {
        id: true,
        slug: true,
        name: true,
        price: true,
        oldPrice: true,
        cpu: true,
        ram: true,
        storage: true,
        gpu: true,
        screen: true,
        rating: true,
        reviewCount: true,
        badge: true,
        isNew: true,
        isFeatured: true,
        accent: true,
        images: true,
        series: true,
        condition: true,
        stockStatus: true,
        needs: true,
        brand: { select: { name: true } },
      },
    });
    return rows.map((r) => ({
      id: r.id,
      slug: r.slug,
      name: r.name,
      brand: r.brand.name as Brand,
      price: r.price,
      oldPrice: r.oldPrice ?? undefined,
      cpu: r.cpu,
      ram: r.ram,
      storage: r.storage,
      gpu: r.gpu ?? undefined,
      screen: r.screen ?? undefined,
      rating: r.rating,
      reviewCount: r.reviewCount,
      badge: r.badge ?? undefined,
      isNew: r.isNew,
      isFeatured: r.isFeatured,
      active: true,
      accent: r.accent as ProductAccent,
      images: r.images ?? [],
      series: r.series ?? undefined,
      condition: (r.condition as ProductCondition) ?? "used",
      stockStatus: r.stockStatus ?? "con_hang",
      needs: r.needs ?? [],
    }));
  },
  ["suggest-product-pool"],
  { revalidate: 60, tags: ["products", "site-data"] },
);

/**
 * Gợi ý sản phẩm đang còn hàng khớp chủ đề bài Blog (Internal Linking Blog -> Sản phẩm).
 * Chấm điểm theo hãng, dòng máy, nhu cầu (gaming/đồ họa/văn phòng) và tình trạng cũ/mới.
 */
export async function getSuggestedProductsForPost(
  post: Pick<BlogPost, "title" | "tag" | "excerpt">,
  limit = 4,
): Promise<Product[]> {
  const pool = await loadSuggestProductPool();
  if (!pool.length) return [];
  const hay = normalizeText(`${post.title} ${post.tag} ${post.excerpt}`);

  const scored = pool.map((p, idx) => {
    let score = p.isFeatured ? 1 : 0;
    const brand = normalizeText(p.brand);
    if (brand && hay.includes(brand)) score += 6;
    if (p.series) {
      const seriesWord = normalizeText(p.series.replace(/-/g, " "));
      const parts = seriesWord.split(" ").filter((w) => w.length >= 3);
      if (parts.some((w) => hay.includes(w))) score += 5;
    }
    const needs = p.needs ?? [];
    if (hay.includes("gaming") && needs.some((n) => n.includes("gaming"))) score += 4;
    if (
      (hay.includes("do hoa") || hay.includes("may tram") || hay.includes("render")) &&
      needs.some((n) => n.includes("do-hoa"))
    ) {
      score += 4;
    }
    if (
      (hay.includes("van phong") || hay.includes("sinh vien") || hay.includes("mong nhe")) &&
      needs.some((n) => n.includes("van-phong") || n.includes("mong-nhe") || n.includes("sinh-vien"))
    ) {
      score += 3;
    }
    const isUsed = (p.condition ?? "used") === "used";
    if ((hay.includes("laptop cu") || hay.includes("may cu") || hay.includes("like new")) && isUsed) {
      score += 2;
    }
    if ((hay.includes("laptop moi") || hay.includes("may moi")) && !isUsed) {
      score += 2;
    }
    return { p, score, idx };
  });

  scored.sort((a, b) => b.score - a.score || a.idx - b.idx);
  return scored.slice(0, limit).map((x) => x.p);
}

/**
 * Gợi ý bài viết tư vấn liên quan cho trang chi tiết sản phẩm (Internal Linking Sản phẩm -> Blog).
 * Dùng loadBlogPostSummaries (đã cache + không đọc content HTML + không chạy JSDOM).
 */
export async function getRelatedPostsForProduct(
  product: Pick<Product, "brand" | "series" | "needs" | "condition">,
  limit = 3,
): Promise<BlogPost[]> {
  const posts = await loadBlogPostSummaries();
  if (!posts.length) return [];
  const brand = normalizeText(product.brand);
  const seriesParts = product.series
    ? normalizeText(product.series.replace(/-/g, " "))
        .split(" ")
        .filter((w) => w.length >= 3)
    : [];
  const needs = product.needs ?? [];
  const isUsed = (product.condition ?? "used") === "used";

  const scored = posts.map((post, idx) => {
    const hay = normalizeText(`${post.title} ${post.tag} ${post.excerpt}`);
    let score = 0;
    if (brand && hay.includes(brand)) score += 6;
    if (seriesParts.some((w) => hay.includes(w))) score += 4;
    if (needs.some((n) => n.includes("gaming")) && hay.includes("gaming")) score += 4;
    if (
      needs.some((n) => n.includes("do-hoa")) &&
      (hay.includes("do hoa") || hay.includes("may tram") || hay.includes("render"))
    ) {
      score += 4;
    }
    if (
      needs.some((n) => n.includes("van-phong")) &&
      (hay.includes("van phong") || hay.includes("sinh vien"))
    ) {
      score += 3;
    }
    if (isUsed && (hay.includes("laptop cu") || hay.includes("da nang"))) score += 2;
    return { post, score, idx };
  });

  scored.sort((a, b) => b.score - a.score || a.idx - b.idx);
  return scored.slice(0, limit).map((x) => x.post);
}

/** Sitemap: slug + ngày tạo bài viết. */
export async function getSitemapPosts(): Promise<{ slug: string; createdAt: Date | null }[]> {
  if (NO_DB) return BLOG_POSTS.map((p) => ({ slug: p.slug, createdAt: null }));
  return prisma.blogPost.findMany({ select: { slug: true, createdAt: true } });
}

// --- Trang chính sách (nội dung sửa qua admin, ghi đè bản mặc định) ---
export async function getPolicyOverride(
  slug: string,
): Promise<Policy | null> {
  if (NO_DB) return null;
  try {
    const page = await prisma.page.findUnique({ where: { id: slug } });
    if (!page) return null;
    const content =
      (page.content as { intro?: string[]; sections?: Section[] } | null) ?? {};
    return {
      title: page.title,
      lead: page.lead ?? "",
      intro: Array.isArray(content.intro) ? content.intro : [],
      sections: Array.isArray(content.sections) ? content.sections : [],
    };
  } catch {
    return null;
  }
}

const POLICY_SLUGS_SETTING = "policySlugs";

function cleanPolicySlugMap(raw: unknown): Record<string, string> {
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) return {};
  const map: Record<string, string> = {};
  for (const [key, value] of Object.entries(raw)) {
    const slug = String(value ?? "").trim();
    if (POLICIES[key] && isValidPageSlug(slug)) map[key] = slug;
  }
  return map;
}

export async function getPolicySlugMap(): Promise<Record<string, string>> {
  if (NO_DB) return {};
  const s = await prisma.setting.findUnique({
    where: { key: POLICY_SLUGS_SETTING },
  });
  try {
    return cleanPolicySlugMap(s ? JSON.parse(s.value) : {});
  } catch {
    return {};
  }
}

export async function getPolicyPublicSlug(id: string): Promise<string> {
  if (!POLICIES[id]) return id;
  const map = await getPolicySlugMap();
  return map[id] ?? id;
}

export async function getPagePublicPath(id: string): Promise<string> {
  if (POLICIES[id]) return `/chinh-sach/${await getPolicyPublicSlug(id)}`;
  if (INFO_PAGES[id]) return `/${id}`;
  return `/chinh-sach/${id}`;
}

export async function resolvePolicySlug(slug: string): Promise<string> {
  const map = await getPolicySlugMap();
  const mapped = Object.entries(map).find(([, publicSlug]) => publicSlug === slug);
  return mapped?.[0] ?? slug;
}

export async function getPolicyNavItems(): Promise<
  { label: string; href: string }[]
> {
  const [map, overrides] = await Promise.all([
    getPolicySlugMap(),
    NO_DB
      ? Promise.resolve([] as { id: string; title: string }[])
      : prisma.page.findMany({ select: { id: true, title: true } }),
  ]);
  const titleById = new Map(overrides.map((p) => [p.id, p.title]));
  return POLICY_NAV.map((item) => {
    const id = item.href.split("/").pop() ?? "";
    return {
      label: titleById.get(id) ?? item.label,
      href: `/chinh-sach/${map[id] ?? id}`,
    };
  });
}

// --- Sản phẩm & thương hiệu (admin) ---
/** Danh sách sản phẩm cho trang quản trị (đọc DB thật; NO_DB trả mock để xem demo). */
export async function getAdminProducts() {
  if (NO_DB) {
    return MOCK_PRODUCTS.map((p, i) => ({
      id: p.id,
      slug: p.slug,
      name: p.name,
      brand: p.brand,
      price: p.price,
      condition: p.condition ?? "used",
      stockStatus: p.stockStatus ?? "con_hang",
      cpu: p.cpu,
      ram: p.ram,
      storage: p.storage,
      series: p.series ?? "",
      updatedBy: "admin",
      image: p.images?.find((u) => u && u.trim()) ?? null,
      accent: p.accent,
      isFeatured: Boolean(p.isFeatured),
      active: p.active ?? true,
      views: p.views ?? (i + 1) * 42,
      sort: i + 1,
    }));
  }
  const rows = await prisma.product.findMany({
    ...withBrand,
    orderBy: [{ sort: "asc" }, { createdAt: "desc" }],
  });
  return rows.map((p) => ({
    id: p.id,
    slug: p.slug,
    name: p.name,
    brand: p.brand.name,
    price: p.price,
    condition: p.condition,
    stockStatus: p.stockStatus ?? "con_hang",
    cpu: p.cpu,
    ram: p.ram,
    storage: p.storage,
    series: p.series ?? "", // slug dòng máy để lọc trong admin
    updatedBy: p.updatedBy ?? "", // email admin thêm/sửa gần nhất
    // Luôn lấy ảnh đầu tiên hợp lệ của sản phẩm.
    image: p.images?.find((u) => u && u.trim()) ?? null,
    accent: p.accent as ProductAccent,
    isFeatured: p.isFeatured,
    active: p.active,
    views: p.views,
    sort: p.sort,
  }));
}

/** Sản phẩm NỔI BẬT (đang hiện) theo đúng thứ tự trên trang chủ — cho trang sắp xếp ở admin. */
export async function getAdminFeatured(): Promise<
  { id: string; name: string; brand: string; price: number; image: string | null }[]
> {
  if (NO_DB) {
    return FEATURED_PRODUCTS.slice(0, FEATURED_LIMIT).map((p) => ({
      id: p.id,
      name: p.name,
      brand: p.brand,
      price: p.price,
      image: p.images?.[0] ?? null,
    }));
  }
  const rows = await prisma.product.findMany({
    where: { isFeatured: true, active: true },
    orderBy: [{ sort: "asc" }, { createdAt: "desc" }],
    take: FEATURED_LIMIT,
    select: {
      id: true,
      name: true,
      price: true,
      images: true,
      brand: { select: { name: true } },
    },
  });
  return rows.map((r) => ({
    id: r.id,
    name: r.name,
    brand: r.brand.name,
    price: r.price,
    image: r.images?.[0] ?? null,
  }));
}

/** 1 sản phẩm (đủ trường) để đổ vào form sửa. */
export async function getAdminProductById(id: string) {
  if (NO_DB) return null;
  const p = await prisma.product.findUnique({ where: { id }, ...withBrand });
  if (!p) return null;
  return { ...p, brandName: p.brand.name };
}


/** Thương hiệu + số sản phẩm mỗi hãng. */
export async function getAdminBrands() {
  if (NO_DB) return [];
  const rows = await prisma.brand.findMany({
    orderBy: { name: "asc" },
    include: { _count: { select: { products: true } } },
  });
  return rows.map((b) => ({
    id: b.id,
    name: b.name,
    slug: b.slug,
    count: b._count.products,
  }));
}

// --- Đơn hàng (admin) ---
export async function getOrders() {
  if (NO_DB) return [];
  return prisma.order.findMany({ orderBy: { createdAt: "desc" } });
}

/**
 * Các đơn CHƯA XONG (Mới + Đang xử lý) và số lượng, cho khối "Đơn cần xử lý" ở trang
 * tổng quan admin. Đơn Hoàn thành / Đã huỷ không hiện ở đây nữa.
 */
export async function getDashboardOrders(limit = 8): Promise<{
  pending: number;
  recent: {
    id: string;
    type: string;
    name: string;
    total: number | null;
    model: string | null;
    status: string;
    createdAt: Date;
  }[];
}> {
  if (NO_DB) {
    const now = Date.now();
    return {
      pending: 3,
      recent: [
        { id: "demo1", type: "purchase", name: "Nguyễn Văn An", total: 28990000, model: null, status: "new", createdAt: new Date(now - 12 * 60000) },
        { id: "demo2", type: "tradein", name: "Trần Thị Bích", total: null, model: "MacBook Air M1", status: "new", createdAt: new Date(now - 3 * 3600000) },
        { id: "demo3", type: "purchase", name: "Lê Hoàng Nam", total: 24990000, model: null, status: "processing", createdAt: new Date(now - 26 * 3600000) },
      ].slice(0, limit),
    };
  }
  const [pending, recent] = await Promise.all([
    prisma.order.count({ where: { status: { in: ["new", "processing"] } } }),
    prisma.order.findMany({
      where: { status: { in: ["new", "processing"] } },
      orderBy: { createdAt: "desc" },
      take: limit,
      select: {
        id: true,
        type: true,
        name: true,
        total: true,
        model: true,
        status: true,
        createdAt: true,
      },
    }),
  ]);
  return { pending, recent };
}

// Đơn hàng của 1 khách (cho trang "Đơn hàng của tôi").
export async function getUserOrders(userId: string) {
  if (NO_DB) return [];
  return prisma.order.findMany({
    where: { userId },
    orderBy: { createdAt: "desc" },
  });
}

// --- Tài khoản quản trị (admin) ---
export async function getAdminUsers() {
  if (NO_DB) return [];
  return prisma.user.findMany({
    where: { role: "admin" },
    select: { id: true, name: true, email: true, phone: true, createdAt: true },
    orderBy: { createdAt: "desc" },
  });
}

// --- Tài khoản khách hàng (user) ---
const CUSTOMERS_PER_PAGE = 20;

export async function getCustomerUsers(page = 1) {
  if (NO_DB) return { users: [], total: 0, totalPages: 0 };
  const skip = (page - 1) * CUSTOMERS_PER_PAGE;
  const [users, total] = await Promise.all([
    prisma.user.findMany({
      where: { role: "user" },
      select: {
        id: true,
        name: true,
        email: true,
        phone: true,
        createdAt: true,
      },
      orderBy: { createdAt: "desc" },
      skip,
      take: CUSTOMERS_PER_PAGE,
    }),
    prisma.user.count({ where: { role: "user" } }),
  ]);
  return { users, total, totalPages: Math.ceil(total / CUSTOMERS_PER_PAGE) };
}

// --- Ảnh khách hàng (lưu danh sách URL trong Setting "customerPhotos") ---
export async function getCustomerPhotoUrls(): Promise<string[]> {
  if (NO_DB) return [];
  const s = await prisma.setting.findUnique({
    where: { key: "customerPhotos" },
  });
  try {
    const parsed = s ? JSON.parse(s.value) : [];
    return Array.isArray(parsed)
      ? parsed.filter((x): x is string => typeof x === "string")
      : [];
  } catch {
    return [];
  }
}

export async function getCustomerPhotos(): Promise<CustomerPhoto[]> {
  const urls = await getCustomerPhotoUrls();
  if (!urls.length) return CUSTOMER_PHOTOS; // chưa cấu hình -> dùng placeholder
  return urls.map((image, i) => ({
    id: `kh-${i}`,
    alt: `Khách hàng ${i + 1} tại Laptop Chính Nguyễn`,
    image,
  }));
}

// --- Banner (lưu danh sách {image, href} trong Setting) ---
async function readBanners(key: string): Promise<BannerItem[]> {
  if (NO_DB) return [];
  const s = await prisma.setting.findUnique({ where: { key } });
  try {
    const parsed = s ? JSON.parse(s.value) : [];
    if (!Array.isArray(parsed)) return [];
    return parsed
      .filter(
        (x): x is { image: string; href?: unknown; alt?: unknown } =>
          x && typeof x.image === "string" && x.image.trim() !== "",
      )
      .map((x) => ({
        image: x.image,
        href: typeof x.href === "string" && x.href ? x.href : "/san-pham",
        ...(typeof x.alt === "string" && x.alt.trim()
          ? { alt: x.alt.trim() }
          : {}),
      }));
  } catch {
    return [];
  }
}

export function getHeroBanners(): Promise<BannerItem[]> {
  return readBanners("heroBanners");
}
export function getSideBanners(): Promise<BannerItem[]> {
  return readBanners("sideBanners");
}

/** Số đơn hàng đang chờ xử lý (dùng cho badge đỏ trên Sidebar Admin). */
export async function getPendingOrderCount(): Promise<number> {
  if (NO_DB) return 3;
  try {
    return await prisma.order.count({
      where: { status: { in: ["new", "processing"] } },
    });
  } catch {
    return 0;
  }
}

// --- Thống kê tổng quan (admin dashboard) ---
export interface DashboardCounts {
  orders: number;
  products: number;
  reviews: number;
  posts: number;
  users: number;
  doneRevenue: number;
}
export interface TrafficStats {
  online: number;
  today: number;
  month: number;
  year: number;
  total: number;
}

function vnDateStr(): string {
  return new Date(Date.now() + 7 * 3600 * 1000).toISOString().slice(0, 10);
}

export async function getDashboardCounts(): Promise<DashboardCounts> {
  if (NO_DB) {
    return {
      orders: 5900,
      products: MOCK_PRODUCTS.length,
      reviews: 146,
      posts: BLOG_POSTS.length,
      users: 9145,
      doneRevenue: 348_500_000,
    };
  }
  const [orders, products, posts, users, reviewAgg, revAgg] = await Promise.all([
    prisma.order.count(),
    prisma.product.count(),
    prisma.blogPost.count(),
    prisma.user.count(),
    prisma.product.aggregate({ _sum: { reviewCount: true } }),
    prisma.order.aggregate({
      where: { status: "done", total: { not: null } },
      _sum: { total: true },
    }),
  ]);
  return {
    orders,
    products,
    posts,
    users,
    reviews: reviewAgg._sum.reviewCount ?? 0,
    doneRevenue: revAgg._sum.total ?? 0,
  };
}

export async function getTrafficStats(): Promise<TrafficStats> {
  if (NO_DB) {
    return {
      online: 620,
      today: 8602,
      month: 241498,
      year: 3963322,
      total: 12917744,
    };
  }
  const today = vnDateStr();
  const ym = today.slice(0, 7);
  const y = today.slice(0, 4);
  const [rows, online] = await Promise.all([
    prisma.dailyView.findMany(),
    prisma.activeVisitor.count({
      where: { lastSeen: { gt: new Date(Date.now() - 5 * 60 * 1000) } },
    }),
  ]);
  let todayC = 0,
    month = 0,
    year = 0,
    total = 0;
  for (const r of rows) {
    total += r.count;
    if (r.date === today) todayC += r.count;
    if (r.date.startsWith(ym)) month += r.count;
    if (r.date.startsWith(y)) year += r.count;
  }
  return { online, today: todayC, month, year, total };
}

// Lượt xem theo TỪNG NGÀY của 1 tháng (cho biểu đồ khi lọc tháng). ym = "2026-07".
export async function getDailyViews(ym: string): Promise<number[]> {
  const [y, m] = ym.split("-").map(Number);
  const days = new Date(y, m, 0).getDate(); // số ngày trong tháng
  if (NO_DB) {
    return Array.from({ length: days }, (_, i) => {
      const base = 7000 + Math.round(2500 * Math.sin(i / 3));
      return Math.max(0, i > days - 3 ? Math.round(base * 0.4) : base);
    });
  }
  const rows = await prisma.dailyView.findMany({
    where: { date: { startsWith: ym } },
  });
  const arr = Array<number>(days).fill(0);
  for (const r of rows) {
    const d = Number(r.date.slice(8, 10));
    if (d >= 1 && d <= days) arr[d - 1] = r.count;
  }
  return arr;
}

// Tổng lượt xem theo 12 tháng của 1 năm (cho biểu đồ). year = "2026".
export async function getMonthlyViews(year: string): Promise<number[]> {
  const months = Array<number>(12).fill(0);
  if (NO_DB) {
    return [
      23800, 21200, 22100, 23600, 21400, 26200, 27100, 27400, 25100, 21900,
      9800, 0,
    ];
  }
  const rows = await prisma.dailyView.findMany({
    where: { date: { startsWith: year } },
  });
  for (const r of rows) {
    const m = Number(r.date.slice(5, 7)) - 1;
    if (m >= 0 && m < 12) months[m] += r.count;
  }
  return months;
}

// --- Cài đặt ---
async function getSettingRaw(key: string): Promise<string | null> {
  // Xem local: bật sẵn Flash Sale để thấy đủ khối trên trang chủ.
  if (NO_DB)
    return ["flashSaleEnabled"].includes(key) ? "true" : null;
  const s = await prisma.setting.findUnique({ where: { key } });
  return s?.value ?? null;
}

/**
 * NGUỒN DUY NHẤT cho mọi link chính sách trên web (Footer, sitemap, thanh điều
 * hướng trang chính sách): 6 trang cố định THEO slug/tiêu đề admin đã sửa + các
 * trang admin tự tạo. Cache 60s (Footer có mặt ở mọi trang, tránh query lặp);
 * admin lưu/xoá -> revalidateTag("policy-links") làm mới ngay.
 */
export const getPolicyLinks = unstable_cache(
  async (): Promise<{ label: string; href: string }[]> => {
    const [nav, custom] = await Promise.all([
      getPolicyNavItems(),
      getCustomPages(),
    ]);
    return [
      ...nav,
      ...custom.map((p) => ({ label: p.title, href: `/chinh-sach/${p.slug}` })),
    ];
  },
  ["policy-links"],
  { revalidate: 60, tags: ["policy-links"] },
);

/** Danh sách trang tuỳ chỉnh admin tự tạo (không phải trang cố định trong code). */
export async function getCustomPages(): Promise<
  { slug: string; title: string }[]
> {
  if (NO_DB) return [];
  const rows = await prisma.page.findMany({ select: { id: true, title: true } });
  return rows
    .filter((r) => !EDITABLE_PAGES[r.id]) // bỏ các bản override của trang cố định
    .map((r) => ({ slug: r.id, title: r.title }));
}

/** Ảnh không gian cửa hàng (admin upload, Setting "aboutPhotos") -> mảng URL. */
export async function getAboutPhotos(): Promise<string[]> {
  const raw = await getSetting("aboutPhotos");
  if (!raw) return [];
  try {
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed)
      ? parsed.filter((x): x is string => typeof x === "string" && x.trim() !== "")
      : [];
  } catch {
    return [];
  }
}

/**
 * Danh sách cửa hàng — admin tự thêm/sửa (lưu Setting "stores" dạng JSON
 * [{name,address,city}]). CHƯA từng cấu hình -> mặc định SITE.stores; đã lưu
 * (kể cả mảng rỗng khi admin xoá hết) -> theo đúng admin.
 * Dùng cho: Footer, trang Hệ thống cửa hàng, Liên hệ, schema trang chủ, chi tiết SP.
 */
export async function getStores(): Promise<Store[]> {
  const raw = await getSetting("stores");
  if (raw) {
    try {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) {
        const clean = parsed
          .filter(
            (x): x is { name: string; address: string; city?: unknown } =>
              x &&
              typeof x.name === "string" &&
              typeof x.address === "string" &&
              x.name.trim() !== "" &&
              x.address.trim() !== "",
          )
          .map((x) => ({
            name: x.name.trim(),
            address: x.address.trim(),
            city:
              typeof x.city === "string" && x.city.trim()
                ? x.city.trim()
                : "Đà Nẵng",
            mapUrl: cleanMapUrl((x as { mapUrl?: unknown }).mapUrl) || undefined,
            mapEmbed:
              extractEmbedSrc((x as { mapEmbed?: unknown }).mapEmbed) || undefined,
          }));
        // Đã lưu 1 mảng hợp lệ -> theo đúng admin, KỂ CẢ rỗng (admin xoá hết
        // thì hiện rỗng, không tự đổ lại 4 địa chỉ mặc định như trước).
        return clean;
      }
    } catch {
      // JSON hỏng -> rơi xuống mặc định
    }
  }
  return SITE.stores.map((s) => ({ ...s }));
}

/**
 * Danh sách "nhu cầu sử dụng" — admin tự sửa (lưu Setting "needs" dạng JSON
 * [{value,label}]). Chưa cấu hình -> dùng danh sách mặc định NEED_OPTIONS.
 * Dùng cho: ô tick nhu cầu ở form sản phẩm + bộ lọc nhu cầu ngoài web.
 */
// Danh sách "nhu cầu" cho ô TÍCH trong form sản phẩm — LẤY CHÍNH TỪ danh mục
// nhóm "nhu cầu" để đồng bộ với menu + bộ lọc. Value = slug danh mục (đúng cái
// CategoryView lọc). Chưa có danh mục nhu cầu nào -> quay về danh sách mặc định.
export async function getNeeds(): Promise<{ value: string; label: string }[]> {
  const nav = await getNavCategories();
  if (nav.needs.length) {
    return nav.needs.map((c) => ({ value: c.slug, label: c.name }));
  }
  return [...NEED_OPTIONS];
}

// ——— Build PC: linh kiện ———

// Mock linh kiện cho chế độ NO_DB (xem/giao diện local khi chưa có DB).
const MOCK_PC_PARTS: PcPart[] = [
  { id: "cpu-1", type: "cpu", name: "Intel Core i5-12400F", price: 2990000, brand: "Intel", note: "6 nhân 12 luồng, 4.4GHz" },
  { id: "cpu-2", type: "cpu", name: "Intel Core i5-13400F", price: 4290000, brand: "Intel", note: "10 nhân, 4.6GHz" },
  { id: "cpu-3", type: "cpu", name: "AMD Ryzen 5 5600", price: 2790000, brand: "AMD", note: "6 nhân 12 luồng" },
  { id: "main-1", type: "mainboard", name: "ASUS PRIME H610M-K", price: 1990000, brand: "ASUS", note: "LGA1700, DDR4" },
  { id: "main-2", type: "mainboard", name: "MSI B760M-A WIFI", price: 3490000, brand: "MSI", note: "LGA1700, DDR4, WiFi" },
  { id: "ram-1", type: "ram", name: "Corsair Vengeance 16GB (2x8) DDR4 3200", price: 990000, brand: "Corsair", note: "16GB DDR4" },
  { id: "ram-2", type: "ram", name: "Kingston Fury 32GB (2x16) DDR4 3600", price: 1890000, brand: "Kingston", note: "32GB DDR4" },
  { id: "vga-1", type: "vga", name: "NVIDIA RTX 4060 8GB", price: 8490000, brand: "NVIDIA", note: "8GB GDDR6" },
  { id: "vga-2", type: "vga", name: "NVIDIA RTX 4070 12GB", price: 15990000, brand: "NVIDIA", note: "12GB GDDR6X" },
  { id: "ssd-1", type: "storage", name: "Samsung 980 500GB NVMe", price: 890000, brand: "Samsung", note: "SSD NVMe Gen3" },
  { id: "ssd-2", type: "storage", name: "WD Black SN770 1TB NVMe", price: 1790000, brand: "WD", note: "SSD NVMe Gen4" },
  { id: "psu-1", type: "psu", name: "Corsair CV550 550W", price: 990000, brand: "Corsair", note: "550W 80+ Bronze" },
  { id: "psu-2", type: "psu", name: "Cooler Master MWE 650W", price: 1490000, brand: "Cooler Master", note: "650W 80+ Bronze" },
  { id: "case-1", type: "case", name: "Xigmatek Gaming X", price: 690000, brand: "Xigmatek", note: "ATX, kính cường lực" },
  { id: "cool-1", type: "cooling", name: "Deepcool AK400", price: 690000, brand: "Deepcool", note: "Tản khí, 4 ống đồng" },
];

/** Linh kiện đang bật (cho trang Build PC), sắp theo type + sort + giá. */
export async function getPcParts(): Promise<PcPart[]> {
  if (NO_DB) return MOCK_PC_PARTS;
  const rows = await prisma.pcPart.findMany({
    where: { active: true },
    orderBy: [{ type: "asc" }, { sort: "asc" }, { price: "asc" }],
    select: {
      id: true,
      type: true,
      name: true,
      price: true,
      brand: true,
      image: true,
      note: true,
    },
  });
  return rows;
}

/** Toàn bộ linh kiện (kể cả tắt) cho trang admin. */
export async function getPcPartsAdmin(): Promise<
  (PcPart & { active: boolean; sort: number })[]
> {
  if (NO_DB) return MOCK_PC_PARTS.map((p) => ({ ...p, active: true, sort: 0 }));
  return prisma.pcPart.findMany({
    orderBy: [{ type: "asc" }, { sort: "asc" }, { price: "asc" }],
  });
}

/** 1 linh kiện theo id (cho trang sửa trong admin). */
export async function getPcPartById(
  id: string,
): Promise<(PcPart & { active: boolean; sort: number }) | null> {
  if (NO_DB) {
    const p = MOCK_PC_PARTS.find((x) => x.id === id);
    return p ? { ...p, active: true, sort: 0 } : null;
  }
  return prisma.pcPart.findUnique({ where: { id } });
}

// ——— Kiểm tra SEO tổng quan cho trang /admin/seo ———
export interface SeoAuditProduct {
  id: string;
  slug: string;
  name: string;
  brand: string;
  imageCount: number;
  hasOwnDesc: boolean;
  hasMetaTitle: boolean;
  hasMetaDesc: boolean;
  issues: string[];
}

export interface SeoAuditCategory {
  slug: string;
  name: string;
  group: string | null;
  hasSeoContent: boolean;
  hasFaq: boolean;
  hasMetaTitle: boolean;
  hasMetaDesc: boolean;
  issues: string[];
}

export interface SeoAuditPost {
  slug: string;
  title: string;
  hasImage: boolean;
  excerptLen: number;
  issues: string[];
}

export interface SeoAuditChecklistItem {
  label: string;
  ok: boolean;
  detail: string;
  href: string;
}

export interface SeoAuditData {
  score: number;
  totals: {
    products: number;
    productsWithIssues: number;
    productsNoImage: number;
    productsNoDesc: number;
    categories: number;
    categoriesMissingSeo: number;
    posts: number;
    postsWithIssues: number;
  };
  products: SeoAuditProduct[];
  categories: SeoAuditCategory[];
  posts: SeoAuditPost[];
  checklist: SeoAuditChecklistItem[];
}

export async function getSeoAuditData(): Promise<SeoAuditData> {
  const [stores, heroBanners, sideBanners, aboutPhotos, ga4Id, gtmId, bctEnabled] =
    await Promise.all([
      getStores(),
      getHeroBanners(),
      getSideBanners(),
      getAboutPhotos(),
      getSetting("ga4Id"),
      getSetting("gtmId"),
      getSetting("bctEnabled"),
    ]);

  let products: SeoAuditProduct[] = [];
  let categories: SeoAuditCategory[] = [];
  let posts: SeoAuditPost[] = [];

  if (NO_DB) {
    products = MOCK_PRODUCTS.map((p) => {
      const imageCount = p.images?.length ?? 0;
      const hasOwnDesc = Boolean(p.description && p.description.trim().length > 40);
      const hasMetaTitle = Boolean(p.metaTitle?.trim());
      const hasMetaDesc = Boolean(p.metaDescription?.trim());
      const issues: string[] = [];
      if (imageCount === 0) issues.push("Chưa có ảnh thật");
      else if (imageCount < 3) issues.push(`Ít ảnh (${imageCount})`);
      if (!hasOwnDesc) issues.push("Chưa có mô tả riêng");
      if (!hasMetaTitle) issues.push("Meta Title tự động");
      return {
        id: p.id,
        slug: p.slug,
        name: p.name,
        brand: p.brand,
        imageCount,
        hasOwnDesc,
        hasMetaTitle,
        hasMetaDesc,
        issues,
      };
    });
    categories = CATEGORIES.filter((c) => !HIDDEN_CATEGORY_SLUGS.has(c.slug)).map(
      (c) => ({
        slug: c.slug,
        name: c.name,
        group: c.group ?? null,
        hasSeoContent: false,
        hasFaq: false,
        hasMetaTitle: false,
        hasMetaDesc: false,
        issues: ["Chưa có bài SEO trong DB", "Chưa có FAQ trong DB"],
      }),
    );
    posts = BLOG_POSTS.map((b) => {
      const hasImage = Boolean(b.image);
      const excerptLen = (b.excerpt ?? "").trim().length;
      const issues: string[] = [];
      if (!hasImage) issues.push("Thiếu ảnh bìa");
      if (excerptLen < 60) issues.push("Tóm tắt ngắn (<60 ký tự)");
      return { slug: b.slug, title: b.title, hasImage, excerptLen, issues };
    });
  } else {
    const [pRows, cRows, bRows] = await Promise.all([
      prisma.product.findMany({
        where: { active: true },
        orderBy: [{ sort: "asc" }, { updatedAt: "desc" }],
        select: {
          id: true,
          slug: true,
          name: true,
          images: true,
          description: true,
          metaTitle: true,
          metaDescription: true,
          brand: { select: { name: true } },
        },
      }),
      prisma.category.findMany({
        orderBy: { sort: "asc" },
        select: {
          slug: true,
          name: true,
          group: true,
          seoContent: true,
          faq: true,
          metaTitle: true,
          metaDescription: true,
        },
      }),
      prisma.blogPost.findMany({
        orderBy: { createdAt: "desc" },
        select: { slug: true, title: true, image: true, excerpt: true },
      }),
    ]);

    products = pRows.map((p) => {
      const imageCount = p.images?.length ?? 0;
      const descText =
        typeof p.description === "string"
          ? p.description.replace(/<[^>]+>/g, "").trim()
          : Array.isArray(p.description)
            ? JSON.stringify(p.description)
            : "";
      const hasOwnDesc = descText.length > 40;
      const hasMetaTitle = Boolean(p.metaTitle?.trim());
      const hasMetaDesc = Boolean(p.metaDescription?.trim());
      const issues: string[] = [];
      if (imageCount === 0) issues.push("Chưa có ảnh thật");
      else if (imageCount < 3) issues.push(`Ít ảnh (${imageCount})`);
      if (!hasOwnDesc) issues.push("Chưa có mô tả riêng");
      if (!hasMetaTitle) issues.push("Meta Title tự động");
      return {
        id: p.id,
        slug: p.slug,
        name: p.name,
        brand: p.brand.name,
        imageCount,
        hasOwnDesc,
        hasMetaTitle,
        hasMetaDesc,
        issues,
      };
    });

    categories = cRows
      .filter((c) => !HIDDEN_CATEGORY_SLUGS.has(c.slug))
      .map((c) => {
        const hasSeoContent = Boolean(
          c.seoContent && c.seoContent.replace(/<[^>]+>/g, "").trim().length > 80,
        );
        const hasFaq = parseFaq(c.faq).length > 0;
        const hasMetaTitle = Boolean(c.metaTitle?.trim());
        const hasMetaDesc = Boolean(c.metaDescription?.trim());
        const issues: string[] = [];
        if (!hasSeoContent) issues.push("Chưa có bài viết SEO");
        if (!hasFaq) issues.push("Chưa có FAQ");
        if (!hasMetaTitle) issues.push("Meta Title tự động");
        if (!hasMetaDesc) issues.push("Meta Description tự động");
        return {
          slug: c.slug,
          name: c.name,
          group: c.group,
          hasSeoContent,
          hasFaq,
          hasMetaTitle,
          hasMetaDesc,
          issues,
        };
      });

    posts = bRows.map((b) => {
      const hasImage = Boolean(b.image?.trim());
      const excerptLen = (b.excerpt ?? "").trim().length;
      const issues: string[] = [];
      if (!hasImage) issues.push("Thiếu ảnh bìa");
      if (excerptLen < 60) issues.push("Tóm tắt ngắn (<60 ký tự)");
      return { slug: b.slug, title: b.title, hasImage, excerptLen, issues };
    });
  }

  const storesWithMap = stores.filter((s) => s.mapUrl || s.mapEmbed).length;
  const allBanners = [...heroBanners, ...sideBanners];
  const bannersMissingAlt = allBanners.filter((b) => !b.alt?.trim()).length;

  const checklist: SeoAuditChecklistItem[] = [
    {
      label: "Google Analytics 4 / Tag Manager",
      ok: Boolean(ga4Id?.trim() || gtmId?.trim()),
      detail:
        ga4Id?.trim() || gtmId?.trim()
          ? `Đã cấu hình (${[ga4Id, gtmId].filter(Boolean).join(" · ")})`
          : "Chưa nhập mã GA4 hoặc GTM để theo dõi lưu lượng truy cập & từ khóa.",
      href: "/admin/cai-dat",
    },
    {
      label: "Bản đồ Google Maps cho các cửa hàng (Local SEO)",
      ok: stores.length > 0 && storesWithMap === stores.length,
      detail:
        stores.length === 0
          ? "Chưa cấu hình danh sách cửa hàng."
          : `${storesWithMap}/${stores.length} cửa hàng đã gắn link/iframe Google Maps (tự sinh tọa độ Geo trong Schema).`,
      href: "/admin/cua-hang",
    },
    {
      label: "Ảnh thật không gian cửa hàng (LocalBusiness Image)",
      ok: aboutPhotos.length > 0,
      detail:
        aboutPhotos.length > 0
          ? `Đã có ${aboutPhotos.length} ảnh cửa hàng thật (được dùng trong Schema ComputerStore).`
          : "Chưa tải ảnh cửa hàng thật — Schema đang dùng tạm logo.",
      href: "/admin/thu-vien-anh?tab=store",
    },
    {
      label: "Thuộc tính Alt SEO cho Banner",
      ok: allBanners.length === 0 || bannersMissingAlt === 0,
      detail:
        allBanners.length === 0
          ? "Đang dùng banner mặc định (đã có text mô tả sẵn)."
          : bannersMissingAlt === 0
            ? "Toàn bộ banner đã có mô tả ảnh SEO (alt)."
            : `${bannersMissingAlt}/${allBanners.length} banner chưa nhập alt riêng (đang dùng alt mặc định).`,
      href: "/admin/banner",
    },
    {
      label: "Chứng nhận Bộ Công Thương (E-E-A-T)",
      ok: bctEnabled === "true",
      detail:
        bctEnabled === "true"
          ? "Đã bật logo Bộ Công Thương ở footer."
          : "Đang tắt — nhớ bật ngay khi được online.gov.vn duyệt để tăng độ uy tín SEO.",
      href: "/admin/cai-dat",
    },
  ];

  const productsNoImage = products.filter((p) => p.imageCount === 0).length;
  const productsNoDesc = products.filter((p) => !p.hasOwnDesc).length;
  const productsWithIssues = products.filter(
    (p) => p.imageCount < 3 || !p.hasOwnDesc,
  ).length;
  const categoriesMissingSeo = categories.filter(
    (c) => !c.hasSeoContent || !c.hasFaq,
  ).length;
  const postsWithIssues = posts.filter((p) => p.issues.length > 0).length;

  // Điểm tổng hợp 0–100 (trọng số: SP 35%, Danh mục 30%, Blog 15%, Checklist 20%)
  const prodScore = products.length
    ? ((products.length - productsNoImage * 0.6 - productsNoDesc * 0.4) /
        products.length) *
      35
    : 35;
  const catScore = categories.length
    ? ((categories.length - categoriesMissingSeo) / categories.length) * 30
    : 30;
  const postScore = posts.length
    ? ((posts.length - postsWithIssues) / posts.length) * 15
    : 15;
  const checkScore =
    (checklist.filter((c) => c.ok).length / checklist.length) * 20;
  const score = Math.max(
    0,
    Math.min(100, Math.round(prodScore + catScore + postScore + checkScore)),
  );

  return {
    score,
    totals: {
      products: products.length,
      productsWithIssues,
      productsNoImage,
      productsNoDesc,
      categories: categories.length,
      categoriesMissingSeo,
      posts: posts.length,
      postsWithIssues,
    },
    products,
    categories,
    posts,
    checklist,
  };
}

/** Đảm bảo type hợp lệ (dùng ở API). */
export function validPcPartType(type: string): boolean {
  return PC_PART_TYPE_KEYS.includes(type);
}

// ---------------------------------------------------------------------------
// CACHE dữ liệu ít đổi (60s) — dùng chung cho Header/Footer/trang sản phẩm/danh mục.
// Trước đây mỗi lượt xem chạy ~20 truy vấn (mega-menu 3, nút nổi 3, footer ~8,
// trang ~8...). Giờ chỉ chạy lại khi hết hạn HOẶC khi admin lưu (các API admin gọi
// revalidateTag("site-data") nên sửa xong web cập nhật ngay).
// ---------------------------------------------------------------------------
const SITE_DATA = { revalidate: 60, tags: ["site-data"] };

export const getCategories = unstable_cache(getCategoriesRaw, ["categories"], SITE_DATA);
export const getNavCategories = unstable_cache(getNavCategoriesRaw, ["nav-categories"], SITE_DATA);
export const getCategorySeo = unstable_cache(getCategorySeoRaw, ["category-seo"], SITE_DATA);
export const getBrandBySlug = unstable_cache(getBrandBySlugRaw, ["brand-by-slug"], SITE_DATA);
export const getBrands = unstable_cache(getBrandsRaw, ["brands"], SITE_DATA);
export const getSetting = unstable_cache(getSettingRaw, ["setting"], SITE_DATA);

// Máy liên quan chỉ cần slug + hãng -> cache theo 2 giá trị này (khỏi serialize cả object sản phẩm).
const getRelatedCached = unstable_cache(
  async (slug: string, brand: string, limit: number) =>
    getRelatedProductsRaw({ slug, brand } as Product, limit),
  ["related-products"],
  SITE_DATA,
);
export async function getRelatedProducts(product: Product, limit = 4): Promise<Product[]> {
  return getRelatedCached(product.slug, product.brand, limit);
}
