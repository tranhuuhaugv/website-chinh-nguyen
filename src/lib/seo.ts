import type { Metadata } from "next";
import { SITE } from "./site";
import type { Store } from "./types";

export const SITE_URL = (
  process.env.NEXT_PUBLIC_SITE_URL ?? "https://laptopchinhnguyen.com.vn"
).replace(/\/+$/, "");

export const ORG_ID = `${SITE_URL}/#organization`;

/** Serialize JSON-LD an toàn (tránh đóng nhầm thẻ </script> khi dữ liệu có "<"). */
export function safeJsonLd(data: unknown): string {
  return JSON.stringify(data).replace(/</g, "\\u003c");
}

/** Tạo object BreadcrumbList schema chuẩn Google từ danh sách item. */
export function buildBreadcrumbJsonLd(
  items: { name: string; path?: string }[],
) {
  return {
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, idx) => ({
      "@type": "ListItem",
      position: idx + 1,
      name: item.name,
      ...(item.path !== undefined
        ? { item: item.path === "/" ? SITE_URL : `${SITE_URL}${item.path}` }
        : {}),
    })),
  };
}

/** Trích tọa độ Geo (lat, lng) nếu admin đã gắn link Google Map / iframe embed. */
function extractGeoFromStore(
  store: Store,
): { latitude: number; longitude: number } | null {
  // Embed iframe Google Maps thường chứa !2d<lng>!3d<lat>
  if (store.mapEmbed) {
    const m = /!2d(-?\d+\.\d+)!3d(-?\d+\.\d+)/.exec(store.mapEmbed);
    if (m) {
      const longitude = Number(m[1]);
      const latitude = Number(m[2]);
      if (Number.isFinite(latitude) && Number.isFinite(longitude)) {
        return { latitude, longitude };
      }
    }
  }
  // Link Google Maps dạng /@<lat>,<lng>,17z
  if (store.mapUrl) {
    const m = /@(-?\d+\.\d+),(-?\d+\.\d+)/.exec(store.mapUrl);
    if (m) {
      const latitude = Number(m[1]);
      const longitude = Number(m[2]);
      if (Number.isFinite(latitude) && Number.isFinite(longitude)) {
        return { latitude, longitude };
      }
    }
  }
  return null;
}

function postalCodeForCity(city: string): string | undefined {
  const lower = city.toLowerCase();
  if (lower.includes("đà nẵng") || lower.includes("da nang")) return "550000";
  if (lower.includes("hội an") || lower.includes("hoi an")) return "560000";
  return undefined;
}

