import type { ComponentType, SVGProps } from "react";
import Link from "next/link";
import { TrafficChart } from "@/components/admin/TrafficChart";
import { MonthPicker } from "@/components/admin/MonthPicker";
import { PendingOrders } from "@/components/admin/PendingOrders";
import {
  BoxIcon,
  CartIcon,
  FileTextIcon,
  TrendUpIcon,
  UsersIcon,
} from "@/components/icons";
import {
  getDailyViews,
  getDashboardCounts,
  getDashboardOrders,
  getTrafficStats,
} from "@/lib/data";

export const metadata = { title: "Tổng quan" };
export const dynamic = "force-dynamic";

type Icon = ComponentType<SVGProps<SVGSVGElement>>;

// Thẻ KPI bấm vào được — nâng nhẹ khi rê chuột, có màu icon dịu sang trọng.
function StatCard({
  href,
  label,
  value,
  sub,
  icon: Icon,
  tone,
}: {
  href: string;
  label: string;
  value: string;
  sub?: string;
  icon: Icon;
  tone: string;
}) {
  return (
    <Link
      href={href}
      className="group flex items-center gap-3.5 rounded-2xl border border-line/90 bg-white p-4 shadow-card transition duration-200 hover:-translate-y-0.5 hover:border-green/45 hover:shadow-md"
    >
      <span
        className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-xl transition group-hover:scale-105 ${tone}`}
      >
        <Icon className="h-5 w-5" />
      </span>
      <div className="min-w-0 flex-1">
        <p className="truncate text-[12px] font-medium text-muted">{label}</p>
        <p className="mt-0.5 truncate text-[21px] font-extrabold leading-tight text-ink">
          {value}
        </p>
        {sub && (
          <p className="mt-0.5 truncate text-[11.5px] font-medium text-green-d">
            {sub}
          </p>
        )}
      </div>
      <span className="text-[14px] text-muted/50 transition group-hover:translate-x-0.5 group-hover:text-green-d">
        →
      </span>
    </Link>
  );
}

function SectionTitle({ children }: { children: React.ReactNode }) {
  return (
    <h2 className="mb-3 text-[12px] font-bold uppercase tracking-[0.1em] text-muted">
      {children}
    </h2>
  );
}

const QUICK = [
  { href: "/admin/san-pham/them", label: "Thêm sản phẩm", icon: BoxIcon },
  { href: "/admin/san-pham/noi-bat", label: "Sắp xếp nổi bật", icon: TrendUpIcon },
  { href: "/admin/seo", label: "Kiểm tra SEO", icon: TrendUpIcon },
  { href: "/admin/blog/them", label: "Viết bài blog", icon: FileTextIcon },
  { href: "/admin/don-hang", label: "Xem đơn hàng", icon: CartIcon },
];

/** "12 phút trước", "3 giờ trước", "2 ngày trước". */
function timeAgo(d: Date): string {
  const m = Math.max(0, Math.floor((Date.now() - d.getTime()) / 60000));
  if (m < 1) return "Vừa xong";
  if (m < 60) return `${m} phút trước`;
  if (m < 1440) return `${Math.floor(m / 60)} giờ trước`;
  return `${Math.floor(m / 1440)} ngày trước`;
}

function greeting(): string {
  const h = Number(
    new Intl.DateTimeFormat("en-GB", {
      hour: "numeric",
      hour12: false,
      timeZone: "Asia/Ho_Chi_Minh",
    }).format(new Date()),
  );
  if (h < 11) return "Chào buổi sáng";
  if (h < 14) return "Chào buổi trưa";
  if (h < 18) return "Chào buổi chiều";
  return "Chào buổi tối";
}

export default async function AdminDashboard({
  searchParams,
}: {
  searchParams: { thang?: string };
}) {
  const curYm = new Date(Date.now() + 7 * 3600 * 1000)
    .toISOString()
    .slice(0, 7);
  const ym = /^\d{4}-\d{2}$/.test(searchParams.thang ?? "")
    ? searchParams.thang!
    : curYm;
  const [yy, mm] = ym.split("-");

  const [counts, traffic, daily, orders] = await Promise.all([
    getDashboardCounts(),
    getTrafficStats(),
    getDailyViews(ym),
    getDashboardOrders(8),
  ]);
  const monthTotal = daily.reduce((a, b) => a + b, 0);

  const business = [
    {
      href: "/admin/don-hang",
      label: "Tổng đơn hàng",
      value: counts.orders.toLocaleString("vi-VN"),
      sub:
        orders.pending > 0
          ? `${orders.pending} đơn đang chờ`
          : "Đã xử lý sạch sẽ",
      icon: CartIcon,
      tone: "bg-[#F1E8FB] text-[#7C3AED]",
    },
    {
      href: "/admin/san-pham",
      label: "Tổng sản phẩm",
      value: counts.products.toLocaleString("vi-VN"),
      sub: "Quản lý kho & giá",
      icon: BoxIcon,
      tone: "bg-green-tint text-green-d",
    },
    {
      href: "/admin/khach-hang",
      label: "Khách hàng",
      value: counts.users.toLocaleString("vi-VN"),
      sub: "Tài khoản đã đăng ký",
      icon: UsersIcon,
      tone: "bg-[#E4F0FB] text-[#1D6FE0]",
    },
    {
      href: "/admin/blog",
      label: "Bài viết Blog",
      value: counts.posts.toLocaleString("vi-VN"),
      sub: "Tư vấn & tin công nghệ",
      icon: FileTextIcon,
      tone: "bg-[#FDE8EF] text-[#DB2777]",
    },
  ];

  const visits = [
    { label: "Đang truy cập", value: traffic.online, live: true },
    { label: "Hôm nay", value: traffic.today },
    { label: "Tháng này", value: traffic.month },
    { label: "Năm nay", value: traffic.year },
    { label: "Tổng cộng", value: traffic.total },
  ];

  return (
    <div className="flex flex-col gap-6">
      {/* Banner lời chào hiện đại + lối tắt việc hay làm */}
      <section className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-[#06381A] via-green-d to-[#198744] p-6 text-white shadow-[0_14px_34px_rgba(11,94,44,0.24)] max-[520px]:p-5">
        <div
          aria-hidden
          className="pointer-events-none absolute -right-12 -top-20 h-64 w-64 rounded-full bg-[#7EE0A0]/20 blur-3xl"
        />
        <div
          aria-hidden
          className="pointer-events-none absolute -bottom-20 right-36 h-48 w-48 rounded-full bg-white/10 blur-2xl"
        />
        <div className="relative flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="inline-flex items-center gap-2 rounded-full bg-white/15 px-3 py-1 text-[12px] font-semibold text-white/95 ring-1 ring-white/20">
              <span className="h-2 w-2 rounded-full bg-[#7EE0A0]" />
              {greeting()} — Laptop Chính Nguyễn
            </p>
            <h1 className="mt-3 text-[25px] font-extrabold leading-tight tracking-[-0.02em] max-[520px]:text-[20px]">
              {orders.pending > 0
                ? `Có ${orders.pending} đơn đang chờ bạn xử lý hôm nay`
                : "Kho hàng & đơn đều gọn gàng — sẵn sàng bứt phá doanh số!"}
            </h1>
          </div>
          <div className="hidden items-center gap-2 rounded-2xl bg-white/10 px-4 py-2.5 text-right ring-1 ring-white/15 md:flex">
            <UsersIcon className="h-5 w-5 text-[#7EE0A0]" />
            <div>
              <p className="text-[11px] text-white/75">Đang xem web</p>
              <p className="text-[18px] font-extrabold leading-none">
                {traffic.online.toLocaleString("vi-VN")}
              </p>
            </div>
          </div>
        </div>
        <div className="relative mt-5 flex flex-wrap gap-2">
          {QUICK.map(({ href, label, icon: Icon }) => (
            <Link
              key={href}
              href={href}
              className="flex items-center gap-2 rounded-xl bg-white/15 px-3.5 py-2 text-[13px] font-semibold text-white ring-1 ring-white/20 backdrop-blur-sm transition hover:-translate-y-0.5 hover:bg-white hover:text-green-d hover:shadow-md"
            >
              <Icon className="h-4 w-4" />
              {label}
            </Link>
          ))}
        </div>
      </section>

      <section>
        <SectionTitle>Kinh doanh</SectionTitle>
        <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 xl:grid-cols-4">
          {business.map((c) => (
            <StatCard key={c.label} {...c} />
          ))}
        </div>
      </section>

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-[1.6fr_1fr]">
        <section className="min-w-0">
          <SectionTitle>Lượt truy cập</SectionTitle>
          <div className="mb-3.5 grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-5">
            {visits.map((c) => (
              <div
                key={c.label}
                className="rounded-2xl border border-line/90 bg-white p-3.5 shadow-card"
              >
                <p className="flex items-center gap-1.5 truncate text-[12px] font-medium text-muted">
                  {c.live && (
                    <span className="h-2 w-2 shrink-0 rounded-full bg-green animate-pulse" />
                  )}
                  {c.label}
                </p>
                <p className="mt-1.5 text-[20px] font-extrabold leading-none tabular-nums text-ink">
                  {c.value.toLocaleString("vi-VN")}
                </p>
              </div>
            ))}
          </div>
          <TrafficChart
            values={daily}
            labels={daily.map((_, i) => String(i + 1))}
            title="Thống kê truy cập theo ngày"
            subtitle={`Tháng ${mm}/${yy}: ${monthTotal.toLocaleString("vi-VN")} lượt`}
            control={<MonthPicker value={ym} />}
          />
        </section>

        <section className="min-w-0">
          <div className="mb-3 flex items-center justify-between">
            <h2 className="text-[12px] font-bold uppercase tracking-[0.1em] text-muted">
              Đơn cần xử lý ({orders.pending})
            </h2>
            <Link
              href="/admin/don-hang"
              className="text-[12.5px] font-semibold text-green-d hover:underline"
            >
              Xem tất cả →
            </Link>
          </div>
          <div className="overflow-hidden rounded-2xl border border-line/90 bg-white shadow-card">
            <PendingOrders
              initial={orders.recent.map((o) => ({
                id: o.id,
                type: o.type,
                name: o.name,
                total: o.total,
                model: o.model,
                status: o.status,
                ago: timeAgo(o.createdAt),
              }))}
            />
          </div>
        </section>
      </div>
    </div>
  );
}
