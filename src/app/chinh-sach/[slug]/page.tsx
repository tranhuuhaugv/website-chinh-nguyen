import type { Metadata } from "next";
import Link from "next/link";
import { notFound, permanentRedirect } from "next/navigation";
import { StaticPage } from "@/components/StaticPage";
import { Band } from "@/components/static/Band";
import { Container } from "@/components/Container";
import { SITE } from "@/lib/site";
import {
  CheckIcon,
  ChevronRightIcon,
  ClockIcon,
  CloseIcon,
  FileTextIcon,
  InstallmentIcon,
  LockIcon,
  MapPinIcon,
  PhoneIcon,
  ShieldIcon,
  TruckIcon,
  WarrantyIcon,
} from "@/components/icons";
import { POLICIES } from "@/lib/policies";
import {
  getPolicyLinks,
  getPolicyOverride,
  getPolicySlugMap,
  resolvePolicySlug,
} from "@/lib/data";
import {
  buildBreadcrumbJsonLd,
  buildPageMetadata,
  safeJsonLd,
} from "@/lib/seo";

// Nội dung có thể được admin sửa (lưu DB) — ưu tiên bản DB, không có thì dùng
// bản mặc định trong lib/policies. ISR: tự làm mới + revalidate khi admin lưu.
export const revalidate = 3600;

interface PolicyHighlightMeta {
  Icon: typeof ShieldIcon;
  stat: string;
  statSub: string;
  highlights: { title: string; desc: string }[];
}

const POLICY_META: Record<string, PolicyHighlightMeta> = {
  "bao-hanh": {
    Icon: WarrantyIcon,
    stat: "12 tháng",
    statSub: "CHIP · RAM · SSD — Phần cứng 1 đổi 1 (03 tháng)",
    highlights: [
      { title: "CHIP · RAM · SSD 12 tháng", desc: "Bảo hành CHIP - RAM - SSD theo máy lên đến 12 tháng." },
      { title: "Phần cứng 1 đổi 1 (03 tháng)", desc: "Bảo hành phần cứng lỗi 1 đổi 1 trong 03 tháng đầu." },
      { title: "Vệ sinh & phần mềm trọn đời", desc: "Hỗ trợ vệ sinh máy và cài đặt phần mềm miễn phí trọn đời." },
    ],
  },
  "doi-tra": {
    Icon: ShieldIcon,
    stat: "15–20 ngày",
    statSub: "Không ưng ý đổi mẫu mới — KHÔNG mất phí",
    highlights: [
      { title: "15–20 ngày đổi KHÔNG mất phí", desc: "Sử dụng chưa ưng ý được đổi sang mẫu mới hoàn toàn miễn phí." },
      { title: "Phần cứng 1 đổi 1 (03 tháng)", desc: "Bảo hành phần cứng lỗi 1 đổi 1 nhanh gọn trong 03 tháng." },
      { title: "Vệ sinh & phần mềm trọn đời", desc: "Hỗ trợ vệ sinh máy và cài đặt phần mềm trọn đời tại cửa hàng." },
    ],
  },
  "giao-hang": {
    Icon: TruckIcon,
    stat: "2 giờ",
    statSub: "Nội thành Đà Nẵng · Ship toàn quốc",
    highlights: [
      { title: "Nội thành Đà Nẵng ~2h", desc: "Miễn phí vận chuyển cho hầu hết đơn hàng laptop." },
      { title: "Đồng kiểm khi nhận", desc: "Mở hộp kiểm tra ngoại hình, phụ kiện trước khi thanh toán." },
      { title: "Giao nhanh toàn quốc", desc: "1 – 3 ngày làm việc qua đối tác vận chuyển uy tín." },
    ],
  },
  "tra-gop": {
    Icon: InstallmentIcon,
    stat: "15 phút",
    statSub: "Duyệt hồ sơ nhanh gọn tại chỗ",
    highlights: [
      { title: "Duyệt hồ sơ ~15 phút", desc: "Thủ tục đơn giản, nhận máy ngay trong ngày." },
      { title: "Kỳ hạn 3 – 12 tháng", desc: "Chia nhỏ chi phí linh hoạt theo khả năng tài chính." },
      { title: "Đa dạng hình thức", desc: "Hỗ trợ thẻ tín dụng (Visa/Master/JCB) & công ty tài chính." },
    ],
  },
  "dieu-khoan": {
    Icon: FileTextIcon,
    stat: "Minh bạch",
    statSub: "Quyền lợi rõ ràng cho khách hàng",
    highlights: [
      { title: "Thông tin rõ ràng", desc: "Quy định cụ thể về tài khoản, giá bán và ưu đãi." },
      { title: "Xác nhận trước khi giao", desc: "Liên hệ xác nhận minh bạch khi có thay đổi thông tin đơn." },
      { title: "Hỗ trợ tận tâm", desc: "Tiếp nhận phản hồi và giải đáp trực tiếp qua hotline." },
    ],
  },
  "bao-mat": {
    Icon: LockIcon,
    stat: "An toàn",
    statSub: "Cam kết bảo vệ thông tin cá nhân",
    highlights: [
      { title: "Không bán dữ liệu", desc: "Tuyệt đối không chia sẻ thông tin khách hàng trái phép." },
      { title: "Chỉ dùng cho đơn hàng", desc: "Phục vụ giao nhận, bảo hành và chăm sóc khách hàng." },
      { title: "Toàn quyền kiểm soát", desc: "Khách hàng có thể yêu cầu chỉnh sửa hoặc xóa thông tin." },
    ],
  },
};

