import type { Metadata } from "next";
import { StaticPage } from "@/components/StaticPage";
import { Band, SectionIntro } from "@/components/static/Band";
import { PageArticle } from "@/components/static/PageArticle";
import { ContactForm } from "@/components/ContactForm";
import { SITE } from "@/lib/site";
import { getPolicyOverride, getStores } from "@/lib/data";
import { INFO_PAGES } from "@/lib/policies";
import { ClockIcon, MailIcon, MapPinIcon, PhoneIcon } from "@/components/icons";
import { directionsUrl } from "@/lib/store-map";
import {
  ORG_ID,
  SITE_URL,
  buildBreadcrumbJsonLd,
  buildPageMetadata,
  safeJsonLd,
} from "@/lib/seo";

// Tiêu đề / mô tả / đoạn văn đầu trang sửa được ở admin (Trang nội dung -> Liên
// hệ). Các kênh liên hệ + cửa hàng tự đồng bộ từ cài đặt & danh sách cửa hàng.
export const revalidate = 3600;

export async function generateMetadata(): Promise<Metadata> {
  const p = (await getPolicyOverride("lien-he")) ?? INFO_PAGES["lien-he"];
  return buildPageMetadata({
    title: p.title,
    description: p.lead,
    path: "/lien-he",
  });
}

const INFO = [
  { icon: PhoneIcon, label: "Hotline bán hàng", value: SITE.hotline },
  { icon: PhoneIcon, label: "Kỹ thuật - Bảo hành", value: SITE.techPhone },
  { icon: MailIcon, label: "Email", value: SITE.email },
  { icon: ClockIcon, label: "Giờ làm việc", value: SITE.hours },
];

const DEPARTMENTS = [
  { name: "Tư vấn bán hàng", contact: SITE.hotline, email: SITE.email },
  { name: "Bảo hành - Kỹ thuật", contact: SITE.techPhone, email: SITE.email },
  { name: "Khiếu nại - Góp ý", contact: SITE.hotline, email: SITE.email },
  { name: "Hợp tác - Đại lý", contact: SITE.hotline, email: SITE.email },
];

const SOCIALS = [
  { label: "Facebook", href: SITE.facebook, color: "bg-[#1877F2]" },
  { label: "Zalo", href: SITE.zalo, color: "bg-[#0068FF]" },
  { label: "Messenger", href: SITE.messenger, color: "bg-[#0084FF]" },
];

