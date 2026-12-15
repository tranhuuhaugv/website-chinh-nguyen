import Link from "next/link";
import { Container } from "./Container";
import { SITE } from "@/lib/site";
import { HOME_FAQS } from "@/lib/seo";
import { PRICE_LANDINGS } from "@/lib/price-landings";
import type { Category, Store } from "@/lib/types";

// Khối giới thiệu cuối trang chủ: H1 duy nhất của trang (hiển thị thật, không
// ẩn) + đoạn văn chứa từ khoá địa phương "Laptop Đà Nẵng" + link nội bộ sang
// danh mục, chính sách và cửa hàng + FAQ khớp Schema FAQPage.
// Chỉ nêu chính sách có thật (bảo hành 12 tháng, dùng thử 15 ngày, trả góp, thu
// cũ đổi mới) — KHÔNG bịa số liệu.
export function HomeIntro({
  categories,
  stores,
}: {
  categories: Category[];
  stores: Store[];
}) {
  const links = categories.slice(0, 12);
  return (
    <section className="py-8">
      <Container>
        <div className="rounded-2xl border border-line bg-white p-6 max-[520px]:p-4">
          <h1 className="text-[22px] font-extrabold leading-tight tracking-[-0.02em] text-ink max-[520px]:text-[19px]">
            Laptop Đà Nẵng — Laptop cũ, mới chính hãng giá tốt tại {SITE.name}
          </h1>
          <div className="mt-3 space-y-2.5 text-[14px] leading-relaxed text-ink-2">
            <p>
              <b className="font-semibold text-ink">{SITE.name}</b> là hệ thống
              cửa hàng{" "}
              <b className="font-semibold text-ink">laptop Đà Nẵng</b> uy tín,
              chuyên cung cấp{" "}
              <Link
                href="/laptop-cu"
                className="font-semibold text-green-d hover:underline"
              >
                laptop cũ Like New
              </Link>{" "}
              và{" "}
              <Link
                href="/laptop-moi"
                className="font-semibold text-green-d hover:underline"
              >
                laptop mới chính hãng
              </Link>{" "}
              từ các thương hiệu Dell, Lenovo ThinkPad, HP, Asus, Acer, MSI,
              MacBook… đáp ứng đầy đủ nhu cầu học tập sinh viên, văn phòng, thiết
              kế đồ họa và gaming.
            </p>
            <p>
              Mỗi chiếc máy bán ra đều được kỹ thuật viên kiểm tra kỹ phần cứng
              trước khi giao, đi kèm{" "}
              <Link
                href="/chinh-sach/bao-hanh"
                className="font-semibold text-green-d hover:underline"
              >
                bảo hành CHIP - RAM - SSD theo máy 12 tháng
              </Link>
              , bảo hành phần cứng lỗi 1 đổi 1 trong 03 tháng,{" "}
              <Link
                href="/chinh-sach/doi-tra"
                className="font-semibold text-green-d hover:underline"
              >
                15–20 ngày đầu sử dụng không ưng ý đổi mẫu mới KHÔNG mất phí
              </Link>
              , hỗ trợ vệ sinh máy &amp; cài đặt phần mềm trọn đời,{" "}
              <Link
                href="/chinh-sach/tra-gop"
                className="font-semibold text-green-d hover:underline"
              >
                trả góp nhanh gọn
              </Link>{" "}
              và{" "}
              <Link
                href="/thu-cu-doi-moi"
                className="font-semibold text-green-d hover:underline"
              >
                thu cũ đổi mới
              </Link>{" "}
              trợ giá hấp dẫn.
            </p>
            {stores.length > 0 && (
              <p>
                Ghé xem và test máy trực tiếp tại{" "}
                {stores.map((s, i) => (
                  <span key={s.name}>
                    {i > 0 && (i === stores.length - 1 ? " và " : ", ")}
                    <b className="font-semibold text-ink">{s.address}</b>
                  </span>
                ))}{" "}
                — hoặc gọi hotline{" "}
                <a
                  href={`tel:${SITE.hotlineTel}`}
                  className="font-semibold text-green-d"
                >
                  {SITE.hotline}
                </a>{" "}
                để được tư vấn 1-1 và giao nhanh toàn quốc.{" "}
                <Link
                  href="/he-thong-cua-hang"
                  className="font-semibold text-green-d hover:underline"
                >
                  Xem bản đồ cửa hàng
                </Link>
                .
              </p>
            )}
          </div>

          {links.length > 0 && (
            <div className="mt-4 flex flex-wrap gap-2">
              {links.map((c) => (
                <Link
                  key={c.slug}
                  href={`/${c.slug}`}
                  className="rounded-full border border-line bg-white px-3.5 py-1.5 text-[13px] font-medium text-ink-2 transition hover:border-green hover:text-green-d"
                >
                  {c.name}
                </Link>
              ))}
            </div>
          )}

          {/* Liên kết nội bộ sang các trang đích theo tầm giá tại Đà Nẵng */}
          <div className="mt-4 flex flex-wrap items-center gap-2">
            <span className="text-[12.5px] font-semibold text-muted">
              Chọn nhanh theo tầm giá:
            </span>
            {PRICE_LANDINGS.map((p) => (
              <Link
                key={p.slug}
                href={`/${p.slug}`}
                className="rounded-full border border-green/25 bg-green-tint/50 px-3.5 py-1.5 text-[13px] font-medium text-green-d transition hover:border-green hover:bg-green-tint"
              >
                {p.name}
              </Link>
            ))}
          </div>

          {/* Câu hỏi thường gặp (khớp 100% với Schema FAQPage ở trang chủ) */}
          <div className="mt-6 border-t border-line pt-5">
            <h2 className="mb-3 text-[16px] font-bold text-ink">
              Câu hỏi thường gặp khi mua laptop tại Đà Nẵng
            </h2>
            <div className="divide-y divide-line rounded-xl border border-line bg-bg/40">
              {HOME_FAQS.map((f) => (
                <details key={f.q} className="group px-4 py-3">
                  <summary className="cursor-pointer list-none text-[14px] font-semibold text-ink marker:hidden">
                    <span className="mr-2 text-green-d group-open:hidden">+</span>
                    <span className="mr-2 hidden text-green-d group-open:inline">
                      −
                    </span>
                    {f.q}
                  </summary>
                  <p className="mt-2 pl-4 text-[13.5px] leading-relaxed text-ink-2">
                    {f.a}
                  </p>
                </details>
              ))}
            </div>
          </div>
        </div>
      </Container>
    </section>
  );
}