const DEFAULT_META: PolicyHighlightMeta = {
  Icon: ShieldIcon,
  stat: "12 tháng",
  statSub: "CHIP · RAM · SSD — Đổi mẫu 15–20 ngày",
  highlights: [
    { title: "CHIP · RAM · SSD 12 tháng", desc: "Bảo hành CHIP - RAM - SSD 12 tháng · phần cứng 1 đổi 1 (03 tháng)." },
    { title: "15–20 ngày đổi KHÔNG mất phí", desc: "Không ưng ý đổi sang mẫu mới hoàn toàn miễn phí." },
    { title: "Vệ sinh & phần mềm trọn đời", desc: "Hỗ trợ vệ sinh máy và cài đặt phần mềm miễn phí trọn đời." },
  ],
};

/** Bỏ số thứ tự đầu câu (VD "1. Quy định" -> "Quy định") để hiện chung với badge số 01. */
function cleanHeading(heading: string): string {
  return heading.replace(/^\d+\.\s*/, "").trim();
}

/** Nhận diện mục "KHÔNG áp dụng / KHÔNG bảo hành / không thành công" để đổi icon cảnh báo. */
function isExclusionSection(heading: string): boolean {
  return /không\s+(được|áp dụng|thành công)/i.test(heading);
}

/** Nhận diện danh sách dạng các bước "Bước 1: ...". */
function isStepList(items: string[]): boolean {
  return items.length >= 2 && items.every((item) => /^bước\s*\d+\s*:/i.test(item.trim()));
}

export function generateStaticParams() {
  return Object.keys(POLICIES).map((slug) => ({ slug }));
}

export async function generateMetadata({
  params,
}: {
  params: { slug: string };
}): Promise<Metadata> {
  const policyKey = await resolvePolicySlug(params.slug);
  const [policy, slugMap] = await Promise.all([
    getPolicyOverride(policyKey),
    getPolicySlugMap(),
  ]);
  const resolved = policy ?? POLICIES[policyKey];
  if (!resolved) return { title: "Chính sách" };
  const canonicalSlug =
    POLICIES[policyKey] && slugMap[policyKey] ? slugMap[policyKey] : params.slug;
  return buildPageMetadata({
    title: resolved.title,
    description: resolved.lead,
    path: `/chinh-sach/${canonicalSlug}`,
  });
}

