/** @type {import('next').NextConfig} */
const nextConfig = {
  images: {
    // Ảnh /uploads đã được sharp nén WebP + resize <=1600px NGAY lúc upload
    // (lib/upload-server.ts) nên nhẹ sẵn (~2-25KB), và được nginx phục vụ tĩnh
    // trực tiếp tại /uploads/... Vì vậy TẮT bộ tối ưu của next/image:
    //  - Bộ tối ưu Next (/_next/image) không phục vụ được file thêm vào public
    //    lúc chạy trên VPS -> đang 404. Tắt đi thì <Image> xuất thẳng src /uploads
    //    -> trình duyệt lấy file .webp nhẹ trực tiếp từ nginx = nhanh nhất.
    unoptimized: true,
  },
  async headers() {
    return [
      {
        // Ảnh sản phẩm/banner đã nén WebP với tên file duy nhất -> cache trình duyệt 1 năm
        source: "/uploads/:path*",
        headers: [
          {
            key: "Cache-Control",
            value: "public, max-age=31536000, immutable",
          },
        ],
      },
      {
        source: "/:path*",
        headers: [
          { key: "X-Content-Type-Options", value: "nosniff" },
          {
            key: "Referrer-Policy",
            value: "strict-origin-when-cross-origin",
          },
        ],
      },
    ];
  },
  async redirects() {
    return [
      // Rút gọn URL: bỏ tiền tố /san-pham/ và /danh-muc/ (giữ SEO qua 301).
      // Chỉ khớp khi CÓ slug phía sau -> /san-pham (trang danh sách) không bị đụng.
      { source: "/san-pham/:slug", destination: "/:slug", permanent: true },
      { source: "/danh-muc/:slug", destination: "/:slug", permanent: true },
      // Trang SP đổi đường dẫn khi sửa theo kho (giữ link cũ qua 301).
      {
        source: "/dell-xps-13-plus-9320-core-i7-1260p-ram-32gb-ssd-1tb",
        destination: "/dell-xps-13-plus-9320-core-i7-1270p-ram-32gb-ssd-512gb-134-inch-fhd-trang",
        permanent: true,
      },
      {
        source: "/dell-xps-15-9500-ram-8gb-ssd-256gb-fhd",
        destination: "/dell-xps-15-9500-core-i9-10885h-ram-16gb-ssd-512gb-gtx-1650ti-fhd",
        permanent: true,
      },
      {
        source: "/lenovo-legion-7-r9000k-ryzen-7-5800h",
        destination: "/lenovo-legion-7-r9000k-ryzen-7-5800h-ram-16gb-ssd-512gb-rtx-3060-16-inch-2k5-165hz",
        permanent: true,
      },
    ];
  },
};

export default nextConfig;
