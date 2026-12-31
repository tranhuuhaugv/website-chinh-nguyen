import { PrismaClient, Prisma } from "@prisma/client";

// Sửa sản phẩm trên web theo đợt đối chiếu kho (Google Sheet) ↔ website.
// - Mỗi đợt (BATCHES) chỉ chạy ĐÚNG 1 LẦN: xong ghi khoá Setting `stock-fix:<id>`,
//   nên deploy lần sau không đè lại chỗ admin đã sửa tay sau đó.
// - Trước khi sửa, sao lưu bản cũ của các SP vào Setting `stock-fix-backup:<id>`.
// - Mỗi sản phẩm sửa ĐỒNG BỘ: tên, thông số, bài viết (description), meta, tùy chọn,
//   giá, tình trạng. Đổi cấu hình bằng danh sách thay chữ `replace` áp lên mọi
//   trường chữ + bài viết.
// - Giá = giá kho trừ 10.000đ (VD kho 14tr5 -> 14.490.000).
// Chạy tay: `npm run db:stock-fixes` (deploy.yml tự chạy trước khi build).

const prisma = new PrismaClient();

type Fix = {
  slug: string;
  /** Đổi đường dẫn; nhớ thêm redirect 301 từ slug cũ trong next.config.mjs. */
  newSlug?: string;
  name?: string;
  price?: number;
  stockStatus?: "con_hang" | "het_hang" | "sap_ve";
  /** null = xoá tùy chọn cấu hình (khi chỉ còn 1 bản trong kho). */
  options?: null | { label: string; price: number }[];
  fields?: Partial<Record<"cpu" | "ram" | "storage" | "gpu" | "screen" | "resolution" | "refresh" | "capacity" | "color", string>>;
  replace?: [RegExp, string][];
  /** Thay chính xác URL trong thuộc tính href="..." của bài viết (sửa link 404). */
  replaceHref?: [string, string][];
};

const OUT = (slug: string): Fix => ({ slug, stockStatus: "het_hang" });