export default async function PolicyPage({
  params,
}: {
  params: { slug: string };
}) {
  const policyKey = await resolvePolicySlug(params.slug);
  const policy = (await getPolicyOverride(policyKey)) ?? POLICIES[policyKey];
  if (!policy) notFound();

  // Link cũ / ghi cứng (Header, form đăng ký...) trỏ slug mặc định mà admin đã
  // đổi sang slug khác -> chuyển 301 về slug hiện hành để mọi link luôn khớp.
  const slugMap = await getPolicySlugMap();
  const currentSlug = slugMap[policyKey];
  if (POLICIES[policyKey] && currentSlug && params.slug !== currentSlug) {
    permanentRedirect(`/chinh-sach/${currentSlug}`);
  }

  const activeHref = `/chinh-sach/${params.slug}`;
  const policyNav = await getPolicyLinks();
  const activeIdx = policyNav.findIndex((item) => item.href === activeHref);
  const prevPolicy = activeIdx > 0 ? policyNav[activeIdx - 1] : null;
  const nextPolicy =
    activeIdx >= 0 && activeIdx < policyNav.length - 1
      ? policyNav[activeIdx + 1]
      : null;

  const visual = POLICY_META[policyKey] ?? DEFAULT_META;
  const HeroIcon = visual.Icon;
  const toc = policy.sections.map((s, idx) => ({
    id: `muc-${idx + 1}`,
    label: cleanHeading(s.heading),
  }));

  const jsonLd = {
    "@context": "https://schema.org",
    ...buildBreadcrumbJsonLd([
      { name: "Trang chủ", path: "/" },
      { name: "Chính sách", path: policyNav[0]?.href ?? "/chinh-sach/bao-hanh" },
      { name: policy.title, path: activeHref },
    ]),
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: safeJsonLd(jsonLd) }}
      />
      <StaticPage
        title={policy.title}
        lead={policy.lead}
        breadcrumb={[
          { label: "Trang chủ", href: "/" },
          {
            label: "Chính sách",
            href: policyNav[0]?.href ?? "/chinh-sach/bao-hanh",
          },
          { label: policy.title },
        ]}
        hero={
          <div className="flex items-center gap-4 rounded-2xl border border-line bg-white px-5 py-4 shadow-card">
            <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-green to-green-dd text-white shadow-[0_8px_20px_rgba(11,94,44,0.28)]">
              <HeroIcon className="h-6 w-6" />
            </span>
            <div>
              <p className="text-[22px] font-extrabold leading-tight text-green-d">
                {visual.stat}
              </p>
              <p className="mt-0.5 text-[12.5px] text-muted">
                {visual.statSub}
              </p>
            </div>
          </div>
        }
      >
        {/* Thanh chuyển nhanh chính sách (hiện trên mọi màn hình, gọn gàng trên mobile) */}
        <div className="border-b border-line bg-white">
          <Container>
            <nav
              aria-label="Danh sách chính sách"
              className="flex gap-2 overflow-x-auto py-3.5 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
            >
              {policyNav.map((item) => {
                const active = item.href === activeHref;
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    aria-current={active ? "page" : undefined}
                    className={`shrink-0 whitespace-nowrap rounded-full px-4 py-2 text-[13px] transition ${
                      active
                        ? "bg-gradient-to-r from-green-d to-green font-semibold text-white shadow-[0_4px_12px_rgba(11,94,44,.25)]"
                        : "border border-line bg-white font-medium text-ink-2 hover:border-green hover:bg-green-tint/50 hover:text-green-d"
                    }`}
                  >
                    {item.label}
                  </Link>
                );
              })}
            </nav>
          </Container>
        </div>

        {/* Nội dung chính sách: 3 điểm nổi bật + bố cục 2 cột đồng bộ trang Blog */}
        <Band tone="tint" className="!py-10 max-[600px]:!py-7">
          {/* 3 thẻ tóm tắt quyền lợi chính */}
          <div className="mb-8 grid grid-cols-1 gap-4 sm:grid-cols-3">
            {visual.highlights.map((h) => (
              <div
                key={h.title}
                className="flex items-start gap-3.5 rounded-2xl border border-line bg-white p-4 shadow-card"
              >
                <span className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-green-soft text-green-d">
                  <CheckIcon className="h-4 w-4" />
                </span>
                <div className="min-w-0">
                  <p className="text-[14px] font-bold text-ink">{h.title}</p>
                  <p className="mt-0.5 text-[13px] leading-snug text-ink-2">
                    {h.desc}
                  </p>
                </div>
              </div>
            ))}
          </div>

          <div className="grid grid-cols-[minmax(0,1fr)_320px] items-start gap-8 max-[1100px]:grid-cols-1">
            {/* Cột chính: Giới thiệu + từng mục chính sách dạng thẻ sạch sẽ */}
            <article className="min-w-0">
              {policy.intro.length > 0 && (
                <div className="rounded-2xl border border-green/20 bg-white p-6 shadow-card max-[600px]:p-5">
                  <div className="flex flex-col gap-3.5 border-l-[3px] border-green pl-5 text-[15px] leading-[1.8] text-ink-2">
                    {policy.intro.map((para, i) => (
                      <p key={i}>{para}</p>
                    ))}
                  </div>
                </div>
              )}

              {/* Mục lục nhanh cho mobile / tablet */}
              {toc.length >= 2 && (
                <nav
                  aria-label="Mục lục chính sách"
                  className="mt-5 hidden rounded-2xl border border-line bg-white p-5 shadow-card max-[1100px]:block"
                >
                  <p className="mb-3 text-[12px] font-bold uppercase tracking-[0.08em] text-green-d">
                    Nội dung chính sách
                  </p>
                  <ol className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                    {toc.map((item, idx) => (
                      <li key={item.id}>
                        <a
                          href={`#${item.id}`}
                          className="flex items-baseline gap-2 text-[14px] leading-snug text-ink-2 transition hover:text-green-d"
                        >
                          <span className="font-bold text-green-d">
                            {String(idx + 1).padStart(2, "0")}.
                          </span>
                          <span>{item.label}</span>
                        </a>
                      </li>
                    ))}
                  </ol>
                </nav>
              )}

              {/* Danh sách các mục nội dung */}
              <div className="mt-5 flex flex-col gap-5">
                {policy.sections.map((section, idx) => {
                  const id = `muc-${idx + 1}`;
                  const exclusion = isExclusionSection(section.heading);
                  const stepList = section.items ? isStepList(section.items) : false;

                  return (
                    <section
                      key={section.heading}
                      id={id}
                      className={`scroll-mt-24 rounded-2xl border bg-white p-6 shadow-card max-[600px]:p-5 ${
                        exclusion ? "border-sale/25" : "border-line"
                      }`}
                    >
                      <h2 className="flex items-center gap-3 text-[18px] font-bold leading-snug text-ink max-[600px]:text-[16.5px]">
                        <span
                          className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-xl text-[13px] font-extrabold ${
                            exclusion
                              ? "bg-sale/10 text-sale"
                              : "bg-gradient-to-br from-green to-green-dd text-white shadow-[0_4px_10px_rgba(11,94,44,0.22)]"
                          }`}
                        >
                          {String(idx + 1).padStart(2, "0")}
                        </span>
                        <span>{cleanHeading(section.heading)}</span>
                      </h2>

                      {section.paragraphs?.map((para, i) => (
                        <p
                          key={i}
                          className="mt-3.5 text-[14.5px] leading-[1.8] text-ink-2"
                        >
                          {para}
                        </p>
                      ))}

                      {section.items && section.items.length > 0 && (
                        stepList ? (
                          <ol className="mt-4 grid grid-cols-1 gap-3">
                            {section.items.map((item, sIdx) => {
                              const cleaned = item.replace(/^bước\s*\d+\s*:\s*/i, "").trim();
                              return (
                                <li
                                  key={item}
                                  className="flex items-start gap-3.5 rounded-xl border border-line bg-bg/50 px-4 py-3 text-[14.5px] leading-[1.7] text-ink-2"
                                >
                                  <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-green-d text-[12px] font-extrabold text-white">
                                    {sIdx + 1}
                                  </span>
                                  <span>
                                    <b className="font-semibold text-ink">
                                      Bước {sIdx + 1}:
                                    </b>{" "}
                                    {cleaned}
                                  </span>
                                </li>
                              );
                            })}
                          </ol>
                        ) : (
                          <ul className="mt-4 flex flex-col gap-3">
                            {section.items.map((item) => (
                              <li
                                key={item}
                                className="flex items-start gap-3 text-[14.5px] leading-[1.7] text-ink-2"
                              >
                                <span
                                  className={`mt-1 flex h-5 w-5 shrink-0 items-center justify-center rounded-full ${
                                    exclusion
                                      ? "bg-sale/10 text-sale"
                                      : "bg-green-soft text-green-d"
                                  }`}
                                >
                                  {exclusion ? (
                                    <CloseIcon className="h-3 w-3" />
                                  ) : (
                                    <CheckIcon className="h-3 w-3" />
                                  )}
                                </span>
                                <span>{item}</span>
                              </li>
                            ))}
                          </ul>
                        )
                      )}
                    </section>
                  );
                })}
              </div>

              {/* Điều hướng chính sách Trước / Tiếp theo */}
              {(prevPolicy || nextPolicy) && (
                <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2">
                  {prevPolicy ? (
                    <Link
                      href={prevPolicy.href}
                      className="group flex flex-col rounded-2xl border border-line bg-white p-4 shadow-card transition hover:border-green"
                    >
                      <span className="text-[11.5px] font-semibold uppercase tracking-wide text-muted">
                        ← Chính sách trước
                      </span>
                      <span className="mt-1 text-[14.5px] font-bold text-ink transition group-hover:text-green-d">
                        {prevPolicy.label}
                      </span>
                    </Link>
                  ) : (
                    <div className="hidden sm:block" />
                  )}
                  {nextPolicy && (
                    <Link
                      href={nextPolicy.href}
                      className="group flex flex-col rounded-2xl border border-line bg-white p-4 text-right shadow-card transition hover:border-green"
                    >
                      <span className="text-[11.5px] font-semibold uppercase tracking-wide text-muted">
                        Chính sách tiếp theo →
                      </span>
                      <span className="mt-1 text-[14.5px] font-bold text-ink transition group-hover:text-green-d">
                        {nextPolicy.label}
                      </span>
                    </Link>
                  )}
                </div>
              )}

              {/* Hộp hỗ trợ cho màn hình nhỏ (khi cột phải bị ẩn) */}
              <div className="mt-6 hidden overflow-hidden rounded-2xl bg-gradient-to-br from-green-d to-green-dd p-6 text-white max-[1100px]:block">
                <p className="text-[16px] font-bold">
                  Cần giải đáp thêm về chính sách?
                </p>
                <p className="mt-1 text-[13.5px] text-white/85">
                  Đội ngũ Laptop Chính Nguyễn hỗ trợ trực tiếp mỗi ngày ({SITE.hours}).
                </p>
                <div className="mt-4 flex flex-wrap gap-2.5">
                  <a
                    href={`tel:${SITE.hotlineTel}`}
                    className="inline-flex h-10 items-center gap-2 rounded-xl bg-white px-4 text-[14px] font-bold text-green-d"
                  >
                    <PhoneIcon className="h-4 w-4" />
                    CSKH: {SITE.hotline}
                  </a>
                  <a
                    href={`tel:${SITE.techTel}`}
                    className="inline-flex h-10 items-center gap-2 rounded-xl bg-white/15 px-4 text-[13.5px] font-semibold text-white ring-1 ring-white/25"
                  >
                    <PhoneIcon className="h-4 w-4" />
                    Kỹ thuật: {SITE.techPhone}
                  </a>
                  <Link
                    href="/he-thong-cua-hang"
                    className="inline-flex h-10 items-center gap-2 rounded-xl bg-white/15 px-4 text-[13.5px] font-semibold text-white ring-1 ring-white/25"
                  >
                    <MapPinIcon className="h-4 w-4" />
                    Cửa hàng Đà Nẵng
                  </Link>
                </div>
              </div>
            </article>

            {/* Cột phải sticky (desktop — đồng bộ với trang Blog chi tiết) */}
            <aside className="flex flex-col gap-5 max-[1100px]:hidden min-[1101px]:sticky min-[1101px]:top-24">
              {toc.length >= 2 && (
                <nav
                  aria-label="Mục lục chính sách"
                  className="rounded-2xl border border-line bg-white p-5 shadow-card"
                >
                  <p className="mb-3 text-[12px] font-bold uppercase tracking-[0.08em] text-green-d">
                    Nội dung chính sách
                  </p>
                  <ol className="flex flex-col gap-2">
                    {toc.map((item, idx) => (
                      <li key={item.id}>
                        <a
                          href={`#${item.id}`}
                          className="flex items-baseline gap-2 text-[13.5px] leading-snug text-ink-2 transition hover:text-green-d"
                        >
                          <span className="font-bold text-green-d">
                            {String(idx + 1).padStart(2, "0")}.
                          </span>
                          <span>{item.label}</span>
                        </a>
                      </li>
                    ))}
                  </ol>
                </nav>
              )}

              {/* Danh sách tất cả chính sách */}
              <div className="rounded-2xl border border-line bg-white p-5 shadow-card">
                <p className="mb-3 text-[12px] font-bold uppercase tracking-[0.08em] text-green-d">
                  Các chính sách khác
                </p>
                <ul className="flex flex-col gap-1.5">
                  {policyNav.map((item) => {
                    const active = item.href === activeHref;
                    return (
                      <li key={item.href}>
                        <Link
                          href={item.href}
                          aria-current={active ? "page" : undefined}
                          className={`flex items-center justify-between rounded-xl px-3 py-2 text-[13.5px] transition ${
                            active
                              ? "bg-green-tint font-semibold text-green-d"
                              : "text-ink-2 hover:bg-bg hover:text-green-d"
                          }`}
                        >
                          <span>{item.label}</span>
                          <ChevronRightIcon className="h-3.5 w-3.5 shrink-0 opacity-60" />
                        </Link>
                      </li>
                    );
                  })}
                </ul>
              </div>

              {/* Hộp hỗ trợ kỹ thuật & CSKH */}
              <div className="overflow-hidden rounded-2xl bg-gradient-to-br from-green-d to-green-dd p-5 text-white shadow-card">
                <p className="text-[15.5px] font-bold leading-snug">
                  Cần hỗ trợ nhanh?
                </p>
                <p className="mt-1.5 text-[13px] leading-relaxed text-white/80">
                  Gọi trực tiếp hoặc ghé cửa hàng Laptop Chính Nguyễn tại Đà Nẵng
                  để được kiểm tra và giải đáp tận tình.
                </p>
                <div className="mt-4 flex flex-col gap-2">
                  <a
                    href={`tel:${SITE.hotlineTel}`}
                    className="flex h-11 items-center justify-center gap-2 rounded-xl bg-white text-[14.5px] font-bold text-green-d transition hover:bg-green-soft"
                  >
                    <PhoneIcon className="h-4 w-4" />
                    CSKH: {SITE.hotline}
                  </a>
                  <a
                    href={`tel:${SITE.techTel}`}
                    className="flex h-10 items-center justify-center gap-2 rounded-xl bg-white/[0.14] text-[13.5px] font-semibold text-white ring-1 ring-white/25 transition hover:bg-white/20"
                  >
                    <PhoneIcon className="h-4 w-4" />
                    Kỹ thuật: {SITE.techPhone}
                  </a>
                  <a
                    href={SITE.zalo}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex h-10 items-center justify-center gap-2 rounded-xl bg-white/[0.14] text-[13.5px] font-semibold text-white ring-1 ring-white/25 transition hover:bg-white/20"
                  >
                    Chat Zalo hỗ trợ
                  </a>
                </div>
                <div className="mt-4 flex items-center justify-between border-t border-white/15 pt-3 text-[12px] text-white/80">
                  <span className="flex items-center gap-1.5">
                    <ClockIcon className="h-3.5 w-3.5" />
                    {SITE.hours}
                  </span>
                  <Link
                    href="/he-thong-cua-hang"
                    className="font-semibold text-white underline-offset-2 hover:underline"
                  >
                    Xem cửa hàng →
                  </Link>
                </div>
              </div>
            </aside>
          </div>
        </Band>
      </StaticPage>
    </>
  );
}
