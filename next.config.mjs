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
      // Danh mục đổi slug / sửa trùng tiền tố (giữ SEO qua 301).
      {
        source: "/laptop-do-hoa",
        destination: "/laptop-do-hoa-ky-thuat",
        permanent: true,
      },
      {
        source: "/macbook-macbook-air",
        destination: "/macbook-air",
        permanent: true,
      },
      {
        source: "/macbook-macbook-pro",
        destination: "/macbook-pro",
        permanent: true,
      },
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
      {
        source: "/msi-bravo-15-ryzen-5-4600h-ram-16gb-ssd-512gb-rx-5500m",
        destination: "/msi-bravo-15-ryzen-5-5600h-ram-16gb-ssd-256gb-rx-5500m-fhd-120hz",
        permanent: true,
      },
      {
        source: "/hp-victus-15-core-i5-13420h-8gb-512gb-rtx-3050-4gb-156-fhd-144hz",
        destination: "/hp-victus-15-core-i5-13420h-8gb-512gb-rtx-3050-6gb-156-fhd-144hz",
        permanent: true,
      },
      {
        source: "/dell-xps-13-9380-core-i7-8665u-16gb-ram-512gb-ssd-fhd",
        destination: "/dell-xps-13-9380-core-i7-8665u-16gb-ram-256gb-ssd-fhd",
        permanent: true,
      },
      {
        source: "/dell-vostro-5625-ryzen-5-5625u-ram-16gb-ssd-512gb-14-inch-fhd",
        destination: "/dell-vostro-5625-ryzen-5-5625u-ram-16gb-ssd-512gb-16-inch-fhd",
        permanent: true,
      },
      {
        source: "/dell-vostro-5410-core-i7-11390h",
        destination: "/dell-vostro-5401-core-i7-1065g7-ram-8gb-ssd-256gb-mx330-14-inch-fhd",
        permanent: true,
      },
      {
        source: "/lenovo-thinkpad-p14s-gen-2-core-i7-1165g7-ram-16gb-ssd-512gb-quadro-t500-14-inch-fhd",
        destination: "/lenovo-thinkpad-t14s-gen-2-core-i7-1185g7-ram-16gb-ssd-256gb-14-inch-4k",
        permanent: true,
      },
      {
        source: "/lenovo-thinkpad-t14s-gen-2-core-i7-1165g7-ram-16gb-ssd-512gb-14-inch-4k",
        destination: "/lenovo-thinkpad-t14s-gen-2-core-i7-1185g7-ram-16gb-ssd-256gb-14-inch-4k",
        permanent: true,
      },
      {
        source: "/lenovo-thinkpad-t14s-gen-2-core-i7-1165g7-ram-16gb-ssd-1tb-14-inch-4k",
        destination: "/lenovo-thinkpad-t14s-gen-2-core-i7-1185g7-ram-16gb-ssd-256gb-14-inch-4k",
        permanent: true,
      },
      {
        source: "/asus-tuf-fx507z-core-i7-12650h",
        destination: "/asus-tuf-dash-f15-fx517zc-core-i7-12650h-ram-16gb-ssd-512gb-rtx-3050",
        permanent: true,
      },
      {
        source: "/dell-xps-15-7590-core-i7-9750h",
        destination: "/dell-xps-15-7590-core-i9-9980hk-ram-16gb-ssd-512gb-gtx-1650-4k-touch",
        permanent: true,
      },
      {
        source: "/dell-inspiron-3530-core-i5-1335u-16gb-512gb-ssd-156-fhd",
        destination: "/dell-inspiron-3530-core-i7-1355u-16gb-512gb-ssd-156-fhd",
        permanent: true,
      },
      {
        source: "/lenovo-thinkpad-t14-gen-3-core-i7-1260p-ram-16gb-512gb-14-fhd",
        destination: "/lenovo-thinkpad-t14-gen-3-core-i5-1245u-ram-16gb-256gb-14-fhd",
        permanent: true,
      },
      {
        source: "/lenovo-thinkpad-t14-gen-3-core-i7-1265u-ram-16gb-512gb-14-fhd",
        destination: "/lenovo-thinkpad-t14-gen-3-core-i5-1245u-ram-16gb-256gb-14-fhd",
        permanent: true,
      },
      {
        source: "/dell-precision-7550-i7-1050h-ram-16gb-ss-512gb-rtx-3000-156inch-fhd",
        destination: "/dell-precision-7550-core-i7-10850h-ram-16gb-ssd-512gb-rtx-a4000-156-inch-fhd",
        permanent: true,
      },
      {
        source: "/lenovo-thinkpad-p15-gen-1-core-i7-10850h-ram-16gb-ssd-512gb-quadro-t2000",
        destination: "/lenovo-thinkpad-p15-gen-1-core-i7-10850h-ram-16gb-ssd-256gb-quadro-t2000",
        permanent: true,
      },
      {
        source: "/dell-precision-5560-core-i7-11850h-ram-16gb-ssd-512gb-nvidia-quadro-a2000-156-inch-fhd",
        destination: "/dell-precision-5560-core-i7-11850h-ram-16gb-ssd-512gb-t1200-156-inch-4k-touch",
        permanent: true,
      },
      {
        source: "/dell-xps-9370-core-i7-8650u",
        destination: "/dell-xps-13-9370-core-i7-8550u-ram-16gb-ssd-256gb-133-inch-4k-touch",
        permanent: true,
      },
      {
        source: "/dell-xps-13-9310-core-i7-1185g7-ram-16gb-ssd-512gb-134-4k-uhd-oled-touch",
        destination: "/dell-xps-13-9310-core-i7-1185g7-ram-16gb-ssd-256gb-134-4k-uhd-touch-trang",
        permanent: true,
      },
      {
        source: "/lenovo-thinkpad-x1-yoga-gen-7-core-i5-1250p",
        destination: "/lenovo-thinkpad-x1-yoga-gen-7-core-i5-1245u-ram-16gb-ssd-256gb-fhd-touch",
        permanent: true,
      },
      {
        source: "/lenovo-thinkpad-t14s-gen-3-core-i7-1260p-ram-16gb-ssd-512gb-14-inch-fhd",
        destination: "/lenovo-thinkpad-t14s-gen-3-core-i7-1265u-ram-16gb-ssd-256gb-14-inch-fhd",
        permanent: true,
      },
    ];
  },
};

export default nextConfig;