const BATCHES: { id: string; fixes: Fix[] }[] = [
  {
    id: "2026-12-10",
    fixes: [
      // ---- Kho đã bán hết -> Hết hàng
      ...[
        "acer-nitro-5-tiger-2022-core-i5-12500h-16gb-512gb-rtx-3050-4gb-156-fhd-144hz",
        "lenovo-v14-g4-iru-core-i5-1335u-ram-16gb-ssd-512gb-14-inch-fhd",
        "dell-inspiron-5330-core-i7-1360p-ram-16gb-ssd-512gb-133-qhd",
        "lenovo-thinkpad-x1-yoga-gen-7-core-i5-1250p",
        "asus-tuf-gaming-fx517ze-core-i7-12650h-ram-16gb-ssd-512gb-rtx-3050ti-156-fhd-144hz",
        "hp-victus-16-ryzen-5-6600h-ram-8gb-ssd-512gb-rtx-3050-4gb-16-fhd-144hz",
        "acer-nitro-5-an515-57-core-i5-11400h-16gb-512gb-rtx-3050-156-fhd-ips-144hz",
        "acer-nitro-5-tiger-an515-58-i7-12700h-ram-16gb-ssd-512gb-rtx-3050-fhd-144hz",
        "msi-katana-15-b13vfk-core-i7-13620h-16gb-1tb-rtx-4060",
        "msi-pulse-gl76-11uek-core-i7-11800h",
        "lenovo-legion-5-r7000-ryzen-7-8745h-ram-16gb-ssd-512gb",
        "lenovo-legion-5-r7000p-ryzen-7-5800h",
        "dell-inspiron-5310-core-i5-11320h-ram-16gb-ssd-512gb-13-inch-25k",
        "dell-inspiron-16-7620-2-in-1-core-i7-1260p-ram-16gb-ssd-512gb-mx550-16-inch-oled-cam-ung",
        "dell-inspiron-7435-2-in-1-ryzen-7-7530u",
        "dell-inspiron-7445-2-in-1-ryzen-5-8640hs",
        "dell-latitude-3540-core-i5-1335u-ram-16gb-ssd-256gb-156-inch-fhd",
        "latitude-7440-core-i7-1365u-ram-32gb-ssd-1t-gb-14in-fhd-ips",
        "dell-precision-5570-core-i9-12900h-ram-16gb-ssd-512gb-nvidia-rtx-a2000-8gb-156-inch-uhd-4k-touch",
        "dell-precision-7770-core-i7-12850hx-ram-32gb-ssd-1tb-rtx-a1000-fhd",
        "dell-xps-15-9500-ram-8gb-ssd-256gb-fhd",
        "dell-xps-15-9520-core-i7-12700h",
        "dell-xps-17-9710-core-i7-11800h-ram-24gb-ssd-1tb-rtx-3050-17-inch-fhd",
        "dell-xps-13-9310-core-i7-1185g7-ram-16gb-ssd-512gb-134-4k-uhd-oled-touch",
        "dell-xps-13-9360-core-i5-8250u-ram-8gb-ssd-256gb-133-inch-fhd",
        "dell-xps-9300-core-i7-1065g7",
        "dell-xps-13-plus-9320-core-i7-1260p-ram-32gb-ssd-1tb",
        "lenovo-thinkpad-x1-carbon-gen-10-core-i7-1265u",
        "thinkpad-x1-yoga-gen-6-core-i7-1185g7",
        "lenovo-thinkpad-x1-yoga-gen-5-core-i7-10610u",
        "lenovo-thinkpad-p15-gen-2-core-i5-1165g7-ram-16gb-ssd-512gb-t500-156-inch-fhd",
      ].map(OUT),

      // ---- Có hàng / đổi cấu hình / đổi giá
      {
        slug: "dell-xps-15-7590-core-i7-9750h",
        name: "Dell XPS 15 7590 Core i9-9980HK RAM 16GB SSD 512GB GTX 1650 15.6 inch 4K Touch",
        price: 14_490_000,
        stockStatus: "con_hang",
        options: null,
        fields: { cpu: "Intel Core i9-9980HK", resolution: "4K UHD (3840x2160) cảm ứng" },
        replace: [
          [/(Core\s+)?i7\s*-?\s*9[78]50H/gi, "Core i9-9980HK"],
          [/Full\s*HD|FHD/g, "4K cảm ứng"],
        ],
      },
      {
        slug: "dell-xps-9510-core-i7-11800h-ram-16gb-ssd-512b-rtx-3050-156-fhd",
        name: "Dell XPS 9510 Core i7 - 11800H Ram 16GB SSD 512GB RTX 3050Ti 15.6'' FHD+",
        price: 20_490_000,
        stockStatus: "con_hang",
        options: null,
        fields: { gpu: "NVIDIA GeForce RTX 3050Ti 4GB" },
        replace: [
          [/512B\b/g, "512GB"],
          [/RTX\s*3050(?!\s*Ti)/gi, "RTX 3050Ti"],
        ],
      },
      {
        slug: "dell-xps-13-plus-9320-core-i7-1260p-ram-16gb-ssd-256gb-134-inch-fhd-touch",
        name: "Dell XPS 13 Plus 9320 Core i7-1260P RAM 16GB SSD 512GB 13.4 inch FHD+ Touch",
        price: 22_790_000,
        stockStatus: "con_hang",
        options: null,
        fields: { storage: "512GB SSD NVMe" },
        replace: [[/256\s*GB/gi, "512GB"]],
      },
      {
        slug: "lenovo-loq-15iax9-core-i5-12450h-12gb-512gb-rtx-3050-6gb",
        price: 18_490_000,
        stockStatus: "con_hang",
      },
      {
        slug: "hp-victus-16-core-i5-11400h-ram-16gb-ssd-512gb-rtx-3050-16inch-fhd-144hz",
        name: "HP Victus 16 Core i5-11400H RAM 16GB SSD 512GB GTX 1650 16inch FHD 144Hz",
        price: 12_790_000,
        stockStatus: "con_hang",
        options: null,
        fields: { gpu: "NVIDIA GeForce GTX 1650 4GB" },
        replace: [[/(NVIDIA\s+)?(GeForce\s+)?RTX\s*3050\s*Ti/gi, "GTX 1650"]],
      },
      {
        slug: "lenovo-thinkpad-t14-gen-3-core-i7-1260p-ram-16gb-512gb-14-fhd",
        name: "Lenovo Thinkpad T14 Gen 3 Core i7-1265U RAM 16GB 512GB 14'' FHD",
        price: 16_490_000,
        stockStatus: "con_hang",
        options: null,
        fields: { cpu: "Intel Core i7-1265U" },
        replace: [[/i7\s*-?\s*1260P/gi, "i7-1265U"]],
      },
      {
        slug: "dell-inspiron-3530-core-i5-1335u-16gb-512gb-ssd-156-fhd",
        name: "Dell Inspiron 3530 Core i7-1355U 16GB 512GB SSD 15.6'' FHD",
        price: 16_490_000,
        stockStatus: "con_hang",
        options: null,
        fields: { cpu: "Intel Core i7-1355U" },
        replace: [[/i5\s*-?\s*1335U/gi, "i7-1355U"]],
      },
      {
        slug: "dell-vostro-5390-core-i5-8565u",
        name: "Dell Vostro 5390 Core i7-8565U RAM 8GB 256GB MX250 FHD",
        fields: { cpu: "Intel Core i7-8565U" },
        replace: [[/i5\s*-?\s*8565U/gi, "i7-8565U"]],
      },
      {
        slug: "dell-precision-5540-core-i7-9850h-ram-16gb-ssd-256gb-t1000-full-hd",
        price: 13_490_000,
      },
      {
        // Kho không còn P14s; máy còn là T14s Gen 2 i7-1165G7 16/512 màn 4K.
        slug: "lenovo-thinkpad-p14s-gen-2-core-i7-1165g7-ram-16gb-ssd-512gb-quadro-t500-14-inch-fhd",
        name: "Lenovo ThinkPad T14s Gen 2 Core i7-1165G7 RAM 16GB SSD 512GB 14 inch 4K",
        price: 12_490_000,
        stockStatus: "con_hang",
        options: null,
        fields: { gpu: "Intel Iris Xe Graphics", resolution: "4K UHD (3840x2160)" },
        replace: [
          [/P14s/gi, "T14s"],
          [/(NVIDIA\s+)?(Quadro\s+)?T500(\s*4GB)?/gi, "Intel Iris Xe"],
          [/Full\s*HD|FHD/g, "4K"],
        ],
      },
      {
        slug: "dell-precision-7550-core-i9-10885h",
        name: "Dell Precision 7550 Core i9-10885H RAM 16GB SSD 512GB Quadro T2000 15.6 inch FHD Touch",
        price: 18_990_000,
        stockStatus: "con_hang",
        options: null,
        fields: { ram: "16GB DDR4", gpu: "NVIDIA Quadro T2000 4GB" },
        replace: [
          [/32\s*GB/gi, "16GB"],
          [/(NVIDIA\s+)?(Quadro\s+)?RTX\s*5000(\s*16GB)?/gi, "Quadro T2000"],
        ],
      },
      {
        slug: "lenovo-loq-2023-15irh8-i5-13420h-16gb-512gb-rtx-2050-fhd-144hz",
        name: "Lenovo LOQ 15IRH8 Core i5-13420H 16GB 512GB RTX 4050 6GB FHD 144Hz",
        price: 21_490_000,
        stockStatus: "con_hang",
        options: null,
        fields: { gpu: "NVIDIA GeForce RTX 4050 6GB" },
        replace: [[/RTX\s*2050(\s*4GB)?/gi, "RTX 4050 6GB"]],
      },
    ],
  },
  {
    id: "2026-12-11",
    fixes: [
      {
        // Kho nhập thêm 1 máy XPS 7590 i7-9750H FHD (12tr5) -> thêm tùy chọn.
        slug: "dell-xps-15-7590-core-i7-9750h",
        options: [
          { label: "i9-9980HK - 4K Touch", price: 14_490_000 },
          { label: "i7-9750H - FHD", price: 12_490_000 },
        ],
      },
    ],
  },
  {
    id: "2026-12-14",
    fixes: [
      ...[
        "dell-xps-9510-core-i7-11800h-ram-16gb-ssd-512b-rtx-3050-156-fhd",
        "lenovo-loq-2023-15irh8-i5-13420h-16gb-512gb-rtx-2050-fhd-144hz",
        "lenovo-ideapad-slim-5-15arp1-ryzen-7-7735hs-ram-16gb-ssd-512gb-radeon-680m-15-fhd",
        // Máy thật là 15IAX9E (i5-12450HX) -> trang 15IAX9E bên dưới.
        "lenovo-loq-15iax9-core-i5-12450h-12gb-512gb-rtx-3050-6gb",
      ].map(OUT),
      {
        slug: "lenovo-loq-15iax9i-core-i5-12450hx-16gb-512gb-rtx-3050-6gb-156-fhd-144hz",
        price: 18_490_000,
        stockStatus: "con_hang",
      },
      {
        // Kho 3 máy, chỉ 1 máy màn 2K5 -> bỏ "2.5K" khỏi tên, ghi WUXGA.
        slug: "acer-predator-helios-neo-16-core-i5-13500hx-ram-16gb-ssd-512gb-rtx-4050-6gb",
        name: "Acer Predator Helios Neo 16 Core i5-13500HX RAM 16GB SSD 512GB RTX 4050 6GB 16 inch WUXGA 165Hz",
        price: 25_490_000,
        stockStatus: "con_hang",
        replace: [[/2\.5K|2K5/g, "WUXGA"]],
      },
      {
        slug: "acer-predator-helios-neo-16-core-i9-14900hx-16gb-1tb-rtx-4060-8gb-16-25k-240hz",
        price: 34_490_000,
        stockStatus: "con_hang",
      },
      {
        // Bản xám đã bán, còn bản trắng 36tr.
        slug: "lenovo-legion-5-pro-r9000p-ryzen-9-7945hx-16gb-1tb-4060-25k-240hz",
        name: "Lenovo Legion Pro 5 R9000P Ryzen 9-7945HX 16GB 1TB RTX 4060 8GB 16inch WQXGA 240Hz (Trắng)",
        price: 35_990_000,
        stockStatus: "con_hang",
        options: null,
        fields: { color: "Trắng" },
      },
      {
        // Bản 1TB A370M đã bán.
        slug: "dell-xps-15-9530-core-i7-13700h-ram-16gb-ssd-512gb-156-fhd",
        options: null,
      },
      {
        // Kho ghi "tạm chưa bán".
        slug: "asus-rog-strix-g513rm-rtx-3060",
        stockStatus: "sap_ve",
      },
      {
        slug: "lenovo-thinkpad-t14-gen-3-core-i7-1260p-ram-16gb-512gb-14-fhd",
        name: "Lenovo Thinkpad T14 Gen 3 Core i7-1260P RAM 16GB 512GB 14'' FHD",
        price: 16_490_000,
        stockStatus: "con_hang",
        fields: { cpu: "Intel Core i7-1260P" },
        replace: [[/i7\s*-?\s*1265U/gi, "i7-1260P"]],
        options: [
          { label: "i7-1260P - 16GB - 512GB", price: 16_490_000 },
          { label: "i7-1260P - 40GB - 512GB", price: 18_490_000 },
          { label: "i5-1245U - 16GB - 256GB", price: 12_490_000 },
          { label: "i5-1245U - 16GB - 512GB", price: 13_490_000 },
        ],
      },
      {
        // Bỏ ô tùy chọn trùng giá.
        slug: "dell-xps-15-7590-core-i7-9750h",
        options: [
          { label: "i9-9980HK - 4K Touch", price: 14_490_000 },
          { label: "i7-9750H - FHD", price: 12_490_000 },
        ],
      },
    ],
  },
  {
    // Kho 15/12/2026 (gồm cả thay đổi chiều 14/12).
    id: "2026-12-15",
    fixes: [
      // E7450 Ultra 7 đã xóa khỏi kho.
      OUT("dell-latitude-7450-ultra-7-155u-ram-16gb-ssd-512gb-14-inch-fhd-ips"),
      {
        slug: "lenovo-thinkpad-x1-extreme-gen-4-core-i7-11850h-ram-24gb-ssd-1tb-rtx-3050ti-16-inch-25k",
        name: "Lenovo ThinkPad X1 Extreme Gen 4 Core i7 - 11850H RAM 16GB SSD 1TB RTX 3050Ti 16 inch 2.5K",
        fields: { ram: "16GB" },
        replace: [[/24\s?GB/g, "16GB"]],
      },
      {
        slug: "dell-precision-5570-core-i7-11850h-ram-16gb-ssd-512gb-rtx-a1000-156-inch-fhd",
        name: "Dell Precision 5570 Core i7-12800H RAM 16GB SSD 512GB RTX A1000 15.6 inch FHD+",
        fields: { cpu: "Intel Core i7-12800H" },
        replace: [
          [/i7\s*-?\s*11850H(\s*Processor)?\s*2\.5\s*Ghz/gi, "i7-12800H Processor 2.4GHz"],
          [/i7\s*-?\s*11850H/gi, "i7-12800H"],
        ],
      },
      { slug: "msi-bravo-15-ryzen-5-4600h-ram-16gb-ssd-512gb-rx-5500m", price: 10_490_000 },
      {
        slug: "lenovo-thinkpad-t14s-gen-3-core-i7-1260p-ram-16gb-ssd-512gb-14-inch-fhd",
        price: 17_490_000,
        fields: { color: "Xám" },
      },
      {
        // Bản 40GB đã bán; bỏ ô i7 bị trùng.
        slug: "lenovo-thinkpad-t14-gen-3-core-i7-1260p-ram-16gb-512gb-14-fhd",
        // Trang tự thêm ô đầu = cấu hình chính (nhãn lấy từ ô Dung lượng) -> options chỉ ghi bản phụ.
        fields: { capacity: "i7-1260P - 16GB - 512GB" },
        options: [
          { label: "i5-1245U - 16GB - 256GB", price: 12_490_000 },
          { label: "i5-1245U - 16GB - 512GB", price: 13_490_000 },
        ],
      },
      {
        // Kho: máy cảm ứng, vỏ nhôm xám.
        slug: "lenovo-thinkpad-t14-gen-4-core-i7-1355u",
        name: "Lenovo Thinkpad T14 Gen 4 Core i7-1355U 16GB 512GB 14inch FHD+ Cảm ứng",
        fields: { color: "Xám" },
        replace: [[/non-?\s?touch/gi, "Touch"]],
      },
      {
        // Ô đầu (i9 4K) trang tự thêm -> options chỉ còn bản i7.
        slug: "dell-xps-15-7590-core-i7-9750h",
        fields: { capacity: "i9-9980HK - 4K Touch" },
        options: [{ label: "i7-9750H - FHD", price: 12_490_000 }],
      },
      { slug: "dell-vostro-5625-ryzen-5-5625u-ram-16gb-ssd-512gb-14-inch-fhd", price: 11_990_000 },
      // Kho SL 0 hoặc không còn máy.
      OUT("dell-latitude-e7390-core-i5-8350u-ram-8gb-ssd-256gb-133inch-fhd"),
      OUT("dell-latitude-5510-core-i5-10310u-ram-8gb-ssd-256gb-156-inch-fhd"),
      OUT("dell-inspiron-5510-core-i5-11320h"),
      {
        // Kho ghi "tạm chưa bán", không có bản GTX 1650.
        slug: "asus-tuf-gaming-f15-fx506-core-i5-11400h-16gb-512gb-rtx-2050-4gb-156-144hz",
        stockStatus: "sap_ve",
        options: null,
      },
      {
        // Kho: Ultra 5 125U.
        slug: "hp-probook-460-g11-ultra-5-125h-ram-8gb-ssd-256gb-16-fhd",
        name: "HP ProBook 460 G11 Ultra 5 125U RAM 8GB SSD 256GB 16'' FHD",
        replace: [[/125H/g, "125U"]],
      },
    ],
  },
  {
    // Kho 16/12/2026.
    id: "2026-12-16",
    fixes: [
      {
        slug: "lenovo-thinkpad-x1-extreme-gen-4-core-i7-11850h-ram-24gb-ssd-1tb-rtx-3050ti-16-inch-25k",
        name: "Lenovo ThinkPad X1 Extreme Gen 4 Core i7 - 11850H RAM 32GB SSD 1TB RTX 3050Ti 16 inch 2.5K",
        price: 25_490_000,
        fields: { ram: "32GB" },
        replace: [[/(RAM\s*)16\s?GB/gi, "$132GB"], [/\b16GB(,? SSD 1TB)/g, "32GB$1"]],
      },
    ],
  },
  {
    // Kho 17/12/2026 (Sheet ngày 16/12).
    id: "2026-12-17",
    fixes: [
      ...[
        "dell-precision-5570-core-i7-11850h-ram-16gb-ssd-512gb-rtx-a1000-156-inch-fhd",
        "asus-rog-strix-g15-g513ih-ryzen-7-4800h-8gb-512gb-gtx-1650-156-fhd-144hz",
        "lenovo-thinkpad-t14s-gen-1-core-i7-10610u-ram-16gb-ssd-512gb-14-inch-fhd",
        "lenovo-thinkpad-t14s-gen-3-core-i7-1260p-ram-16gb-ssd-512gb-14-inch-fhd",
      ].map(OUT),
      {
        // Bản A2000 4K Touch đã bán (ô đầu FHD do trang tự thêm).
        slug: "dell-precision-5560-core-i7-11850h-ram-16gb-ssd-512gb-nvidia-quadro-a2000-156-inch-fhd",
        options: [{ label: "T1200 4K Touch", price: 20_490_000 }],
      },
      {
        // Bản i7 FHD đã bán, chỉ còn i9 4K.
        slug: "dell-xps-15-7590-core-i7-9750h",
        options: null,
      },
      {
        slug: "dell-xps-9370-core-i7-8650u",
        name: "Dell XPS 9370 Core i7- 8650U RAM 8GB SSD 256GB 13.3 inch FHD",
        price: 10_990_000,
        fields: { ram: "8GB" },
        replace: [[/16\s?GB/g, "8GB"]],
      },
      {
        slug: "acer-nitro-5-tiger-core-i5-12500h-ram-16gb-ssd-512gb-rtx-3050-6gb",
        price: 17_890_000,
        stockStatus: "con_hang",
      },
    ],
  },
  {
    id: "2026-12-17b",
    fixes: [
      {
        slug: "dell-gaming-g5-15-5511-core-i7-11800h-16gb-512gb-rtx-3060",
        name: "Dell Gaming G5 15 5511 Core i7-11800H 16GB 512GB RTX 3060 15.6 inch 2.5K 165Hz",
        replace: [[/(FHD|Full HD)(\s*\(?1920\s*x\s*1080\)?)?(,?\s*165\s?Hz)/gi, "2.5K (2560 x 1440)$3"]],
      },
      {
        slug: "dell-inspiron-5510-core-i5-11300h",
        name: "Dell Inspiron 5510 Core i5 11300H RAM 16GB SSD 512GB 15.6 inch FHD",
        fields: { storage: "512GB SSD" },
        replace: [[/(SSD\s*)256\s?GB/gi, "$1512GB"], [/256\s?GB(\s*SSD)/gi, "512GB$1"]],
      },
      {
        slug: "asus-tuf-fx507z-core-i7-12650h",
        name: "Asus TUF Dash F15 FX517ZC Core i7-12650H RAM 16GB SSD 512GB RTX 3050 FHD 144Hz",
        replace: [[/TUF( Gaming)?( F15)? FX507Z[A-Z]*/g, "TUF Dash F15 FX517ZC"]],
      },
      {
        slug: "lenovo-thinkpad-p15-gen-2-core-i7-11800h-ram-16gb-ssd-512gb-quadro-t1200-156-fhd",
        name: "Lenovo ThinkPad P15v Gen 2 Core i7-11800H RAM 16GB SSD 512GB Quadro T1200 15.6″ FHD",
        replace: [[/P15 Gen 2/g, "P15v Gen 2"]],
      },
      { slug: "lenovo-thinkpad-t14-gen-1-core-i7-10610u-ram-16gb-ssd-256gb-14-inch-fhd-touch", name: "Lenovo ThinkPad T14 Gen 1 Core i7-10610U RAM 16GB SSD 256GB 14 inch FHD Touch" },
      { slug: "lenovo-thinkpad-t14-gen-1-ryzen-7-pro-4750u-ram-16gb-ssd-512gb-14-inch-fhd", name: "Lenovo ThinkPad T14 Gen 1 Ryzen 7 Pro 4750U RAM 16GB SSD 512GB 14 inch FHD" },
      { slug: "lenovo-thinkbook-13s-g2-core-i5-1135g7-ram-8gb-ssd-256gb-133-inch-fhd", name: "Lenovo ThinkBook 13s G2 Core i5-1135G7 RAM 8GB SSD 256GB 13.3 inch FHD" },
    ],
  },
  {
    id: "2026-12-17c",
    fixes: [
      {
        slug: "dell-vostro-5410-core-i7-11390h",
        name: "Dell Vostro 5401 Core i7-1065G7 RAM 8GB SSD 256GB MX330 14 inch FHD",
        price: 9490000,
        stockStatus: "con_hang",
        options: null,
        fields: { cpu: "Intel Core i7-1065G7", gpu: "NVIDIA GeForce MX330 2GB", capacity: "8GB - 256GB" },
        replace: [
          [/Vostro 5410/gi, "Vostro 5401"],
          [/i7[- ]?11390H/gi, "i7-1065G7"],
          [/Intel Iris Xe( Graphics)?/gi, "NVIDIA GeForce MX330"],
          [/Tiger Lake/gi, "Ice Lake"],
          [/(thế hệ|Gen) ?11/gi, "$1 10"],
        ],
      },
    ],
  },
  {
    id: "2026-12-17d",
    fixes: [
      {
        slug: "dell-xps-13-plus-9320-core-i7-1260p-ram-32gb-ssd-1tb",
        newSlug: "dell-xps-13-plus-9320-core-i7-1270p-ram-32gb-ssd-512gb-134-inch-fhd-trang",
        name: "Dell XPS 13 Plus 9320 Core i7-1270P RAM 32GB SSD 512GB 13.4 inch FHD+ Màu Trắng",
        price: 24990000,
        stockStatus: "con_hang",
        options: null,
        fields: { cpu: "Intel Core i7-1270P", storage: "512GB SSD", resolution: "FHD+ (1920 x 1200)", capacity: "32GB - 512GB", color: "Trắng" },
        replace: [
          [/i7[- ]?1260P/gi, "i7-1270P"],
          [/(SSD\s*)1\s?TB/gi, "$1512GB"],
          [/1\s?TB(\s*SSD)/gi, "512GB$1"],
          [/3\.5K\s*OLED(\s*Touch| cảm ứng)?/gi, "FHD+"],
          [/3\.5K/gi, "FHD+"],
          [/OLED/g, "IPS"],
        ],
      },
    ],
  },
  {
    id: "2026-12-18",
    fixes: [
      OUT("dell-xps-15-9570-core-i7-8750h-ram-16gb-ssd-256gb-gtx-1050ti-4k-touch"),
      OUT("hp-victus-16-core-i5-11400h-ram-16gb-ssd-512gb-rtx-3050-16inch-fhd-144hz"),
      OUT("dell-latitude-7400-core-i5-8365u"),
      {
        slug: "lenovo-legion-7-r9000k-ryzen-7-5800h",
        newSlug: "lenovo-legion-7-r9000k-ryzen-7-5800h-ram-16gb-ssd-512gb-rtx-3060-16-inch-2k5-165hz",
        name: "Lenovo Legion 7 R9000K Ryzen 7-5800H 16GB 512GB RTX 3060 6GB 16 inch 2K5 165Hz",
        price: 24490000,
        stockStatus: "con_hang",
        options: null,
        fields: { storage: "512GB SSD", gpu: "NVIDIA GeForce RTX 3060 6GB", capacity: "16GB - 512GB" },
        replace: [
          [/RTX\s?3070(\s*8\s?GB)?/gi, "RTX 3060 6GB"],
          [/(SSD\s*)1\s?TB/gi, "$1512GB"],
          [/1\s?TB(\s*SSD)?/gi, "512GB$1"],
        ],
      },
    ],
  },
  {
    id: "2026-12-19",
    fixes: [
      {
        slug: "dell-precision-5560-core-i9-11950h-16gb-1tb-rtx-a2000-4gb-156-4k-touch",
        name: "Dell Precision 5560 Core i9 - 11950H 16GB 512GB RTX A2000 4GB 15.6'' 4K Touch",
        price: 22490000,
        stockStatus: "con_hang",
        fields: { storage: "512GB SSD" },
        replace: [[/(SSD\s*)1\s?TB/gi, "$1512GB"], [/\b1\s?TB\b/g, "512GB"]],
      },
      {
        slug: "dell-xps-15-9500-ram-8gb-ssd-256gb-fhd",
        newSlug: "dell-xps-15-9500-core-i9-10885h-ram-16gb-ssd-512gb-gtx-1650ti-fhd",
        name: "Dell XPS 15 9500 Core i9-10885H RAM 16GB SSD 512GB GTX 1650Ti 15.6 inch FHD+",
        price: 17990000,
        stockStatus: "con_hang",
        options: null,
        fields: { cpu: "Intel Core i9-10885H", ram: "16GB", storage: "512GB SSD", gpu: "NVIDIA GeForce GTX 1650Ti 4GB", capacity: "16GB - 512GB" },
        replace: [
          [/i5[- ]?10300H/gi, "i9-10885H"],
          [/(RAM\s*)8\s?GB/gi, "$116GB"],
          [/\b8GB\b/g, "16GB"],
          [/(SSD\s*)256\s?GB/gi, "$1512GB"],
          [/\b256\s?GB\b/g, "512GB"],
        ],
      },
      {
        slug: "dell-xps-15-9500-core-i7-10750h-ram-16gb-ssd-512gb-gtx-1650ti-156-inch-4k-touch",
        fields: { capacity: "4K Touch" },
        options: [{ label: "FHD+", price: 16490000 }],
      },
      {
        slug: "dell-xps-15-9520-core-i7-12700h",
        name: "Dell XPS 15 9520 Core i7-12700H 16GB 512GB RTX 3050 FHD+",
        price: 21990000,
        stockStatus: "con_hang",
        fields: { storage: "512GB SSD", capacity: "RTX 3050" },
        options: [{ label: "RTX 3050Ti", price: 22690000 }],
        replace: [[/(SSD\s*)1\s?TB/gi, "$1512GB"], [/\b1\s?TB\b/g, "512GB"]],
      },
      {
        slug: "dell-precision-7550-i7-1050h-ram-16gb-ss-512gb-rtx-3000-156inch-fhd",
        options: [{ label: "4K", price: 20790000 }, { label: "RTX A4000", price: 20490000 }],
      },
      {
        slug: "acer-nitro-5-tiger-core-i5-12500h-ram-16gb-ssd-512gb-rtx-3050-6gb",
        fields: { capacity: "RTX 3050 6GB" },
        options: [{ label: "RTX 3050Ti", price: 18490000 }],
      },
      {
        slug: "lenovo-legion-7-r9000k-ryzen-7-5800h-ram-16gb-ssd-512gb-rtx-3060-16-inch-2k5-165hz",
        fields: { capacity: "512GB - RTX 3060 6GB" },
        options: [{ label: "1TB - RTX 3070 8GB", price: 26790000 }],
      },
      {
        slug: "dell-latitude-7400-2in1-core-i5-8365u-ram-16gb-ssd-256gb-14-fhd-ips-touch",
        options: null,
      },
    ],
  },
  {
    // Kho 20/12/2026 (Sheet ngày 19/12/2026).
    id: "2026-12-20",
    fixes: [
      {
        // Kho R40 (SL=4): 23tr5 -> web đang để 21.49tr (lệch 2tr).
        slug: "acer-nitro-5-tiger-an515-58-core-i7-12700h-ram-16gb-ssd-512gb-rtx-3060-156-inch-25k-165hz",
        price: 23_490_000,
      },
      {
        // Kho R45 (SL=1): R5 5600H / 16GB / SSD 256GB / RX5500M / FHD 120Hz / 11tr.
        slug: "msi-bravo-15-ryzen-5-4600h-ram-16gb-ssd-512gb-rx-5500m",
        newSlug: "msi-bravo-15-ryzen-5-5600h-ram-16gb-ssd-256gb-rx-5500m-fhd-120hz",
        name: "MSI Bravo 15 Ryzen 5 5600H RAM 16GB SSD 256GB RX 5500M 15.6 inch FHD 120Hz",
        price: 10_990_000,
        stockStatus: "con_hang",
        options: null,
        fields: {
          cpu: "AMD Ryzen 5 5600H",
          storage: "256GB SSD",
          refresh: "120Hz",
          capacity: "16GB - 256GB",
        },
        replace: [
          [/3\.0\s*GHz\s*up\s*to\s*4\.0\s*GHz/gi, "3.3GHz up to 4.2GHz"],
          [/4600H/gi, "5600H"],
          [/(SSD\s*)512\s?GB/gi, "$1256GB"],
          [/512\s?GB(\s*SSD)?/gi, "256GB$1"],
        ],
      },
      {
        // Kho R32 (SL=1): RTX 3050 6G (17tr5) -> web đang ghi RTX 3050 4GB.
        slug: "hp-victus-15-core-i5-13420h-8gb-512gb-rtx-3050-4gb-156-fhd-144hz",
        newSlug: "hp-victus-15-core-i5-13420h-8gb-512gb-rtx-3050-6gb-156-fhd-144hz",
        name: "HP Victus 15 Core i5-13420H 8GB 512GB RTX 3050 6GB 15.6'' FHD 144Hz",
        fields: { gpu: "NVIDIA GeForce RTX 3050 6GB" },
        replace: [[/(RTX\s*3050\s*)4\s?GB/gi, "$16GB"]],
      },
      {
        // Kho R92 (4K cảm ứng): SL=0 (đã bán hết), chỉ còn R91 bản FHD 16/256 (12tr).
        // Đồng bộ lại metaTitle/metaDescription/bài viết đang còn ghi nhầm RAM 8GB.
        slug: "dell-xps-13-9380-core-i7-8665u-16gb-ram-512gb-ssd-fhd",
        newSlug: "dell-xps-13-9380-core-i7-8665u-16gb-ram-256gb-ssd-fhd",
        options: null,
        fields: { ram: "16GB", capacity: "16GB - 256GB" },
        replace: [[/(RAM\s*)8\s?GB/gi, "$116GB"]],
      },
      {
        // Kho R105 (SL=1): XPS 7390 2in1 i7-1065G7 / 16GB / 512GB / 4K cảm ứng (15tr5).
        slug: "dell-xps-13-7390-2in1-core-i5-1035g1-ram-8gb-ssd-256gb-13-inch-fhd-touch",
        fields: { capacity: "i5-1035G1 - 8GB - 256GB - FHD Touch" },
        options: [{ label: "i7-1065G7 - 16GB - 512GB - 4K Touch", price: 15_490_000 }],
      },
      {
        // Kho R112: Vostro 5625 màu bạc, dòng 5625 màn 16 inch (web đang ghi nhầm 14 inch).
        slug: "dell-vostro-5625-ryzen-5-5625u-ram-16gb-ssd-512gb-14-inch-fhd",
        newSlug: "dell-vostro-5625-ryzen-5-5625u-ram-16gb-ssd-512gb-16-inch-fhd",
        name: "Dell Vostro 5625 Ryzen 5-5625U RAM 16GB SSD 512GB 16 inch FHD+",
        fields: { screen: "16 inch", color: "Bạc" },
        replace: [[/14(\.0)?(\s*inch|''|")/gi, "16$2"]],
      },
      {
        // Sửa lỗi lặp chữ "SSD SSD" trong tên và bài viết/meta Surface Laptop 2.
        slug: "surface-laptop-2-core-i5-8350u",
        name: "Surface Laptop 2 Core i5-8350U RAM 8GB SSD 256GB 2K Touch",
        replace: [[/SSD\s+SSD/gi, "SSD"]],
      },
      {
        // Precision 7550 RTX 3000: đổi nhãn ô mặc định cho khớp với 2 option 4K & RTX A4000.
        slug: "dell-precision-7550-i7-1050h-ram-16gb-ss-512gb-rtx-3000-156inch-fhd",
        fields: { capacity: "RTX 3000 - FHD" },
      },
      {
        // Kho R71-72: Legion 5 Pro R9000P 2023 hiện có cả Trắng (3) và Xám (1).
        slug: "lenovo-legion-5-pro-r9000p-ryzen-9-7945hx-16gb-1tb-4060-25k-240hz",
        fields: { color: "Trắng / Xám" },
      },
      // ---- Đồng bộ slug SEO cũ (đã đổi cấu hình ở các đợt trước, kèm 301 trong next.config.mjs)
      {
        slug: "dell-vostro-5410-core-i7-11390h",
        newSlug: "dell-vostro-5401-core-i7-1065g7-ram-8gb-ssd-256gb-mx330-14-inch-fhd",
      },
      {
        slug: "lenovo-thinkpad-p14s-gen-2-core-i7-1165g7-ram-16gb-ssd-512gb-quadro-t500-14-inch-fhd",
        newSlug: "lenovo-thinkpad-t14s-gen-2-core-i7-1165g7-ram-16gb-ssd-512gb-14-inch-4k",
      },
      {
        slug: "asus-tuf-fx507z-core-i7-12650h",
        newSlug: "asus-tuf-dash-f15-fx517zc-core-i7-12650h-ram-16gb-ssd-512gb-rtx-3050",
      },
      {
        slug: "dell-xps-15-7590-core-i7-9750h",
        newSlug: "dell-xps-15-7590-core-i9-9980hk-ram-16gb-ssd-512gb-gtx-1650-4k-touch",
      },
      {
        slug: "dell-inspiron-3530-core-i5-1335u-16gb-512gb-ssd-156-fhd",
        newSlug: "dell-inspiron-3530-core-i7-1355u-16gb-512gb-ssd-156-fhd",
      },
    ],
  },
  {
    // Kho 21/12/2026: MSI Bravo 15 & HP ProBook 460 G11 hết hàng; XPS 7390 2in1 bỏ option i7.
    id: "2026-12-21",
    fixes: [
      OUT("msi-bravo-15-ryzen-5-5600h-ram-16gb-ssd-256gb-rx-5500m-fhd-120hz"),
      OUT("hp-probook-460-g11-ultra-5-125h-ram-8gb-ssd-256gb-16-fhd"),
      {
        slug: "dell-xps-13-7390-2in1-core-i5-1035g1-ram-8gb-ssd-256gb-13-inch-fhd-touch",
        options: null,
        fields: { capacity: "8GB - 256GB" },
      },
    ],
  },
  {
    // Sửa 14 link sản phẩm nội bộ bị 404 trong bài mô tả (do regex replace cũ đụng vào href hoặc sai slug).
    id: "2026-12-21-fix-broken-links",
    fixes: [
      {
        slug: "msi-bravo-15-ryzen-5-5600h-ram-16gb-ssd-256gb-rx-5500m-fhd-120hz",
        replaceHref: [
          [
            "/asus-rog-strix-g15-g513ih-ryzen-7-4800h-8gb-256GB-gtx-1650-156-fhd-144hz",
            "/asus-rog-strix-g15-g513ih-ryzen-7-4800h-8gb-512gb-gtx-1650-156-fhd-144hz",
          ],
          [
            "/lenovo-loq-15iax9e-core-i5-12450hx-12gb-256GB-rtx-2050-4gb-156-fhd-144hz",
            "/lenovo-loq-15iax9e-core-i5-12450hx-12gb-512gb-rtx-2050-4gb-156-fhd-144hz",
          ],
          [
            "/acer-nitro-v-15-ryzen-5-6600h-16gb-256GB-rtx-2050-156-inch-fhd-165hz",
            "/acer-nitro-v-15-ryzen-5-6600h-16gb-512gb-rtx-2050-156-inch-fhd-165hz",
          ],
        ],
      },
      {
        slug: "lenovo-thinkpad-t14s-gen-2-core-i7-1165g7-ram-16gb-ssd-512gb-14-inch-4k",
        replaceHref: [
          [
            "/lenovo-thinkpad-p15-gen-2-core-i5-1165g7-ram-16gb-ssd-512gb-Intel Iris Xe-156-inch-fhd",
            "/lenovo-thinkpad-p15-gen-2-core-i5-1165g7-ram-16gb-ssd-512gb-t500-156-inch-fhd",
          ],
        ],
      },
      {
        slug: "lenovo-thinkpad-t14-gen-3-core-i7-1260p-ram-16gb-512gb-14-fhd",
        replaceHref: [
          [
            "/lenovo-thinkpad-x1-carbon-gen-10-core-i7-1260P",
            "/lenovo-thinkpad-x1-carbon-gen-10-core-i7-1265u",
          ],
        ],
      },
      {
        slug: "dell-precision-5570-core-i7-11850h-ram-16gb-ssd-512gb-rtx-a1000-156-inch-fhd",
        replaceHref: [
          [
            "/dell-precision-7560-core-i7-12800H",
            "/dell-precision-7560-core-i7-11850h",
          ],
          [
            "/dell-precision-5560-core-i7-12800H-ram-16gb-ssd-512gb-nvidia-quadro-a2000-156-inch-fhd",
            "/dell-precision-5560-core-i7-11850h-ram-16gb-ssd-512gb-nvidia-quadro-a2000-156-inch-fhd",
          ],
        ],
      },
      {
        slug: "dell-inspiron-5320-core-i5-1240p",
        replaceHref: [
          [
            "/dell-inspiron-5330-core-i5-1340p-ram-16gb-ssd-512gb-133-inch-25k",
            "/dell-inspiron-5330-core-i7-1360p-ram-16gb-ssd-512gb-133-qhd",
          ],
        ],
      },
      {
        slug: "hp-zbook-studio-15-g8-core-i7-11800h-ram-16gb-ssd-ssd-512gb-rtx-307ti-8gb-156-inch-4k-120hz",
        replaceHref: [
          [
            "/lenovo-thinkpad-p1-gen-4-core-i7-11800h",
            "/lenovo-thinkpad-p1-gen-4-core-i7-11850h",
          ],
        ],
      },
      {
        slug: "lenovo-loq-15irx9-core-i5-13450hx-16gb-512gb-rtx-3050-6gb",
        replaceHref: [
          [
            "/lenovo-loq-15iax9-core-i5-12450h-16gb-512gb-rtx-3050-6gb",
            "/lenovo-loq-15iax9-core-i5-12450h-12gb-512gb-rtx-3050-6gb",
          ],
        ],
      },
      {
        slug: "hp-probook-460-g11-ultra-5-125h-ram-8gb-ssd-256gb-16-fhd",
        replaceHref: [
          [
            "/lenovo-ideapad-slim-3-15irh8-core-i7-13620h-ram-16gb-ssd-1tb-156inch-fhd",
            "/lenovo-ideapad-slim-3-15irh8-core-i7-13620h-ram-16gb-ssd-512gb-156inch-fhd",
          ],
        ],
      },
      {
        slug: "lenovo-ideapad-slim-5-15arp1-ryzen-7-7735hs-ram-16gb-ssd-512gb-radeon-680m-15-fhd",
        replaceHref: [
          [
            "/lenovo-ideapad-slim-3-15irh8-core-i7-13620h-ram-16gb-ssd-1tb-156inch-fhd",
            "/lenovo-ideapad-slim-3-15irh8-core-i7-13620h-ram-16gb-ssd-512gb-156inch-fhd",
          ],
        ],
      },
      {
        slug: "dell-xps-15-9570-core-i7-8750h-ram-16gb-ssd-256gb-gtx-1050ti-4k-touch",
        replaceHref: [
          [
            "/dell-xps-9510-core-i7-11800h-ram-32gb-ssd-1tb-rtx-3050ti-156-fhd",
            "/dell-xps-9510-core-i7-11800h-ram-16gb-ssd-512b-rtx-3050-156-fhd",
          ],
        ],
      },
      {
        slug: "dell-xps-15-9530-core-i7-13700h-ram-16gb-ssd-512gb-156-fhd",
        replaceHref: [
          [
            "/dell-xps-9510-core-i7-11800h-ram-32gb-ssd-1tb-rtx-3050ti-156-fhd",
            "/dell-xps-9510-core-i7-11800h-ram-16gb-ssd-512b-rtx-3050-156-fhd",
          ],
        ],
      },
      {
        slug: "acer-nitro-5-an515-57-core-i5-11400h-16gb-512gb-rtx-3050-156-fhd-ips-144hz",
        replaceHref: [
          [
            "/hp-victus-15-core-i5-12450h-16gb-512gb-rtx-3050-4gb-156-fhd-144hz",
            "/hp-victus-15-core-i5-13420h-8gb-512gb-rtx-3050-6gb-156-fhd-144hz",
          ],
        ],
      },
      {
        slug: "hp-gaming-victus-15-core-i5-13420h-16gb-512gb-rtx-3050-6gb-fhd-144hz",
        replaceHref: [
          [
            "/hp-victus-15-core-i5-12450h-16gb-512gb-rtx-3050-4gb-156-fhd-144hz",
            "/hp-victus-15-core-i5-13420h-8gb-512gb-rtx-3050-6gb-156-fhd-144hz",
          ],
        ],
      },
      {
        slug: "dell-inspiron-5510-core-i5-11320h",
        replaceHref: [
          [
            "/dell-inspiron-5518-core-i7-11390h-16gb-512gb-mx450-fhd-newoutlet",
            "/dell-inspiron-15-5510-core-i7-11390h-ram-16gb-ssd-512gb-156-inch-fhd",
          ],
        ],
      },
    ],
  },
  {
    // Kho 22/12/2026 (Sheet ngày 22/12 lúc 09:39).
    id: "2026-12-22",
    fixes: [
      // T14 Gen 2 i7-1165G7 8/512 đã bán hết.
      OUT("lenovo-thinkpad-t14-gen-2-core-i7-1165g7-ram-8gb-ssd-512gb-14-inch-fhd"),
      {
        // Kho R24 (SL=1): Dell Precision 7760 i7-11850H / 16GB / 512GB / RTX A3000 / 17.3" FHD (23tr5).
        slug: "dell-precision-7760-core-i7-11850h",
        name: "Dell Precision 7760 Core i7-11850H RAM 16GB SSD 512GB RTX A3000 17.3 inch FHD",
        price: 23_490_000,
        stockStatus: "con_hang",
        options: null,
        fields: {
          ram: "16GB",
          storage: "512GB SSD",
          gpu: "NVIDIA RTX A3000 6GB",
          screen: "17.3 inch",
          resolution: "FHD (1920 x 1080)",
          capacity: "16GB - 512GB",
        },
        replace: [
          [/(RAM\s*)32\s?GB/gi, "$116GB"],
          [/\b32\s?GB\b/g, "16GB"],
          [/(NVIDIA\s+)?(Quadro\s+)?RTX\s*A5000(\s*16\s?GB)?/gi, "RTX A3000 6GB"],
          [/4K(\s*UHD\+?)?(\s*Touch|\s*cảm ứng)?/gi, "FHD"],
          [/3840\s*[x×]\s*2160/gi, "1920 x 1080"],
        ],
      },
      {
        // Kho R25-26: Precision 7560 thêm bản RTX A4000 (24tr5), giữ bản T1200 (19tr5).
        slug: "dell-precision-7560-core-i7-11850h",
        fields: { capacity: "T1200 - FHD" },
        options: [{ label: "RTX A4000 - FHD", price: 24_490_000 }],
      },
      {
        // Kho R106 (SL=1): XPS 7390 2in1 i7-1065G7 / 16GB / 256GB / FHD IPS cảm ứng (Trắng) sửa xong -> 15tr.
        slug: "dell-xps-13-7390-2in1-core-i5-1035g1-ram-8gb-ssd-256gb-13-inch-fhd-touch",
        fields: { capacity: "i5-1035G1 - 8GB - 256GB" },
        options: [{ label: "i7-1065G7 - 16GB - 256GB (Trắng)", price: 14_990_000 }],
      },
      {
        // Kho R169 (SL=1): ThinkPad T14s Gen 2 i7-1165G7 / 16GB / 1TB / 4K (13tr5).
        slug: "lenovo-thinkpad-t14s-gen-2-core-i7-1165g7-ram-16gb-ssd-512gb-14-inch-4k",
        newSlug: "lenovo-thinkpad-t14s-gen-2-core-i7-1165g7-ram-16gb-ssd-1tb-14-inch-4k",
        name: "Lenovo ThinkPad T14s Gen 2 Core i7-1165G7 RAM 16GB SSD 1TB 14 inch 4K",
        price: 13_490_000,
        fields: { storage: "1TB SSD NVMe", capacity: "16GB - 1TB" },
        replace: [
          [/(SSD\s*)512\s?GB/gi, "$11TB"],
          [/512\s?GB(\s*SSD)?/gi, "1TB$1"],
        ],
      },
      {
        // Kho R174 (SL=1): ThinkPad T14 Gen 3 bản i7-1260P đã bán, còn bản i7-1265U 16/512 FHD+ (16tr5).
        slug: "lenovo-thinkpad-t14-gen-3-core-i7-1260p-ram-16gb-512gb-14-fhd",
        newSlug: "lenovo-thinkpad-t14-gen-3-core-i7-1265u-ram-16gb-512gb-14-fhd",
        name: "Lenovo ThinkPad T14 Gen 3 Core i7-1265U RAM 16GB 512GB 14'' FHD+",
        fields: { cpu: "Intel Core i7-1265U", capacity: "i7-1265U - 16GB - 512GB" },
        replace: [[/i7\s*-?\s*1260P/gi, "i7-1265U"]],
      },
    ],
  },
  {
    // Kho 23/12/2026 (Sheet sửa chiều 22/12 lúc 14:56).
    id: "2026-12-23",
    fixes: [
      {
        // Kho: M7550 RTX A3000 (FHD & 4K) đã bán hết, chỉ còn bản RTX A4000 FHD (20tr5).
        slug: "dell-precision-7550-i7-1050h-ram-16gb-ss-512gb-rtx-3000-156inch-fhd",
        newSlug: "dell-precision-7550-core-i7-10850h-ram-16gb-ssd-512gb-rtx-a4000-156-inch-fhd",
        name: "Dell Precision 7550 Core i7-10850H RAM 16GB SSD 512GB RTX A4000 15.6 inch FHD",
        price: 20_490_000,
        options: null,
        fields: { gpu: "NVIDIA RTX A4000 8GB", capacity: "16GB - 512GB" },
        replace: [[/(NVIDIA\s+)?(Quadro\s+)?RTX\s*A?3000(\s*6\s?GB)?/gi, "RTX A4000 8GB"]],
      },
      {
        // Kho R23 (SL=1): Precision 7760 đổi lên RAM 32GB (24tr5).
        slug: "dell-precision-7760-core-i7-11850h",
        name: "Dell Precision 7760 Core i7-11850H RAM 32GB SSD 512GB RTX A3000 17.3 inch FHD",
        price: 24_490_000,
        fields: { ram: "32GB", capacity: "32GB - 512GB" },
        replace: [
          [/(RAM\s*)16\s?GB/gi, "$132GB"],
          [/\b16\s?GB\b/g, "32GB"],
        ],
      },
      {
        // Kho R29 (SL=1): ThinkPad P15 Gen 1 T2000 đổi SSD 512GB -> 256GB (giữ giá 16tr9).
        slug: "lenovo-thinkpad-p15-gen-1-core-i7-10850h-ram-16gb-ssd-512gb-quadro-t2000",
        newSlug: "lenovo-thinkpad-p15-gen-1-core-i7-10850h-ram-16gb-ssd-256gb-quadro-t2000",
        name: "Lenovo ThinkPad P15 Gen 1 Core i7-10850H RAM 16GB SSD 256GB Quadro T2000 15.6 inch FHD",
        fields: { storage: "256GB SSD", capacity: "16GB - 256GB" },
        replace: [
          [/(SSD\s*)512\s?GB/gi, "$1256GB"],
          [/512\s?GB(\s*SSD)?/gi, "256GB$1"],
        ],
      },
    ],
  },
  {
    // Kho 26/12/2026 (gộp cả biến động 25/12 & 26/12 lúc 10:20).
    id: "2026-12-26",
    fixes: [
      // ---- Đã bán hết hoàn toàn -> Hết hàng
      OUT("dell-precision-m5550-core-i7-10850h"),
      OUT("dell-xps-9370-core-i7-8650u"),
      OUT("dell-gaming-g16-7620-core-i7-12700h-16gb-512gb-rtx-3060-6gb-16-inch-2k5-165hz"),
      OUT("dell-xps-13-dx13260-2026-core-5-320-ram-16gb-ssd-512gb-134-inch-25k-120hz-touch"),

      // ---- Bán hết 1 bản -> đổi cấu hình chính & bỏ option cũ
      {
        // Kho: M5560 i7 RTX A2000 FHD (19tr5) đã bán, chỉ còn bản T1200 4K cảm ứng (20tr5).
        slug: "dell-precision-5560-core-i7-11850h-ram-16gb-ssd-512gb-nvidia-quadro-a2000-156-inch-fhd",
        newSlug: "dell-precision-5560-core-i7-11850h-ram-16gb-ssd-512gb-t1200-156-inch-4k-touch",
        name: "Dell Precision 5560 Core i7-11850H RAM 16GB SSD 512GB Quadro T1200 15.6 inch 4K Touch",
        price: 20_490_000,
        options: null,
        fields: {
          gpu: "NVIDIA Quadro T1200 4GB",
          resolution: "4K UHD+ (3840 x 2400) Cảm ứng",
          capacity: "16GB - 512GB",
        },
        replace: [
          [/(NVIDIA\s+)?(Quadro\s+|RTX\s+)?A2000(\s*4\s?GB)?/gi, "Quadro T1200 4GB"],
          [/FHD\+?|Full\s*HD/gi, "4K Touch"],
          [/1920\s*[x×]\s*1200/gi, "3840 x 2400"],
        ],
      },
      {
        // Kho: XPS 15 9520 RTX 3050 (22tr) đã bán, chỉ còn bản RTX 3050Ti (22tr7).
        slug: "dell-xps-15-9520-core-i7-12700h",
        name: "Dell XPS 15 9520 Core i7-12700H 16GB 512GB RTX 3050Ti FHD+",
        price: 22_690_000,
        options: null,
        fields: { gpu: "NVIDIA GeForce RTX 3050Ti 4GB", capacity: "16GB - 512GB" },
        replace: [[/RTX\s*3050(?!\s*Ti)/gi, "RTX 3050Ti"]],
      },
      {
        // Kho: T14 Gen 3 i7-1265U (16tr5) đã bán, chỉ còn bản i5-1245U 16/256 (12tr5) & 512GB (13tr5).
        slug: "lenovo-thinkpad-t14-gen-3-core-i7-1265u-ram-16gb-512gb-14-fhd",
        newSlug: "lenovo-thinkpad-t14-gen-3-core-i5-1245u-ram-16gb-256gb-14-fhd",
        name: "Lenovo ThinkPad T14 Gen 3 Core i5-1245U RAM 16GB 256GB 14'' FHD+",
        price: 12_490_000,
        fields: { cpu: "Intel Core i5-1245U", storage: "256GB SSD", capacity: "16GB - 256GB" },
        options: [{ label: "16GB - 512GB", price: 13_490_000 }],
        replace: [
          [/(Core\s+)?i7\s*-?\s*1265U/gi, "Core i5-1245U"],
          [/(SSD\s*)512\s?GB/gi, "$1256GB"],
          [/512\s?GB(\s*SSD)?/gi, "256GB$1"],
        ],
      },

      // ---- Mới nhập về kho -> mở bán / thêm tùy chọn
      {
        // Kho R76: G15 5520 i7 / 16GB / 512GB / RTX 3050 / 15.6" 120Hz (21tr5).
        slug: "dell-gaming-g15-5520-core-i7-12700h-16gb-512gb-rtx-3050",
        name: "Dell Gaming G15 5520 Core i7-12700H 16GB 512GB RTX 3050 15.6'' FHD 120Hz",
        price: 21_490_000,
        stockStatus: "con_hang",
        options: null,
        fields: { refresh: "120Hz" },
        replace: [[/144\s*Hz/gi, "120Hz"]],
      },
      {
        // Kho R87: XPS 9380 i7 mới về thêm 1 máy 4K cảm ứng (12tr, đồng giá bản FHD).
        slug: "dell-xps-13-9380-core-i7-8665u-16gb-ram-256gb-ssd-fhd",
        fields: { capacity: "FHD" },
        options: [{ label: "4K (Cảm ứng)", price: 11_990_000 }],
      },
    ],
  },
  {
    // Kho 28/12/2026 (Sheet sửa lúc 16:54 ngày 28/12).
    id: "2026-12-28",
    fixes: [
      // ---- Đã bán hết hoàn toàn -> Hết hàng
      OUT("dell-xps-15-9530-core-i7-13700h-ram-16gb-ssd-512gb-156-fhd"),
      OUT("lenovo-legion-y7000x-2026-core-7-245hx-ram-16gb-ssd-512gb-rtx-5060-8gb-153-2k-oled-165hz"),
      OUT("dell-xps-9315-2in1-core-i5-1230u-ram-16gb-ssd-512gb-3k-touch"),
      OUT("dell-latitude-7350-2-in-1-core-ultra-7-165u"),
      OUT("lenovo-thinkpad-t14s-gen-2-core-i7-1165g7-ram-16gb-ssd-1tb-14-inch-4k"),

      // ---- Bán hết 1 tùy chọn -> bỏ option cũ
      {
        // XPS 15 9500 i7 hết bản FHD+ (16tr5), chỉ còn bản 4K Touch (17tr5).
        slug: "dell-xps-15-9500-core-i7-10750h-ram-16gb-ssd-512gb-gtx-1650ti-156-inch-4k-touch",
        options: null,
        fields: { capacity: "16GB - 512GB" },
      },
      {
        // Precision 7560 hết bản RTX A4000 (24tr5), chỉ còn bản T1200 FHD (19tr5).
        slug: "dell-precision-7560-core-i7-11850h",
        options: null,
        fields: { capacity: "16GB - 512GB" },
      },
      {
        // Kho sửa lại dòng 4K cảm ứng thành XPS 9370 -> XPS 9380 chỉ còn bản FHD.
        slug: "dell-xps-13-9380-core-i7-8665u-16gb-ram-256gb-ssd-fhd",
        options: null,
        fields: { capacity: "16GB - 256GB" },
      },

      // ---- Mở bán lại / hàng mới về
      {
        // Kho R83 (SL=1): XPS 9370 i7-8550U / 16GB / 256GB / 4K cảm ứng (12tr).
        slug: "dell-xps-9370-core-i7-8650u",
        newSlug: "dell-xps-13-9370-core-i7-8550u-ram-16gb-ssd-256gb-133-inch-4k-touch",
        name: "Dell XPS 13 9370 Core i7-8550U RAM 16GB SSD 256GB 13.3 inch 4K Touch",
        price: 11_990_000,
        stockStatus: "con_hang",
        options: null,
        fields: {
          cpu: "Intel Core i7-8550U",
          ram: "16GB",
          resolution: "4K UHD (3840 x 2160) Cảm ứng",
          capacity: "16GB - 256GB",
        },
        replace: [
          [/i7\s*-?\s*8650U/gi, "i7-8550U"],
          [/(RAM\s*)8\s?GB/gi, "$116GB"],
          [/\b8\s?GB\b/g, "16GB"],
          [/Full\s*HD|FHD/g, "4K Touch"],
          [/1920\s*[x×]\s*1080/gi, "3840 x 2160"],
        ],
      },
      {
        // Kho R88 (SL=1): XPS 9310 i7-1185G7 / 16GB / 256GB / 4K cảm ứng Trắng (15tr5).
        slug: "dell-xps-13-9310-core-i7-1185g7-ram-16gb-ssd-512gb-134-4k-uhd-oled-touch",
        newSlug: "dell-xps-13-9310-core-i7-1185g7-ram-16gb-ssd-256gb-134-4k-uhd-touch-trang",
        name: 'Dell XPS 13 9310 Core i7-1185G7 RAM 16GB SSD 256GB 13.4" 4K UHD+ Touch (Trắng)',
        price: 15_490_000,
        stockStatus: "con_hang",
        options: null,
        fields: {
          storage: "256GB SSD NVMe",
          capacity: "16GB - 256GB",
          color: "Trắng",
        },
        replace: [
          [/(SSD\s*)512\s?GB/gi, "$1256GB"],
          [/512\s?GB(\s*SSD)?/gi, "256GB$1"],
        ],
      },
    ],
  },
  {
    // Kho 30/12/2026 (Sheet cập nhật 18:29 ngày 29/12).
    id: "2026-12-30",
    fixes: [
      // ThinkPad T14 Gen 1 i7-10610U 16/256 FHD Touch đã bán hết.
      OUT("lenovo-thinkpad-t14-gen-1-core-i7-10610u-ram-16gb-ssd-256gb-14-inch-fhd-touch"),
      {
        // Kho R159 (SL=4): ThinkPad X1 Yoga Gen 7 i5-1245U / 16GB / 256GB / FHD+ xoay 360 (13tr8).
        slug: "lenovo-thinkpad-x1-yoga-gen-7-core-i5-1250p",
        newSlug: "lenovo-thinkpad-x1-yoga-gen-7-core-i5-1245u-ram-16gb-ssd-256gb-fhd-touch",
        name: "Lenovo ThinkPad X1 Yoga Gen 7 Core i5-1245U RAM 16GB SSD 256GB 14 inch FHD+ Touch 360°",
        price: 13_790_000,
        stockStatus: "con_hang",
        options: null,
        fields: {
          cpu: "Intel Core i5-1245U",
          storage: "256GB SSD NVMe",
          resolution: "FHD+ (1920 x 1200) Cảm ứng xoay 360°",
          capacity: "16GB - 256GB",
        },
        replace: [
          [/i5\s*-?\s*1250P/gi, "i5-1245U"],
          [/(SSD\s*)512\s?GB/gi, "$1256GB"],
          [/512\s?GB(\s*SSD)?/gi, "256GB$1"],
          [/2K(\s*Touch)?/gi, "FHD+$1"],
        ],
      },
      {
        // Kho R161 (SL=1): ThinkPad T14s Gen 2 i7-1185G7 / 16GB / 256GB / 14" 4K (12tr5).
        slug: "lenovo-thinkpad-t14s-gen-2-core-i7-1165g7-ram-16gb-ssd-1tb-14-inch-4k",
        newSlug: "lenovo-thinkpad-t14s-gen-2-core-i7-1185g7-ram-16gb-ssd-256gb-14-inch-4k",
        name: "Lenovo ThinkPad T14s Gen 2 Core i7-1185G7 RAM 16GB SSD 256GB 14 inch 4K",
        price: 12_490_000,
        stockStatus: "con_hang",
        options: null,
        fields: {
          cpu: "Intel Core i7-1185G7",
          storage: "256GB SSD NVMe",
          capacity: "16GB - 256GB",
        },
        replace: [
          [/i7\s*-?\s*1165G7/gi, "i7-1185G7"],
          [/(SSD\s*)1\s?TB/gi, "$1256GB"],
          [/\b1\s?TB(\s*SSD)?/gi, "256GB$1"],
        ],
      },
      {
        // Kho R165 (SL=1): ThinkPad T14s Gen 3 i7-1265U / 16GB / 256GB / FHD (14tr5).
        slug: "lenovo-thinkpad-t14s-gen-3-core-i7-1260p-ram-16gb-ssd-512gb-14-inch-fhd",
        newSlug: "lenovo-thinkpad-t14s-gen-3-core-i7-1265u-ram-16gb-ssd-256gb-14-inch-fhd",
        name: "Lenovo ThinkPad T14s Gen 3 Core i7-1265U RAM 16GB SSD 256GB 14 inch FHD+",
        price: 14_490_000,
        stockStatus: "con_hang",
        options: null,
        fields: {
          cpu: "Intel Core i7-1265U",
          storage: "256GB SSD NVMe",
          capacity: "16GB - 256GB",
        },
        replace: [
          [/i7\s*-?\s*1260P/gi, "i7-1265U"],
          [/(SSD\s*)512\s?GB/gi, "$1256GB"],
          [/512\s?GB(\s*SSD)?/gi, "256GB$1"],
        ],
      },
      {
        // Kho R166 (SL=1): ThinkPad T14 Gen 3 nhập lại bản i7-1265U 16/512 (16tr5).
        slug: "lenovo-thinkpad-t14-gen-3-core-i5-1245u-ram-16gb-256gb-14-fhd",
        fields: { capacity: "i5-1245U (16GB - 256GB)" },
        options: [
          { label: "i5-1245U (16GB - 512GB)", price: 13_490_000 },
          { label: "i7-1265U (16GB - 512GB)", price: 16_490_000 },
        ],
      },
    ],
  },
  {
    // Kho 31/12/2026 (Sheet cập nhật 07:42 sáng 31/12).
    id: "2026-12-31",
    fixes: [
      // ---- Đã bán hết -> Hết hàng
      OUT("dell-xps-15-9520-core-i7-12700h"),
      OUT("acer-predator-helios-neo-16-core-i5-13500hx-ram-16gb-ssd-512gb-rtx-4050-6gb"),
      OUT("dell-vostro-5625-ryzen-5-5625u-ram-16gb-ssd-512gb-16-inch-fhd"),

      // ---- Về lại hàng / đổi cấu hình / thêm option
      {
        // Kho R67 (SL=2): Legion 5 15IAX11 2026 về lại hàng (41tr5).
        slug: "lenovo-legion-y7000x-2026-core-7-245hx-ram-16gb-ssd-512gb-rtx-5060-8gb-153-2k-oled-165hz",
        price: 41_490_000,
        stockStatus: "con_hang",
      },
      {
        // Kho R51 (SL=1): ThinkPad X1 Extreme Gen 4 i9 nâng SSD 512GB -> 1TB (giữ giá 32tr).
        slug: "lenovo-thinkpad-x1-extreme-gen-4-core-i9-11950h",
        name: "Lenovo ThinkPad X1 Extreme Gen 4 Core i9 11950H 32GB 1TB RTX 3080 16 inch 2.5K",
        fields: { storage: "1TB SSD NVMe", capacity: "32GB - 1TB" },
        replace: [
          [/(SSD\s*)512\s?GB/gi, "$11TB"],
          [/512\s?GB(\s*SSD)?/gi, "1TB$1"],
        ],
      },
      {
        // Kho R83 (SL=1): XPS 9370 i7 về thêm bản 8GB / 256GB / FHD gương (11tr).
        slug: "dell-xps-13-9370-core-i7-8550u-ram-16gb-ssd-256gb-133-inch-4k-touch",
        fields: { capacity: "16GB - 256GB - 4K Touch" },
        options: [{ label: "8GB - 256GB - FHD", price: 10_990_000 }],
      },
    ],
  },
];

const TEXT_FIELDS = [
  "cpu", "ram", "storage", "gpu", "screen", "resolution", "refresh", "capacity",
  "metaTitle", "metaDescription", "metaKeywords",
] as const;

function rep(s: string, rules: [RegExp, string][]): string {
  return rules.reduce((t, [re, to]) => t.replace(re, to), s);
}

/** Thay chữ trong chuỗi JSON của description NHƯNG giữ nguyên URL trong href=\"...\". */
function repOutsideHref(jsonStr: string, rules: [RegExp, string][]): string {
  const saved: string[] = [];
  const masked = jsonStr.replace(/href=\\"[^"]*\\"/g, (m) => {
    const idx = saved.push(m) - 1;
    return `__HREF_PLACEHOLDER_${idx}__`;
  });
  const replaced = rep(masked, rules);
  return replaced.replace(/__HREF_PLACEHOLDER_(\d+)__/g, (_, i) => saved[Number(i)]);
}

async function main() {
  for (const batch of BATCHES) {
    const lockKey = `stock-fix:${batch.id}`;
    if (await prisma.setting.findUnique({ where: { key: lockKey } })) {
      console.log(`Đợt ${batch.id}: đã chạy trước đó, bỏ qua.`);
      continue;
    }
    const slugs = batch.fixes.map((f) => f.slug);
    const before = await prisma.product.findMany({ where: { slug: { in: slugs } } });
    await prisma.setting.upsert({
      where: { key: `stock-fix-backup:${batch.id}` },
      create: { key: `stock-fix-backup:${batch.id}`, value: JSON.stringify(before) },
      update: { value: JSON.stringify(before) },
    });

    let done = 0;
    for (const f of batch.fixes) {
      const p = before.find((x) => x.slug === f.slug);
      if (!p) {
        console.log(`  Không thấy SP: ${f.slug}`);
        continue;
      }
      const data: Prisma.ProductUpdateInput = {};
      const rules = f.replace ?? [];
      const hrefRules = f.replaceHref ?? [];
      if (rules.length) {
        for (const k of TEXT_FIELDS) {
          const v = p[k];
          if (typeof v === "string") {
            const n = rep(v, rules);
            if (n !== v) data[k] = n;
          }
        }
      }
      if ((rules.length || hrefRules.length) && p.description != null) {
        const old = JSON.stringify(p.description);
        // Thay chữ ngoài href để không bao giờ làm hỏng URL nội bộ.
        let n = rules.length ? repOutsideHref(old, rules) : old;
        for (const [fromHref, toHref] of hrefRules) {
          n = n.split(`href=\\"${fromHref}\\"`).join(`href=\\"${toHref}\\"`);
        }
        if (n !== old) data.description = JSON.parse(n);
      }
      if (f.fields) Object.assign(data, f.fields);
      if (f.newSlug) data.slug = f.newSlug;
      if (f.name) data.name = f.name;
      if (f.price != null) data.price = f.price;
      if (f.stockStatus) data.stockStatus = f.stockStatus;
      if (f.options === null) data.options = Prisma.DbNull;
      else if (f.options) data.options = f.options;
      await prisma.product.update({ where: { id: p.id }, data });
      done++;
      console.log(`  Sửa: ${f.name ?? p.name} -> ${Object.keys(data).join(", ")}`);
    }
    await prisma.setting.create({ data: { key: lockKey, value: new Date().toISOString() } });
    console.log(`Đợt ${batch.id}: đã sửa ${done}/${batch.fixes.length} sản phẩm.`);
  }
}

main()
  .catch((e) => {
    console.error("stock-fixes lỗi:", e);
    process.exitCode = 0; // không chặn deploy
  })
  .finally(() => prisma.$disconnect());
