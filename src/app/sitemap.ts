import type { MetadataRoute } from "next";
import {
  getSitemapProducts,
  getSitemapPosts,
  getBrands,
  getCategories,
  getCategoryCounts,
  getPolicyLinks,
} from "@/lib/data";
import { HIDDEN_CATEGORY_SLUGS } from "@/lib/site";
import { PRICE_LANDINGS } from "@/lib/price-landings";
import { SITE_URL } from "@/lib/seo";

// Tự sinh sitemap từ dữ liệu database (chỉ lấy slug + ngày sửa).
// lastModified dùng ngày THẬT (sản phẩm: updatedAt, bài viết: createdAt); trang
// không có ngày thì bỏ trống — ghi "now" cho mọi URL khiến Google bỏ qua trường này.
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [products, categories, brands, categoryCounts, posts, policyLinks] =
    await Promise.all([
      getSitemapProducts(),
      getCategories(),
      getBrands(),
      getCategoryCounts(),
      getSitemapPosts(),
      getPolicyLinks(),
    ]);

  const productUrls = products.map((p) => ({
    url: `${SITE_URL}/${p.slug}`,
    ...(p.updatedAt ? { lastModified: p.updatedAt } : {}),
    changeFrequency: "daily" as const,
    priority: 0.8,
  }));

  // Danh mục + trang hãng (hãng có thể chưa có bản ghi danh mục riêng).
  // Bỏ các danh mục rỗng (0 sản phẩm) khỏi sitemap để tránh thin content;
  // khi thêm sản phẩm vào danh mục đó sẽ tự xuất hiện lại.
  const listSlugs = Array.from(
    new Set(
      [...categories.map((c) => c.slug), ...brands.map((b) => b.slug)].filter(
        (s) => !HIDDEN_CATEGORY_SLUGS.has(s) && (categoryCounts[s] ?? 0) > 0,
      ),
    ),
  );
  const categoryUrls = listSlugs.map((slug) => ({
    url: `${SITE_URL}/${slug}`,
    changeFrequency: "weekly" as const,
    priority: 0.7,
  }));

  const priceLandingUrls = PRICE_LANDINGS.map((p) => ({
    url: `${SITE_URL}/${p.slug}`,
    changeFrequency: "weekly" as const,
    priority: 0.75,
  }));

  const postUrls = posts.map((p) => ({
    url: `${SITE_URL}/blog/${p.slug}`,
    ...(p.createdAt ? { lastModified: p.createdAt } : {}),
    changeFrequency: "monthly" as const,
    priority: 0.5,
  }));

  // Trang chủ đổi theo sản phẩm mới nhất.
  const latest = products.reduce<Date | null>(
    (max, p) => (p.updatedAt && (!max || p.updatedAt > max) ? p.updatedAt : max),
    null,
  );

  return [
    {
      url: SITE_URL,
      ...(latest ? { lastModified: latest } : {}),
      changeFrequency: "daily",
      priority: 1,
    },
    ...[
      "/san-pham",
      "/blog",
      "/gioi-thieu",
      "/lien-he",
      "/he-thong-cua-hang",
      "/thu-cu-doi-moi",
      ...policyLinks.map((l) => l.href),
    ].map((path) => ({
      url: `${SITE_URL}${path}`,
      changeFrequency: "monthly" as const,
      priority: 0.5,
    })),
    ...priceLandingUrls,
    ...categoryUrls,
    ...productUrls,
    ...postUrls,
  ];
}
