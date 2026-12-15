import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/seo";

// Cho index trang sản phẩm/danh mục/blog; chặn giỏ hàng, thanh toán, tài khoản,
// tìm kiếm, API và khu quản trị để tối ưu crawl budget.
export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      disallow: [
        "/gio-hang",
        "/thanh-toan",
        "/tai-khoan",
        "/dang-nhap",
        "/dang-ky",
        "/quen-mat-khau",
        // Link đặt lại có token ngay trên URL -> tuyệt đối không cho bò vào.
        "/dat-lai-mat-khau",
        "/tim-kiem",
        "/admin",
        "/admin-login",
        "/api/",
      ],
    },
    sitemap: `${SITE_URL}/sitemap.xml`,
  };
}
