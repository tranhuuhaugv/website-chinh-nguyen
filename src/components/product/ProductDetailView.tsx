import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Breadcrumb } from "@/components/Breadcrumb";
import { BlogCard } from "@/components/blog/BlogCard";
import { Container } from "@/components/Container";
import { Footer } from "@/components/Footer";
import { Header } from "@/components/Header";
import { FloatButtons } from "@/components/FloatButtons";
import { MobileBuyBar } from "@/components/product/MobileBuyBar";
import { RecentlyViewed } from "@/components/product/RecentlyViewed";
import { FlashSlider } from "@/components/FlashSlider";
import { ProductCard } from "@/components/ProductCard";
import { SectionHead } from "@/components/SectionHead";
import { ProductGallery } from "@/components/product/ProductGallery";
import { ProductPurchase } from "@/components/product/ProductPurchase";
import { ProductVariants } from "@/components/product/ProductVariants";
import {
  ProductOptionProvider,
  ProductPrice,
  ProductOptionPicker,
} from "@/components/product/ProductOptions";
import { CompareBar } from "@/components/compare/CompareBar";
import { CompareProvider } from "@/components/compare/CompareContext";
import { MapPinIcon, StarIcon } from "@/components/icons";
import { CommitmentCards } from "@/components/product/CommitmentCards";
import { KeySpecs, PromoBox } from "@/components/product/ProductHighlights";
import { SITE } from "@/lib/site";
import {
  getProductBySlug,
  getProductVariants,
  getRelatedPostsForProduct,
  getRelatedProducts,
  getSeriesCategories,
  getStores,
} from "@/lib/data";
import type { Product } from "@/lib/types";
import { buildDescription, buildSpecGroups } from "@/lib/product-content";
import { richTextToText } from "@/lib/rich-text";
import { formatPrice } from "@/lib/format";
import { ORG_ID, SITE_URL, safeJsonLd, toAbsoluteUrl } from "@/lib/seo";

// Tình trạng hàng -> schema.org availability (phải khớp với nội dung trang).
const SCHEMA_AVAILABILITY: Record<string, string> = {
  con_hang: "https://schema.org/InStock",
  het_hang: "https://schema.org/OutOfStock",
  sap_ve: "https://schema.org/PreOrder",
};

// Metadata trang sản phẩm (route gốc /[slug] gọi khi slug là sản phẩm).
export function buildProductMetadata(product: Product): Metadata {
  const used = (product.condition ?? "used") === "used";
  const description =
    product.metaDescription ||
    `${product.name} - ${product.cpu}, RAM ${product.ram}, ${product.storage}${
      (product.stockStatus ?? "con_hang") === "con_hang"
        ? `. Giá ${formatPrice(product.price)}`
        : ""
    } tại Laptop Chính Nguyễn (Đà Nẵng). ${
      used
        ? "Bảo hành CHIP-RAM-SSD 12 tháng, phần cứng lỗi 1 đổi 1 03 tháng, 15–20 ngày đầu đổi mẫu mới không mất phí, vệ sinh & cài phần mềm trọn đời."
        : "Máy mới nguyên seal, bảo hành CHIP-RAM-SSD 12 tháng, phần cứng 1 đổi 1 03 tháng, vệ sinh & phần mềm trọn đời."
    }`;
  // Admin nhập Meta title thì dùng; không thì gắn từ khoá địa phương vào tên máy.
  const title =
    product.metaTitle || `${product.name} giá tốt tại Đà Nẵng`;
  const url = `${SITE_URL}/${product.slug}`;
  const ogImages = (product.images ?? []).map((i) => `${SITE_URL}${i}`);
  return {
    title,
    description,
    alternates: { canonical: url },
    openGraph: {
      title,
      description,
      url,
      type: "website",
      ...(ogImages.length ? { images: ogImages } : {}),
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      ...(ogImages.length ? { images: ogImages } : {}),
    },
  };
}

