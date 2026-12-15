import type { Metadata } from "next";
import Link from "next/link";
import { AdminMobileNav, AdminSidebar } from "@/components/admin/AdminSidebar";
import { AdminTopbarTitle } from "@/components/admin/AdminTopbarTitle";
import { PlusIcon } from "@/components/icons";
import { getPendingOrderCount } from "@/lib/data";

// Khu quản trị: layout riêng (không dùng header/footer khách hàng).
// Chặn index toàn bộ /admin.
export const metadata: Metadata = {
  title: { default: "Quản trị", template: "%s · Quản trị" },
  robots: { index: false, follow: false },
};
export const dynamic = "force-dynamic";

/** "Thứ Bảy, 04/10/2026" theo giờ Việt Nam. */
function todayLabel(): string {
  return new Intl.DateTimeFormat("vi-VN", {
    weekday: "long",
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    timeZone: "Asia/Ho_Chi_Minh",
  }).format(new Date());
}

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const pendingOrders = await getPendingOrderCount();

  return (
    <div className="flex min-h-screen bg-[#F4F7F5]">
      <AdminSidebar pendingOrders={pendingOrders} />
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between gap-3 border-b border-line/80 bg-white/85 px-4 backdrop-blur-md sm:px-6">
          <div className="flex min-w-0 items-center gap-3">
            <AdminMobileNav pendingOrders={pendingOrders} />
            <AdminTopbarTitle dateLabel={todayLabel()} />
          </div>
          <div className="flex shrink-0 items-center gap-2 text-[13px]">
            <Link
              href="/admin/san-pham/them"
              className="hidden h-9 items-center gap-1.5 rounded-xl bg-gradient-to-r from-green-d to-green px-3.5 font-semibold text-white shadow-[0_4px_12px_rgba(11,94,44,0.22)] transition hover:brightness-105 sm:inline-flex"
            >
              <PlusIcon className="h-4 w-4" />
              Thêm SP
            </Link>
            <Link
              href="/"
              target="_blank"
              className="hidden h-9 items-center rounded-xl border border-line bg-white px-3 font-medium text-ink-2 transition hover:border-green hover:text-green-d md:inline-flex"
            >
              Xem web ↗
            </Link>
            <form action="/api/admin/logout" method="post">
              <button
                type="submit"
                className="flex h-9 items-center rounded-xl border border-line bg-white px-3 font-medium text-ink-2 transition hover:border-sale hover:bg-sale/5 hover:text-sale"
              >
                Đăng xuất
              </button>
            </form>
          </div>
        </header>
        <main className="mx-auto w-full max-w-[1360px] flex-1 p-4 sm:p-6">
          {children}
        </main>
      </div>
    </div>
  );
}