/** Chuyển đường dẫn ảnh tương đối (/uploads/...) sang URL tuyệt đối cho Schema/OG. */
export function toAbsoluteUrl(pathOrUrl: string): string {
  if (/^https?:\/\//i.test(pathOrUrl)) return pathOrUrl;
  return `${SITE_URL}${pathOrUrl.startsWith("/") ? "" : "/"}${pathOrUrl}`;
}

/** Danh sách node schema ComputerStore dùng chung cho trang chủ & Hệ thống cửa hàng. */
export function buildComputerStoreSchemas(
  stores: Store[],
  storePhoto?: string,
) {
  const sameAs = [SITE.facebook, SITE.zalo];
  const image = storePhoto ? toAbsoluteUrl(storePhoto) : `${SITE_URL}/logo_V1.png`;
  return stores.map((s, i) => {
    const geo = extractGeoFromStore(s);
    const postalCode = postalCodeForCity(s.city);
    return {
      "@type": "ComputerStore",
      "@id": `${SITE_URL}/he-thong-cua-hang#store-${i + 1}`,
      name: s.name,
      url: `${SITE_URL}/he-thong-cua-hang`,
      image,
      telephone: `+84${SITE.hotlineTel.slice(1)}`,
      priceRange: "₫₫",
      parentOrganization: { "@id": ORG_ID },
      address: {
        "@type": "PostalAddress",
        streetAddress: s.address,
        addressLocality: s.city,
        addressRegion: s.city,
        ...(postalCode ? { postalCode } : {}),
        addressCountry: "VN",
      },
      ...(geo
        ? {
            geo: {
              "@type": "GeoCoordinates",
              latitude: geo.latitude,
              longitude: geo.longitude,
            },
          }
        : {}),
      openingHoursSpecification: {
        "@type": "OpeningHoursSpecification",
        dayOfWeek: [
          "Monday",
          "Tuesday",
          "Wednesday",
          "Thursday",
          "Friday",
          "Saturday",
          "Sunday",
        ],
        opens: "08:00",
        closes: "21:00",
      },
      ...(s.mapUrl ? { hasMap: s.mapUrl } : {}),
      sameAs,
    };
  });
}

/** Chuyển ngày dạng dd/mm/yyyy (blog) -> ISO YYYY-MM-DD cho Schema Article. */
export function parseVnDateToIso(dateStr: string): string | undefined {
  const m = /^(\d{1,2})\/(\d{1,2})\/(\d{4})$/.exec((dateStr ?? "").trim());
  if (!m) return undefined;
  const day = m[1].padStart(2, "0");
  const month = m[2].padStart(2, "0");
  const year = m[3];
  return `${year}-${month}-${day}`;
}

/** Tạo Metadata chuẩn (canonical + OpenGraph + Twitter) cho các trang nội dung. */
export function buildPageMetadata({
  title,
  description,
  path,
  type = "website",
  images,
}: {
  title: string;
  description: string;
  path: string;
  type?: "website" | "article";
  images?: string[];
}): Metadata {
  const url = path === "/" ? SITE_URL : `${SITE_URL}${path}`;
  const ogImages = images?.length ? images.map(toAbsoluteUrl) : undefined;
  return {
    title,
    description,
    alternates: { canonical: url },
    openGraph: {
      title,
      description,
      url,
      type,
      locale: "vi_VN",
      siteName: SITE.name,
      ...(ogImages ? { images: ogImages } : {}),
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      ...(ogImages ? { images: ogImages } : {}),
    },
  };
}

/**
 * Câu hỏi thường gặp ở trang chủ — khớp 100% với chính sách thật của
 * Laptop Chính Nguyễn (bảo hành CHIP-RAM-SSD 12 tháng, phần cứng 1 đổi 1 03 tháng,
 * 15–20 ngày đầu đổi mẫu không mất phí, vệ sinh & cài phần mềm trọn đời).
 * Dùng chung để render UI trong HomeIntro và xuất Schema FAQPage.
 */
export const HOME_FAQS: { q: string; a: string }[] = [
  {
    q: "Mua laptop tại Đà Nẵng ở đâu uy tín, được xem và test máy trực tiếp?",
    a: "Bạn có thể ghé trực tiếp hệ thống Laptop Chính Nguyễn tại Đà Nẵng (175/8 Đỗ Quang, 605 Trần Cao Vân, 306/14 Nguyễn Hoàng) hoặc cơ sở Hội An để trải nghiệm, kiểm tra ngoại hình và test cấu hình trước khi quyết định.",
  },
  {
    q: "Chế độ bảo hành và đổi máy tại Laptop Chính Nguyễn như thế nào?",
    a: "Bảo hành CHIP - RAM - SSD theo máy 12 tháng, bảo hành phần cứng lỗi 1 đổi 1 trong 03 tháng; đặc biệt 15–20 ngày đầu sử dụng không ưng ý được đổi mẫu mới KHÔNG mất phí, kèm hỗ trợ vệ sinh máy và cài đặt phần mềm trọn đời.",
  },
  {
    q: "Laptop Chính Nguyễn có hỗ trợ mua laptop trả góp tại Đà Nẵng không?",
    a: "Có. Cửa hàng hỗ trợ trả góp linh hoạt với thủ tục nhanh gọn, giúp sinh viên và người đi làm dễ dàng sở hữu laptop học tập, văn phòng, đồ họa hoặc gaming phù hợp ngân sách.",
  },
  {
    q: "Cửa hàng có nhận thu cũ đổi mới laptop và giao hàng toàn quốc không?",
    a: "Có. Chính Nguyễn hỗ trợ thu cũ đổi mới với mức định giá minh bạch, trừ thẳng vào giá máy mới; đồng thời nhận tư vấn online và giao hàng nhanh toàn quốc, khách được kiểm tra máy khi nhận.",
  },
];