export default async function ContactPage() {
  const [stores, override] = await Promise.all([
    getStores(),
    getPolicyOverride("lien-he"),
  ]);
  const page = override ?? INFO_PAGES["lien-he"];
  const hasArticle = page.intro.length > 0 || page.sections.length > 0;
  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "ContactPage",
        name: page.title,
        description: page.lead,
        url: `${SITE_URL}/lien-he`,
        mainEntity: { "@id": ORG_ID },
      },
      buildBreadcrumbJsonLd([
        { name: "Trang chủ", path: "/" },
        { name: "Liên hệ", path: "/lien-he" },
      ]),
    ],
  };
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: safeJsonLd(jsonLd) }}
      />
      <StaticPage
      title={page.title}
      lead={page.lead}
      breadcrumb={[{ label: "Trang chủ", href: "/" }, { label: "Liên hệ" }]}
      hero={
        <a
          href={`tel:${SITE.hotlineTel}`}
          className="flex items-center gap-4 rounded-2xl border border-line bg-white p-5 shadow-card"
        >
          <span className="flex h-12 w-12 items-center justify-center rounded-full bg-gradient-to-br from-green to-green-dd text-white">
            <PhoneIcon className="h-6 w-6" />
          </span>
          <span>
            <span className="block text-[12px] text-muted">Hotline CSKH</span>
            <span className="block text-[20px] font-extrabold text-ink">
              {SITE.hotline}
            </span>
          </span>
        </a>
      }
    >
      {hasArticle && (
        <Band tone="white">
          <PageArticle intro={page.intro} sections={page.sections} />
        </Band>
      )}

      {/* Kênh liên hệ + form */}
      <Band tone="white">
        <div className="grid gap-10 lg:grid-cols-[1fr_1.05fr]">
          <div>
            <SectionIntro
              eyebrow="Thông tin liên hệ"
              title="Nhiều cách để kết nối"
              desc="Chọn kênh thuận tiện nhất — chúng tôi phản hồi nhanh trong giờ làm việc."
            />
            <ul className="mt-8 grid grid-cols-1 gap-x-6 gap-y-6 sm:grid-cols-2">
              {INFO.map(({ icon: Icon, label, value }) => (
                <li key={label} className="flex items-start gap-3.5">
                  <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-green to-green-dd text-white shadow-[0_6px_14px_rgba(11,94,44,0.24)]">
                    <Icon className="h-5 w-5" />
                  </span>
                  <div>
                    <p className="text-[12.5px] text-muted">{label}</p>
                    <p className="text-[15px] font-bold text-ink">{value}</p>
                  </div>
                </li>
              ))}
            </ul>
          </div>
          <ContactForm />
        </div>
      </Band>

      {/* Cửa hàng */}
      <Band tone="tint">
        <SectionIntro
          center
          eyebrow="Ghé thăm"
          title="Hệ thống cửa hàng"
        />
        <div className="mt-10 grid grid-cols-1 gap-6 sm:grid-cols-2">
          {stores.map((s) => (
            <div key={s.address} className="flex items-start gap-4">
              <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-green to-green-dd text-white shadow-[0_6px_14px_rgba(11,94,44,0.24)]">
                <MapPinIcon className="h-6 w-6" />
              </span>
              <div>
                <p className="text-[15.5px] font-bold text-ink">{s.name}</p>
                <p className="mt-1 text-[14px] leading-relaxed text-ink-2">
                  {s.address}
                </p>
                <p className="mt-1.5 text-[13.5px] text-green-d">
                  {SITE.hours}
                </p>
                <a
                  href={directionsUrl(s)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-2 inline-block text-[13px] font-semibold text-green-d hover:underline"
                >
                  Chỉ đường ↗
                </a>
              </div>
            </div>
          ))}
        </div>
      </Band>

      {/* Bộ phận */}
      <Band tone="white">
        <SectionIntro
          center
          eyebrow="Đúng người, đúng việc"
          title="Liên hệ theo bộ phận"
        />
        <div className="mt-10 grid grid-cols-1 gap-x-8 gap-y-7 sm:grid-cols-2 lg:grid-cols-4">
          {DEPARTMENTS.map((d) => (
            <div key={d.name} className="border-t-2 border-green pt-4">
              <b className="text-[15px] text-ink">{d.name}</b>
              <p className="mt-2 flex items-center gap-2 text-[13.5px] text-ink-2">
                <PhoneIcon className="h-3.5 w-3.5 text-green" />
                {d.contact}
              </p>
              <p className="mt-1 flex items-center gap-2 text-[13.5px] text-ink-2">
                <MailIcon className="h-3.5 w-3.5 text-green" />
                {d.email}
              </p>
            </div>
          ))}
        </div>
      </Band>

      {/* Mạng xã hội */}
      <Band tone="tint">
        <div className="flex flex-col items-center gap-5 text-center">
          <SectionIntro center eyebrow="Theo dõi chúng tôi" title="Kết nối mạng xã hội" />
          <div className="flex flex-wrap justify-center gap-3">
            {SOCIALS.map((s) => (
              <a
                key={s.label}
                href={s.href}
                target="_blank"
                rel="noopener noreferrer"
                className={`flex h-11 items-center rounded-full px-6 text-[13.5px] font-semibold text-white shadow-sm transition hover:-translate-y-0.5 ${s.color}`}
              >
                {s.label}
              </a>
            ))}
          </div>
        </div>
      </Band>
      </StaticPage>
    </>
  );
}
