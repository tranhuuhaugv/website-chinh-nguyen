import type { Metadata } from "next";
import { notFound } from "next/navigation";
import {
  ProductDetailView,
  buildProductMetadata,
} from "@/components/product/ProductDetailView";
import {
  CategoryView,
  buildCategoryMetadata,
} from "@/components/category/CategoryView";
import {
  getBrandBySlug,
  getCategorySeo,
  getProductBySlug,
} from "@/lib/data";
import { getPriceLandingBySlug } from "@/lib/price-landings";
import type { RawParams } from "@/lib/product-query";

// Route GỐC: URL rút gọn không tiền tố. 1 slug có thể là TRANG TẦM GIÁ SEO,
// DANH MỤC (hãng / dòng máy / nhu cầu / loại) hoặc SẢN PHẨM.
// Link cũ /san-pham/<slug> & /danh-muc/<slug> được 301 về đây (next.config.mjs).
// Dùng ISR on-demand (revalidate = 3600, không pre-render hàng trăm SP lúc build)
// để build trên VPS 2GB nhanh gấp nhiều lần mà SEO & tốc độ tải vẫn giữ nguyên.
export const revalidate = 3600;

export async function generateStaticParams() {
  return [];
}

export async function generateMetadata({
  params,
  searchParams,
}: {
  params: { slug: string };
  searchParams: RawParams;
}): Promise<Metadata> {
  const slug = params.slug;
  const priceLanding = getPriceLandingBySlug(slug);
  if (priceLanding) {
    return buildCategoryMetadata(null, slug, null, searchParams, priceLanding);
  }
  const [category, brand] = await Promise.all([
    getCategorySeo(slug),
    getBrandBySlug(slug),
  ]);
  if (category || brand) {
    return buildCategoryMetadata(category, slug, brand, searchParams);
  }
  const product = await getProductBySlug(slug);
  if (product) return buildProductMetadata(product);
  return { title: "Không tìm thấy trang" };
}

export default async function SlugPage({
  params,
  searchParams,
}: {
  params: { slug: string };
  searchParams: RawParams;
}) {
  const slug = params.slug;
  const priceLanding = getPriceLandingBySlug(slug);
  if (priceLanding) {
    return (
      <CategoryView
        slug={slug}
        searchParams={searchParams}
        priceLanding={priceLanding}
      />
    );
  }
  const [category, brand] = await Promise.all([
    getCategorySeo(slug),
    getBrandBySlug(slug),
  ]);
  if (category || brand) {
    return <CategoryView slug={slug} searchParams={searchParams} />;
  }
  const product = await getProductBySlug(slug);
  if (product) return <ProductDetailView slug={slug} />;
  notFound();
}
