import Image from "next/image";
import Link from "next/link";
import type { Product } from "@/lib/types";
import { Container } from "./Container";
import { CountdownTimer } from "./CountdownTimer";
import { FlashSlider } from "./FlashSlider";
import { ProductImage } from "./ProductImage";
import {
  BoltIcon,
  CpuIcon,
  GpuIcon,
  MonitorIcon,
  RamIcon,
  StorageIcon,
} from "./icons";
import { formatPrice, shortCpu, shortSize } from "@/lib/format";

// Khối "Flash Sale" kiểu FPT Shop: đầu khối nền xanh (đồng bộ banner) + tiêu đề
// lớn + đồng hồ; bên dưới là khung trắng chứa thẻ máy (ảnh + thông số bên phải,
// "Còn X/Y suất", ô giá đỏ kèm tag % vàng).

// Số suất còn / tổng (minh hoạ — dữ liệu thật cần cột kho riêng).
const STOCK = [
  { remaining: 13, total: 20 },
  { remaining: 18, total: 20 },
  { remaining: 10, total: 10 },
  { remaining: 8, total: 10 },
  { remaining: 3, total: 3 },
  { remaining: 3, total: 3 },
];

function FlashCard({
  product,
  stock,
}: {
  product: Product;
  stock: { remaining: number; total: number };
}) {
  const cover = product.images?.[0];
  const discount = product.oldPrice
    ? Math.round((1 - product.price / product.oldPrice) * 100)
    : 0;

  const specs = [
    { Icon: CpuIcon, value: shortCpu(product.cpu) },
    { Icon: RamIcon, value: product.ram && `RAM ${shortSize(product.ram)}` },
    { Icon: StorageIcon, value: product.storage && `SSD ${shortSize(product.storage)}` },
    { Icon: GpuIcon, value: product.gpu },
    { Icon: MonitorIcon, value: product.screen },
  ]
    .filter((s): s is { Icon: typeof CpuIcon; value: string } =>
      Boolean(s.value && s.value.trim()),
    )
    .slice(0, 3);

  const sold = stock.total - stock.remaining;
  const pct = Math.max(8, Math.round((stock.remaining / stock.total) * 100));

  return (
    <Link
      href={`/${product.slug}`}
      className="group flex min-w-0 shrink-0 snap-start flex-col overflow-hidden rounded-2xl border border-[#E3EAF6] bg-white p-3 shadow-[0_2px_8px_rgba(15,40,100,0.05)] transition hover:-translate-y-0.5 hover:border-[#BFD3F5] hover:shadow-[0_10px_24px_rgba(11,59,184,0.12)] basis-[calc((100%-12px)/2)] sm:basis-[calc((100%-24px)/3)] md:basis-[calc((100%-36px)/4)] lg:basis-[calc((100%-48px)/5)]"
    >
      {/* Ảnh vuông + tag giảm % góc trái */}
      <div className="relative aspect-[4/3] w-full overflow-hidden rounded-xl bg-white">
        {cover ? (
          <Image
            src={cover}
            alt={product.name}
            fill
            sizes="(max-width: 640px) 45vw, (max-width: 768px) 30vw, (max-width: 1024px) 22vw, 220px"
            className="object-contain p-1.5 transition duration-300 group-hover:scale-105"
          />
        ) : (
          <ProductImage accent={product.accent} uid={product.slug} />
        )}
        {discount > 0 && (
          <span className="absolute left-1.5 top-1.5 rounded-md bg-gradient-to-r from-[#D7261E] to-[#EF3B2D] px-1.5 py-0.5 text-[12px] font-extrabold text-white shadow">
            -{discount}%
          </span>
        )}
      </div>

      <p className="mt-2.5 line-clamp-2 h-[36px] text-[13px] font-semibold leading-snug text-ink group-hover:text-[#0B3BB8]">
        {product.name}
      </p>

      {/* Thông số rút gọn dạng chip */}
      <ul className="mt-2 flex flex-col gap-1 rounded-lg bg-[#F5F8FD] px-2 py-1.5">
        {[0, 1, 2].map((i) => {
          const s = specs[i];
          return (
            <li
              key={i}
              className="flex h-[18px] min-w-0 items-center gap-1.5 text-[11.5px] leading-none text-ink-2"
            >
              {s && (
                <>
                  <s.Icon className="h-3.5 w-3.5 shrink-0 text-[#6B86B8]" />
                  <span className="truncate">{s.value}</span>
                </>
              )}
            </li>
          );
        })}
      </ul>

      {/* Giá */}
      <div className="mt-auto pt-2">
        <p className="text-[17px] font-extrabold leading-tight text-[#D7261E] max-[460px]:text-[15px]">
          {formatPrice(product.price)}
        </p>
        <s className="block min-h-[16px] text-[12px] text-muted">
          {product.oldPrice ? formatPrice(product.oldPrice) : ""}
        </s>
      </div>

      {/* Thanh suất còn lại */}
      <div className="relative mt-2 h-[18px] overflow-hidden rounded-full bg-[#FFE7D6]">
        <div
          className="h-full rounded-full bg-gradient-to-r from-[#FF8A00] to-[#EF3B2D]"
          style={{ width: `${pct}%` }}
        />
        <span className="absolute inset-0 flex items-center justify-center gap-1 text-[11px] font-bold text-white drop-shadow-[0_1px_1px_rgba(0,0,0,0.35)]">
          <BoltIcon className="h-3 w-3 text-[#FFE259]" />
          {sold > 0 ? `Còn ${stock.remaining}/${stock.total} suất` : "Vừa mở bán"}
        </span>
      </div>
    </Link>
  );
}

