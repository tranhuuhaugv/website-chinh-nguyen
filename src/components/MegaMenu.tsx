import Link from "next/link";
import { ChevronDownIcon, GridIcon } from "./icons";
import { getNavCategories } from "@/lib/data";
import { PRICE_LANDINGS } from "@/lib/price-landings";

// Mega-menu "Danh mục" ở header (chỉ desktop, mở khi rê chuột — CSS thuần).
// Nội dung LẤY ĐỘNG từ danh mục thật trong admin (đồng bộ thứ tự sort) + khoảng giá
// SEO. Mobile dùng thanh điều hướng đáy.

function Col({
  title,
  items,
}: {
  title: string;
  items: { slug: string; name: string }[];
}) {
  if (items.length === 0) return null;
  return (
    <div>
      <p className="mb-2 border-b border-line/70 pb-1.5 text-[11px] font-bold uppercase tracking-wide text-muted">
        {title}
      </p>
      <ul className="flex flex-col gap-0.5">
        {items.map((it) => (
          <li key={it.slug}>
            <Link
              href={`/${it.slug}`}
              className="block rounded-lg px-2 py-1.5 text-[13.5px] font-medium text-ink-2 transition hover:bg-green-tint hover:text-green-d"
            >
              {it.name}
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}

export async function MegaMenu() {
  const { brands, needs, others } = await getNavCategories();
  const priceItems = PRICE_LANDINGS.map((p) => ({
    slug: p.slug,
    name: p.shortLabel,
  }));

  return (
    <div className="group relative hidden shrink-0 lg:block">
      <button
        type="button"
        className="flex h-10 items-center gap-1.5 rounded-lg bg-green-soft px-3.5 text-[13.5px] font-semibold text-green-d transition group-hover:bg-green group-hover:text-white"
      >
        <GridIcon className="h-[18px] w-[18px]" />
        Danh mục
        <ChevronDownIcon className="h-4 w-4 transition group-hover:rotate-180" />
      </button>
      <div className="invisible absolute left-0 top-full z-50 w-[700px] translate-y-1 pt-2 opacity-0 transition group-hover:visible group-hover:translate-y-0 group-hover:opacity-100">
        <div className="overflow-hidden rounded-2xl border border-line bg-white shadow-pop">
          <div className="grid grid-cols-4 gap-5 p-5">
            <Col title="Loại máy & khác" items={others} />
            <Col title="Theo nhu cầu" items={needs} />
            <Col title="Thương hiệu" items={brands} />
            <Col title="Theo tầm giá" items={priceItems} />
          </div>
          <div className="flex items-center justify-between border-t border-line bg-[#FAFBF9] px-5 py-2.5 text-[13px]">
            <Link
              href="/thu-cu-doi-moi"
              className="font-medium text-ink-2 transition hover:text-green-d"
            >
              Thu cũ đổi mới
            </Link>
            <Link
              href="/san-pham"
              className="font-semibold text-green-d transition hover:underline"
            >
              Xem tất cả sản phẩm →
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
