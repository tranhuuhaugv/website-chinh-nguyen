import type { Metadata } from "next";
import { Breadcrumb } from "@/components/Breadcrumb";
import { Container } from "@/components/Container";
import { Footer } from "@/components/Footer";
import { Header } from "@/components/Header";
import { FloatButtons } from "@/components/FloatButtons";
import { ProductBrowser } from "@/components/product/ProductBrowser";
import { CompareBar } from "@/components/compare/CompareBar";
import { CompareProvider } from "@/components/compare/CompareContext";
import {
  getAllProducts,
  getNavCategories,
  getNeeds,
  getSeriesCategories,
} from "@/lib/data";
import type { RawParams } from "@/lib/product-query";
import {
  SITE_URL,
  buildBreadcrumbJsonLd,
  buildPageMetadata,
  safeJsonLd,
} from "@/lib/seo";

export function generateMetadata({
  searchParams,
}: {
  searchParams: RawParams;
}): Metadata {
  const page = Number(searchParams.trang) > 1 ? Number(searchParams.trang) : 1;
  const baseTitle = "Tất cả Laptop Đà Nẵng chính hãng & Like New giá tốt";
  const title = page > 1 ? `${baseTitle} - Trang ${page}` : baseTitle;
  return buildPageMetadata({
    title,
    description:
      "Danh sách toàn bộ laptop chính hãng và laptop cũ Like New tại Đà Nẵng ở Laptop Chính Nguyễn — bảo hành CHIP-RAM-SSD 12 tháng, phần cứng 1 đổi 1 03 tháng, 15–20 ngày đầu đổi mẫu không mất phí, vệ sinh & phần mềm trọn đời.",
    path: `/san-pham${page > 1 ? `?trang=${page}` : ""}`,
  });
}

export default async function AllProductsPage({
  searchParams,
}: {
  searchParams: RawParams;
}) {
  const [products, series, needs, nav] = await Promise.all([
    getAllProducts(),
    getSeriesCategories(),
    getNeeds(),
    getNavCategories(),
  ]);
  const brands = Array.from(new Set(products.map((p) => p.brand)));
  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      buildBreadcrumbJsonLd([
        { name: "Trang chủ", path: "/" },
        { name: "Tất cả sản phẩm", path: "/san-pham" },
      ]),
      {
        "@type": "CollectionPage",
        name: "Tất cả Laptop tại Laptop Chính Nguyễn Đà Nẵng",
        url: `${SITE_URL}/san-pham`,
        mainEntity: {
          "@type": "ItemList",
          numberOfItems: products.length,
          itemListElement: products.slice(0, 12).map((p, idx) => ({
            "@type": "ListItem",
            position: idx + 1,
            name: p.name,
            url: `${SITE_URL}/${p.slug}`,
          })),
        },
      },
    ],
  };

  return (
    <CompareProvider>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: safeJsonLd(jsonLd) }}
      />
      <Header />
      <main className="py-6">
        <Container>
          <Breadcrumb
            items={[
              { label: "Trang chủ", href: "/" },
              { label: "Tất cả sản phẩm" },
            ]}
          />
          <h1 className="mb-1 mt-3 text-[26px] font-bold text-ink">
            Tất cả Laptop tại Đà Nẵng
          </h1>
          <p className="mb-5 text-[13.5px] text-muted">
            Khám phá toàn bộ laptop chính hãng và Like New giá tốt tại Laptop
            Chính Nguyễn — bảo hành CHIP·RAM·SSD 12 tháng, phần cứng 1 đổi 1 03
            tháng, đổi mẫu 15–20 ngày không mất phí.
          </p>

          <ProductBrowser
            basePath="/san-pham"
            searchParams={searchParams}
            products={products}
            brands={brands}
            series={series}
            needs={needs}
            needCategories={nav.needs}
          />
        </Container>
      </main>
      <Footer />
      <FloatButtons />
      <CompareBar />
    </CompareProvider>
  );
}