/** "YYYY-MM-DDTHH:mm" -> { gio: "HH:mm", ngay: "dd/MM" }. */
function tachGioNgay(s: string): { gio: string; ngay: string } {
  const [d, t = ""] = s.split("T");
  const [, mo = "", day = ""] = d.split("-");
  return { gio: t.slice(0, 5), ngay: `${day}/${mo}` };
}

/** Nhãn khung giờ Flash Sale theo lịch admin đặt (đồng bộ với đồng hồ). */
function khungGioLabel(start?: string, end?: string): string {
  if (start && end) {
    const a = tachGioNgay(start);
    const b = tachGioNgay(end);
    return a.ngay === b.ngay
      ? `${a.gio} – ${b.gio} · ${a.ngay}`
      : `${a.gio} ${a.ngay} – ${b.gio} ${b.ngay}`;
  }
  if (end) {
    const b = tachGioNgay(end);
    return `Đến ${b.gio} · ${b.ngay}`;
  }
  if (start) {
    const a = tachGioNgay(start);
    return `Từ ${a.gio} · ${a.ngay}`;
  }
  return "Trong hôm nay";
}

export function FlashSale({
  flashProducts,
  startsAt,
  endsAt,
}: {
  flashProducts: Product[];
  /** Giờ bắt đầu Flash Sale (giờ VN "YYYY-MM-DDTHH:mm"). Trống -> không giới hạn. */
  startsAt?: string;
  /** Giờ kết thúc Flash Sale (giờ VN "YYYY-MM-DDTHH:mm"). Trống -> hết ngày. */
  endsAt?: string;
}) {
  return (
    <section className="py-[18px]">
      <Container>
        <div className="xmas-flash-sale overflow-hidden rounded-2xl bg-gradient-to-br from-[#071D6B] via-[#0B3BB8] to-[#1677F0] shadow-[0_10px_28px_rgba(7,29,107,0.25)]">
          {/* Đầu khối: tiêu đề lớn + nhãn "Deal sốc" + đồng hồ */}
          <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-3 px-5 pb-4 pt-4 max-[640px]:px-3">
            <div className="flex flex-col items-start">
              <div className="flex items-center gap-1">
                <BoltIcon className="sale-bolt h-8 w-8 -rotate-6 text-[#FFCF33] max-[640px]:h-6 max-[640px]:w-6" />
                <h2 className="sale-shimmer inline-block py-0.5 pr-2 text-[34px] font-black italic leading-[1.2] tracking-tight drop-shadow-[0_2px_0_rgba(3,15,70,0.6)] max-[640px]:text-[24px]">
                  FLASH SALE
                </h2>
              </div>
              <span className="-mt-0.5 ml-8 rounded-full bg-white px-3 py-0.5 text-[12.5px] font-extrabold text-[#0B3BB8] shadow-md max-[640px]:ml-6 max-[640px]:text-[11px]">
                Deal sốc mỗi ngày · {khungGioLabel(startsAt, endsAt)}
              </span>
            </div>
            <CountdownTimer endsAt={endsAt} />
          </div>

          {/* Khung trắng chứa thẻ máy */}
          <div className="mx-3 mb-3 rounded-xl bg-gradient-to-b from-[#F3F7FE] to-[#E8F0FD] p-3 max-[640px]:mx-2 max-[640px]:mb-2 max-[640px]:p-2">
            <FlashSlider>
              {flashProducts.map((product, i) => (
                <FlashCard
                  key={product.id}
                  product={product}
                  stock={STOCK[i % STOCK.length]}
                />
              ))}
            </FlashSlider>
          </div>
        </div>
      </Container>
    </section>
  );
}
