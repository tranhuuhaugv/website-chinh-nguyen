"use client";

import { usePathname } from "next/navigation";

const TITLES: { prefix: string; title: string; exact?: boolean }[] = [
  { prefix: "/admin", title: "Tổng quan cửa hàng", exact: true },
  { prefix: "/admin/don-hang", title: "Quản lý đơn hàng" },
  { prefix: "/admin/san-pham/noi-bat", title: "Sắp xếp sản phẩm nổi bật" },
  { prefix: "/admin/san-pham/them", title: "Thêm sản phẩm mới" },
  { prefix: "/admin/san-pham", title: "Quản lý sản phẩm" },
  { prefix: "/admin/danh-muc", title: "Quản lý danh mục" },
  { prefix: "/admin/thuong-hieu", title: "Thương hiệu" },
  { prefix: "/admin/build-pc", title: "Linh kiện Build PC" },
  { prefix: "/admin/khach-hang", title: "Khách hàng" },
  { prefix: "/admin/seo", title: "Kiểm tra sức khỏe SEO" },
  { prefix: "/admin/blog", title: "Quản lý bài viết Blog" },
  { prefix: "/admin/trang-tinh", title: "Trang nội dung & Chính sách" },
  { prefix: "/admin/banner", title: "Banner trang chủ" },
  { prefix: "/admin/thu-vien-anh", title: "Thư viện hình ảnh" },
  { prefix: "/admin/anh-khach-hang", title: "Thư viện ảnh — Khách hàng" },
  { prefix: "/admin/anh-cua-hang", title: "Thư viện ảnh — Cửa hàng" },
  { prefix: "/admin/cua-hang", title: "Hệ thống cửa hàng" },
  { prefix: "/admin/quan-tri-vien", title: "Quản trị viên" },
  { prefix: "/admin/cai-dat", title: "Cài đặt hệ thống" },
];

export function AdminTopbarTitle({ dateLabel }: { dateLabel: string }) {
  const pathname = usePathname();
  const matched =
    TITLES.find((t) =>
      t.exact ? pathname === t.prefix : pathname.startsWith(t.prefix),
    )?.title ?? "Trang quản trị";

  return (
    <div className="min-w-0 leading-tight">
      <p className="truncate text-[15.5px] font-bold tracking-[-0.01em] text-ink">
        {matched}
      </p>
      <p className="truncate text-[12px] capitalize text-muted max-[420px]:hidden">
        {dateLabel}
      </p>
    </div>
  );
}