export async function ProductDetailView({ slug }: { slug: string }) {
  const product = await getProductBySlug(slug);
  if (!product) notFound();

  const isUsed = (product.condition ?? "used") === "used";
  const discount = product.oldPrice
    ? Math.round((1 - product.price / product.oldPrice) * 100)
    : 0;
  // Tình trạng hàng -> nhãn + màu badge.
  const STOCK: Record<string, { label: string; cls: string; dot: string }> = {
    con_hang: {
      label: "Còn hàng",
      cls: "bg-green-soft text-green-d",
      dot: "bg-green",
    },
    het_hang: { label: "Hết hàng", cls: "bg-sale/10 text-sale", dot: "bg-sale" },
    sap_ve: {
      label: "Sắp về hàng",
      cls: "bg-amber/15 text-[#B8860B]",
      dot: "bg-amber",
    },
  };
  const stock = STOCK[product.stockStatus ?? "con_hang"] ?? STOCK.con_hang;
  // Chỉ CÒN HÀNG mới cho mua; hết hàng / sắp về -> khoá nút mua.
  const available = (product.stockStatus ?? "con_hang") === "con_hang";
  // Tình trạng máy -> nhãn New / Like New (value giữ nguyên new/used).
  const COND: Record<string, { label: string; cls: string; dot: string }> = {
    new: { label: "New", cls: "bg-green-soft text-green-d", dot: "bg-green" },
    used: {
      label: "Like New",
      cls: "bg-[#EAF2FF] text-[#1D6FE0]",
      dot: "bg-[#1D6FE0]",
    },
  };
  const cond = COND[product.condition ?? "used"] ?? COND.used;

  // Tùy chọn cấu hình: nếu admin có nhập option -> đưa CẤU HÌNH GỐC (giá gốc)
  // lên làm ô ĐẦU TIÊN (chọn sẵn), rồi các option admin ở dưới. Không có option
  // admin -> danh sách rỗng (hiện 1 giá như thường).
  const capLabel =
    product.capacity?.trim() ||
    [product.ram, product.storage].filter(Boolean).join(" - ").trim();
  const configOptions =
    product.options && product.options.length > 0
      ? [{ label: capLabel || "Mặc định", price: product.price }, ...product.options]
      : [];
  const [related, variants, stores, allSeries, relatedPosts] = await Promise.all([
    getRelatedProducts(product, 12),
    getProductVariants(product),
    getStores(),
    getSeriesCategories(),
    getRelatedPostsForProduct(product, 3),
  ]);

  const url = `${SITE_URL}/${product.slug}`;
  const specGroups = buildSpecGroups(product);
  const description = buildDescription(product);
  const ownDescription = product.description ?? "";
  const ldDescription =
    richTextToText(ownDescription).slice(0, 300) || description[0].paragraphs[0];
  const brandSlug = product.brand.toLowerCase().replace(/[^a-z0-9]+/g, "-");
  const brandUrl = `${SITE_URL}/${brandSlug}`;
  const brandHref = `/${brandSlug}`;
  const seriesObj = product.series
    ? allSeries.find((s) => s.slug === product.series) ?? null
    : null;
  const priceLandingHref =
    product.price < 10_000_000
      ? { href: "/laptop-duoi-10-trieu", label: "Laptop dưới 10 triệu Đà Nẵng" }
      : product.price < 15_000_000
        ? { href: "/laptop-10-den-15-trieu", label: "Laptop 10–15 triệu Đà Nẵng" }
        : product.price < 20_000_000
          ? { href: "/laptop-15-den-20-trieu", label: "Laptop 15–20 triệu Đà Nẵng" }
          : { href: "/laptop-tren-20-trieu", label: "Laptop trên 20 triệu Đà Nẵng" };
  const quickCategoryLinks: { href: string; label: string }[] = [
    { href: brandHref, label: `Laptop ${product.brand} Đà Nẵng` },
    ...(seriesObj
      ? [{ href: `/${seriesObj.slug}`, label: seriesObj.name }]
      : []),
    {
      href: isUsed ? "/laptop-cu" : "/laptop-moi",
      label: isUsed ? "Laptop cũ Like New Đà Nẵng" : "Laptop mới chính hãng Đà Nẵng",
    },
    priceLandingHref,
    { href: "/he-thong-cua-hang", label: "Xem máy tại cửa hàng Đà Nẵng" },
  ];

  const priceValidUntil = `${new Date().getFullYear()}-12-31`;
  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Product",
        name: product.name,
        brand: { "@type": "Brand", name: product.brand },
        category: `Laptop ${product.brand}`,
        sku: product.id,
        ...(product.images?.length
          ? { image: product.images.map(toAbsoluteUrl) }
          : {}),
        description: ldDescription,
        // Chỉ khai báo đánh giá khi có đánh giá thật — rating mặc định 5 với
        // 0 lượt bị Google coi là dữ liệu không hợp lệ.
        ...(product.reviewCount > 0
          ? {
              aggregateRating: {
                "@type": "AggregateRating",
                ratingValue: product.rating,
                reviewCount: product.reviewCount,
              },
            }
          : {}),
        offers: {
          "@type": "Offer",
          price: product.price,
          priceCurrency: "VND",
          priceValidUntil,
          availability: SCHEMA_AVAILABILITY[product.stockStatus ?? "con_hang"] ??
            "https://schema.org/InStock",
          itemCondition: isUsed
            ? "https://schema.org/UsedCondition"
            : "https://schema.org/NewCondition",
          url,
          seller: {
            "@type": "Organization",
            "@id": ORG_ID,
            name: SITE.name,
            url: SITE_URL,
          },
          hasMerchantReturnPolicy: {
            "@type": "MerchantReturnPolicy",
            applicableCountry: "VN",
            returnPolicyCategory:
              "https://schema.org/MerchantReturnFiniteReturnWindow",
            merchantReturnDays: 20,
            returnMethod: "https://schema.org/ReturnInStore",
            returnFees: "https://schema.org/FreeReturn",
          },
          shippingDetails: {
            "@type": "OfferShippingDetails",
            shippingDestination: {
              "@type": "DefinedRegion",
              addressCountry: "VN",
            },
          },
        },
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Trang chủ", item: SITE_URL },
          {
            "@type": "ListItem",
            position: 2,
            name: product.brand,
            item: brandUrl,
          },
          ...(seriesObj
            ? [
                {
                  "@type": "ListItem",
                  position: 3,
                  name: seriesObj.name,
                  item: `${SITE_URL}/${seriesObj.slug}`,
                },
              ]
            : []),
          {
            "@type": "ListItem",
            position: seriesObj ? 4 : 3,
            name: product.name,
            item: url,
          },
        ],
      },
    ],
  };

  const item = {
    id: product.id,
    slug: product.slug,
    name: product.name,
    price: product.price,
    accent: product.accent,
    image: product.images?.[0],
  };

  return (
    <CompareProvider>
      <ProductOptionProvider options={configOptions} basePrice={product.price}>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: safeJsonLd(jsonLd) }}
      />
      <Header />
      <main className="py-6 max-lg:pb-24">
        <Container>
          <Breadcrumb
            items={[
              { label: "Trang chủ", href: "/" },
              { label: product.brand, href: brandHref },
              ...(seriesObj
                ? [{ label: seriesObj.name, href: `/${seriesObj.slug}` }]
                : []),
              { label: product.name },
            ]}
          />

          <div className="mt-5 grid grid-cols-1 gap-8 lg:grid-cols-2">
            <div className="flex flex-col">
              <ProductGallery
                accent={product.accent}
                slug={product.slug}
                name={product.name}
                images={product.images}
              />

              {/* Chỉ desktop (dưới ảnh); mobile ẩn cho gọn, bảng thông số đầy đủ vẫn ở phần dưới trang. */}
              <div className="max-lg:hidden">
                <KeySpecs product={product} />
              </div>

              {/* flex-1: khối cuối mỗi cột giãn ra -> 2 cột luôn kết thúc ngang nhau */}
              <div className="mt-4 flex-1 max-lg:hidden">
                <CommitmentCards condition={product.condition} />
              </div>
            </div>

            <div className="flex flex-col">
              <h1 className="text-[21px] font-bold leading-snug text-ink max-[640px]:text-[18px]">
                {product.name}
              </h1>

              <div className="mt-2 flex flex-wrap items-center gap-2 text-[13px]">
                <span className="flex gap-px text-amber">
                  {Array.from({ length: 5 }).map((_, i) => (
                    <StarIcon key={i} className="h-4 w-4" />
                  ))}
                </span>
                <span className="text-muted">
                  {isUsed
                    ? "CHIP·RAM·SSD 12 tháng · 1 đổi 1 phần cứng 03 tháng · Đổi mẫu 15–20 ngày"
                    : "Máy mới · CHIP·RAM·SSD 12 tháng · Vệ sinh & phần mềm trọn đời"}
                </span>
              </div>

              {/* Badge Tình trạng (New/Like New) + Trạng thái (còn/sắp/hết hàng) */}
              <div className="mt-3 flex flex-wrap items-center gap-2.5">
                <span className="inline-flex items-center gap-1.5 text-[12px]">
                  <span className="font-semibold uppercase tracking-wide text-muted">
                    Tình trạng
                  </span>
                  <span
                    className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 font-semibold ${cond.cls}`}
                  >
                    <span className={`h-1.5 w-1.5 rounded-full ${cond.dot}`} />
                    {cond.label}
                  </span>
                </span>
                <span className="inline-flex items-center gap-1.5 text-[12px]">
                  <span className="font-semibold uppercase tracking-wide text-muted">
                    Trạng thái
                  </span>
                  <span
                    className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 font-semibold ${stock.cls}`}
                  >
                    <span className={`h-1.5 w-1.5 rounded-full ${stock.dot}`} />
                    {stock.label}
                  </span>
                </span>
              </div>

              <div className="mt-4 overflow-hidden rounded-2xl border border-line bg-white shadow-card">
                <div
                  className={`flex items-center justify-between gap-4 p-4 ${
                    discount > 0
                      ? "bg-gradient-to-r from-[#FFF6F5] to-white"
                      : "bg-white"
                  }`}
                >
                  {available ? (
                    <ProductPrice oldPrice={product.oldPrice} discount={discount} />
                  ) : (
                    <span className="text-[24px] font-extrabold text-sale">
                      Liên hệ
                    </span>
                  )}
                </div>
              </div>

              {available && <ProductOptionPicker />}

              <ProductVariants options={variants} currentSlug={product.slug} />

              {/* Nút mua ngay dưới phần chọn cấu hình -> cột phải gọn, cân với cột ảnh */}
              <div className="mt-5">
                <ProductPurchase
                  item={item}
                  available={available}
                  unavailableLabel={stock.label}
                />
              </div>

              <PromoBox gift={product.gift} />

              {/* Mobile: cam kết hiện ngay dưới nút mua (desktop nằm dưới ảnh) */}
              <div className="mt-4 lg:hidden">
                <CommitmentCards condition={product.condition} />
              </div>

              <div className="mt-4 flex flex-col rounded-2xl border border-line bg-white p-4 max-lg:hidden lg:flex-1">
                <p className="flex items-center gap-2 text-[14px] font-bold text-ink">
                  <MapPinIcon className="h-[18px] w-[18px] shrink-0 text-green" />
                  Xem &amp; nhận máy tại cửa hàng
                </p>
                <ul className="mb-3 mt-2.5 flex flex-col gap-2.5">
                  {stores.map((s) => (
                    <li
                      key={s.address}
                      className="flex gap-2 text-[12.5px] leading-snug text-ink-2"
                    >
                      <span className="mt-1 h-1.5 w-1.5 shrink-0 rounded-full bg-green" />
                      <span>
                        <b className="text-ink">{s.name}</b>
                        <br />
                        {s.address}
                      </span>
                    </li>
                  ))}
                </ul>
                <p className="mt-auto border-t border-line pt-2.5 text-[12px] text-muted">
                  Giờ mở cửa: {SITE.hours}
                </p>
              </div>
            </div>
          </div>

          <nav className="sticky top-0 z-20 mt-10 flex gap-1 overflow-x-auto border-b border-line bg-bg/90 backdrop-blur">
            {[
              { href: "#mo-ta", label: "Mô tả sản phẩm" },
              { href: "#thong-so", label: "Thông số kỹ thuật" },
              { href: "#tuong-tu", label: "Sản phẩm tương tự" },
            ].map((t) => (
              <a
                key={t.href}
                href={t.href}
                className="whitespace-nowrap border-b-2 border-transparent px-4 py-3 text-[13.5px] font-medium text-ink-2 transition hover:border-green hover:text-green-d"
              >
                {t.label}
              </a>
            ))}
          </nav>

          <section
            id="mo-ta"
            className="mt-6 scroll-mt-20 rounded-2xl border border-line bg-white p-6 lg:p-8"
          >
            <h2 className="text-[20px] font-bold text-ink">Mô tả sản phẩm</h2>
            {ownDescription ? (
              <article
                className="rich-text mt-4"
                dangerouslySetInnerHTML={{ __html: ownDescription }}
              />
            ) : (
              <article className="mt-4 flex max-w-[780px] flex-col gap-6">
                {description.map((sec) => (
                  <div key={sec.heading}>
                    <h3 className="text-[16px] font-bold text-ink">
                      {sec.heading}
                    </h3>
                    {sec.paragraphs.map((para, i) => (
                      <p
                        key={i}
                        className="mt-2 text-[14.5px] leading-relaxed text-ink-2"
                      >
                        {para}
                      </p>
                    ))}
                  </div>
                ))}
              </article>
            )}
          </section>

          <section
            id="thong-so"
            className="mt-6 scroll-mt-20 rounded-2xl border border-line bg-white p-6 lg:p-8"
          >
            <h2 className="text-[20px] font-bold text-ink">Thông số kỹ thuật</h2>
            <div className="mt-4 grid grid-cols-1 gap-y-6">
              {specGroups.map((group) => (
                <div key={group.group}>
                  <h3 className="mb-2 flex items-center gap-2 text-[14px] font-bold text-green-d">
                    <span className="h-4 w-1 rounded bg-green" />
                    {group.group}
                  </h3>
                  <table className="w-full text-[13.5px]">
                    <tbody>
                      {group.rows.map(([k, v]) => (
                        <tr
                          key={k}
                          className="border-b border-line last:border-0"
                        >
                          <td className="w-[42%] py-2.5 pr-3 align-top text-ink-2">
                            {k}
                          </td>
                          <td className="whitespace-pre-line py-2.5 font-medium text-ink">
                            {v}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              ))}
            </div>
          </section>

          {related.length > 0 && (
            <section id="tuong-tu" className="mt-10 scroll-mt-20">
              <SectionHead title="Sản phẩm tương tự" moreHref="/san-pham" />
              <FlashSlider>
                {related.map((p) => (
                  <div
                    key={p.id}
                    className="w-[240px] shrink-0 max-[640px]:w-[170px]"
                  >
                    <ProductCard product={p} />
                  </div>
                ))}
              </FlashSlider>
            </section>
          )}

          {/* Liên kết nội bộ sang danh mục cùng hãng / dòng máy / tầm giá tại Đà Nẵng */}
          <section className="mt-8 rounded-2xl border border-line bg-white p-5">
            <h2 className="mb-3 text-[15px] font-bold text-ink">
              Khám phá thêm danh mục liên quan
            </h2>
            <div className="flex flex-wrap gap-2">
              {quickCategoryLinks.map((c) => (
                <Link
                  key={c.href}
                  href={c.href}
                  className="rounded-full border border-line bg-bg/50 px-3.5 py-1.5 text-[13px] font-medium text-ink-2 transition hover:border-green hover:bg-green-tint/50 hover:text-green-d"
                >
                  {c.label}
                </Link>
              ))}
            </div>
          </section>

          {/* Bài viết tư vấn liên quan (Internal Linking Sản phẩm -> Blog) */}
          {relatedPosts.length > 0 && (
            <section className="mt-10">
              <SectionHead
                title="Bài viết tư vấn liên quan"
                moreHref="/blog"
                moreLabel="Xem tất cả bài viết"
              />
              <div className="grid grid-cols-3 gap-5 max-[900px]:grid-cols-2 max-[520px]:grid-cols-1">
                {relatedPosts.map((post) => (
                  <BlogCard key={post.slug} post={post} />
                ))}
              </div>
            </section>
          )}

          <RecentlyViewed
            current={{
              slug: product.slug,
              name: product.name,
              price: product.price,
              image: product.images?.[0],
            }}
          />
        </Container>
      </main>
      <Footer />
      <FloatButtons />
      <MobileBuyBar
        item={item}
        price={product.price}
        oldPrice={product.oldPrice}
        available={available}
        unavailableLabel={stock.label}
      />
      <CompareBar />
      </ProductOptionProvider>
    </CompareProvider>
  );
}
