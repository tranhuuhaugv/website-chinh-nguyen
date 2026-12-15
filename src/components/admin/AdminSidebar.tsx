"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  BoxIcon,
  CartIcon,
  CloseIcon,
  CpuIcon,
  FileTextIcon,
  GridIcon,
  ImageIcon,
  LayoutIcon,
  MapPinIcon,
  MenuIcon,
  SettingsIcon,
  TagIcon,
  TrendUpIcon,
  UserIcon,
  UsersIcon,
} from "@/components/icons";

// Menu admin chia 4 nhóm gọn gàng + badge số đơn chờ xử lý ngay cạnh "Đơn hàng".
// Dùng chung cho sidebar desktop + ngăn kéo (drawer) trên mobile.

type NavItem = {
  href: string;
  label: string;
  icon: typeof LayoutIcon;
  exact?: boolean;
  matchPrefixes?: string[];
  badgeKey?: "pendingOrders";
};

const GROUPS: { title?: string; items: NavItem[] }[] = [
  {
    items: [
      { href: "/admin", label: "Tổng quan", icon: LayoutIcon, exact: true },
    ],
  },
  {
    title: "Bán hàng",
    items: [
      {
        href: "/admin/don-hang",
        label: "Đơn hàng",
        icon: CartIcon,
        badgeKey: "pendingOrders",
      },
      { href: "/admin/san-pham", label: "Sản phẩm", icon: BoxIcon },
      { href: "/admin/danh-muc", label: "Danh mục", icon: GridIcon },
      { href: "/admin/thuong-hieu", label: "Thương hiệu", icon: TagIcon },
      { href: "/admin/build-pc", label: "Build PC", icon: CpuIcon },
      { href: "/admin/khach-hang", label: "Khách hàng", icon: UsersIcon },
    ],
  },
  {
    title: "Nội dung & SEO",
    items: [
      { href: "/admin/seo", label: "Kiểm tra SEO", icon: TrendUpIcon },
      { href: "/admin/blog", label: "Blog", icon: FileTextIcon },
      { href: "/admin/trang-tinh", label: "Trang nội dung", icon: LayoutIcon },
      { href: "/admin/banner", label: "Banner", icon: ImageIcon },
      {
        href: "/admin/thu-vien-anh",
        label: "Thư viện ảnh",
        icon: ImageIcon,
        matchPrefixes: ["/admin/thu-vien-anh", "/admin/anh-khach-hang", "/admin/anh-cua-hang"],
      },
    ],
  },
  {
    title: "Hệ thống",
    items: [
      { href: "/admin/cua-hang", label: "Cửa hàng", icon: MapPinIcon },
      { href: "/admin/quan-tri-vien", label: "Quản trị viên", icon: UserIcon },
      { href: "/admin/cai-dat", label: "Cài đặt", icon: SettingsIcon },
    ],
  },
];

function Brand() {
  return (
    <Link
      href="/admin"
      className="flex h-16 shrink-0 items-center gap-3 bg-gradient-to-r from-[#073B1C] via-green-d to-green px-5 text-white transition hover:brightness-105"
    >
      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-white/15 text-[15px] font-black tracking-tight ring-1 ring-white/25">
        CN
      </span>
      <div className="min-w-0 leading-tight">
        <p className="truncate text-[15px] font-extrabold tracking-[-0.01em]">
          Chính Nguyễn
        </p>
        <p className="text-[11px] font-medium text-white/75">
          Quản trị cửa hàng
        </p>
      </div>
    </Link>
  );
}

function NavList({
  pendingOrders = 0,
  onNavigate,
}: {
  pendingOrders?: number;
  onNavigate?: () => void;
}) {
  const pathname = usePathname();
  return (
    <nav className="flex flex-1 flex-col gap-5 px-3 py-4">
      {GROUPS.map((g, gi) => (
        <div key={gi} className="flex flex-col gap-1">
          {g.title && (
            <p className="px-3 pb-1 text-[10.5px] font-bold uppercase tracking-[0.1em] text-muted/85">
              {g.title}
            </p>
          )}
          {g.items.map(({ href, label, icon: Icon, exact, matchPrefixes, badgeKey }) => {
            const active = exact
              ? pathname === href
              : matchPrefixes
                ? matchPrefixes.some((p) => pathname.startsWith(p))
                : pathname.startsWith(href);
            const badge = badgeKey === "pendingOrders" ? pendingOrders : 0;

            return (
              <Link
                key={href}
                href={href}
                onClick={onNavigate}
                className={`group flex items-center gap-3 rounded-xl px-2.5 py-2 text-[13.5px] font-medium transition ${
                  active
                    ? "bg-gradient-to-r from-green-d to-green text-white shadow-[0_6px_18px_rgba(11,94,44,0.28)]"
                    : "text-ink-2 hover:bg-green-tint/55 hover:text-green-d"
                }`}
              >
                <span
                  className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg transition ${
                    active
                      ? "bg-white/20 text-white"
                      : "bg-bg text-ink-2 group-hover:bg-white group-hover:text-green-d group-hover:shadow-sm"
                  }`}
                >
                  <Icon className="h-[17px] w-[17px]" />
                </span>
                <span className="min-w-0 flex-1 truncate">{label}</span>
                {badge > 0 && (
                  <span
                    className={`rounded-full px-2 py-0.5 text-[11px] font-bold leading-none ${
                      active
                        ? "bg-white text-green-d"
                        : "bg-sale text-white shadow-sm"
                    }`}
                  >
                    {badge > 99 ? "99+" : badge}
                  </span>
                )}
              </Link>
            );
          })}
        </div>
      ))}

      {/* Chân sidebar: lối tắt xem web thật */}
      <div className="mt-auto pt-3">
        <Link
          href="/"
          target="_blank"
          className="flex items-center justify-between rounded-xl border border-green/20 bg-green-tint/60 px-3.5 py-2.5 text-[12.5px] font-semibold text-green-d transition hover:border-green hover:bg-green-tint"
        >
          <span className="flex items-center gap-2">
            <span className="h-2 w-2 rounded-full bg-green animate-pulse" />
            Xem website thật
          </span>
          <span aria-hidden>↗</span>
        </Link>
      </div>
    </nav>
  );
}

/** Sidebar cố định bên trái (desktop) — cuộn riêng, không trôi theo nội dung. */
export function AdminSidebar({ pendingOrders = 0 }: { pendingOrders?: number }) {
  return (
    <aside className="sticky top-0 hidden h-screen w-[256px] shrink-0 flex-col overflow-y-auto border-r border-line/90 bg-white shadow-[2px_0_16px_rgba(16,24,20,0.03)] lg:flex">
      <Brand />
      <NavList pendingOrders={pendingOrders} />
    </aside>
  );
}

/** Nút ☰ + ngăn kéo menu cho mobile. */
export function AdminMobileNav({ pendingOrders = 0 }: { pendingOrders?: number }) {
  const [open, setOpen] = useState(false);
  const pathname = usePathname();

  useEffect(() => setOpen(false), [pathname]);

  return (
    <div className="lg:hidden">
      <button
        type="button"
        aria-label="Mở menu"
        onClick={() => setOpen(true)}
        className="relative flex h-10 w-10 items-center justify-center rounded-xl border border-line bg-white text-ink-2 transition hover:border-green hover:text-green-d"
      >
        <MenuIcon className="h-5 w-5" />
        {pendingOrders > 0 && (
          <span className="absolute -right-1 -top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-sale px-1 text-[10px] font-bold text-white">
            {pendingOrders > 9 ? "9+" : pendingOrders}
          </span>
        )}
      </button>

      {open && (
        <div className="fixed inset-0 z-[100] flex">
          <div
            className="absolute inset-0 bg-black/45 backdrop-blur-[2px]"
            onClick={() => setOpen(false)}
          />
          <aside className="relative flex h-full w-[280px] max-w-[85vw] flex-col overflow-y-auto bg-white shadow-2xl">
            <div className="relative">
              <Brand />
              <button
                type="button"
                aria-label="Đóng menu"
                onClick={() => setOpen(false)}
                className="absolute right-3 top-3 flex h-10 w-10 items-center justify-center rounded-xl text-white/90 transition hover:bg-white/15"
              >
                <CloseIcon className="h-5 w-5" />
              </button>
            </div>
            <NavList
              pendingOrders={pendingOrders}
              onNavigate={() => setOpen(false)}
            />
          </aside>
        </div>
      )}
    </div>
  );
}
