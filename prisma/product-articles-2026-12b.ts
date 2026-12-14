// Bài viết cho 15 máy anh/chị vừa thêm lên web ngày 14/12/2026 (đã đối chiếu cấu hình với kho 13/12).
// Cùng khuôn với product-articles-2026-12.ts. sync-product-articles chỉ điền khi trang còn trống bài.
import type { ProductArticle } from "./product-articles";
import { a, home, B, build, type Draft } from "./product-articles-2026-12";

const bh = `Bảo hành 12 tháng, dùng thử 15 ngày lỗi 1 đổi 1, miễn phí cài đặt và vệ sinh máy. Chi tiết tại ${a("/chinh-sach/bao-hanh", "chính sách bảo hành")}.`;

const S = {
  // máy mới
  m7680: "/dell-precision-7680-core-i7-13850hx-ram-32gb-ssd-512gb-rtx-a1000-16-inch-4k-oled",
  cyborg5060: "/msi-cyborg-15-core-i7-13620h-16gb-1tb-rtx-5060-8gb-156-inch-fhd-144hz",
  v16: "/asus-gaming-v16-v3607vh-core-7-240h-ram-16gb-ssd-512gb-rtx-5050-16-inch-144hz-fhd",
  loq9e: "/lenovo-loq-15iax9e-core-i5-12450hx-12gb-512gb-rtx-2050-4gb-156-fhd-144hz",
  slim3_16: "/lenovo-ideapad-slim-3-16irh10-core-i7-13620h-ram-16gb-ssd-512gb-16-inch-fhd",
  t14sg3: "/lenovo-thinkpad-t14s-gen-3-core-i7-1260p-ram-16gb-ssd-512gb-14-inch-fhd",
  t14sg1: "/lenovo-thinkpad-t14s-gen-1-core-i7-10610u-ram-16gb-ssd-512gb-14-inch-fhd",
  t14g1t: "/lenovo-thinkpad-t14-gen-1-core-i7-10610u-ram-16gb-ssd-256gb-14-inch-fhd-touch",
  t14g1r7: "/lenovo-thinkpad-t14-gen-1-ryzen-7-pro-4750u-ram-16gb-ssd-512gb-14-inch-fhd",
  t14g2: "/lenovo-thinkpad-t14-gen-2-core-i7-1165g7-ram-8gb-ssd-512gb-14-inch-fhd",
  zbook14u: "/hp-zbook-14u-g5-core-i7-8850u-ram-8gb-ssd-256gb-14-inch-fhd",
  tb13s: "/lenovo-thinkbook-13s-g2-core-i5-1135g7-ram-8gb-ssd-256gb-133-inch-fhd",
  m5760: "/dell-precision-5760-core-i9-11950h-ram-32gb-ssd-1tb-rtx-a3000-17-inch-fhd",
  x1e4i7: "/lenovo-thinkpad-x1-extreme-gen-4-core-i7-11850h-ram-24gb-ssd-1tb-rtx-3050ti-16-inch-25k",
  bravo15: "/msi-bravo-15-ryzen-5-4600h-ram-16gb-ssd-512gb-rx-5500m",
  // máy liên quan đang có trên web
  x1e4i9: "/lenovo-thinkpad-x1-extreme-gen-4-core-i9-11950h",
  m7760: "/dell-precision-7760-core-i7-11850h",
  m5560i9: "/dell-precision-5560-core-i9-11950h-16gb-1tb-rtx-a2000-4gb-156-4k-touch",
  zbookS: "/hp-zbook-studio-g8-core-i7-11850h-32gb-1tb-rtx-3070-8gb-4k-120hz",
  xps17: "/dell-xps-17-9710-core-i7-11800h-ram-24gb-ssd-1tb-rtx-3050-17-inch-fhd",
  g513ih: "/asus-rog-strix-g15-g513ih-ryzen-7-4800h-8gb-512gb-gtx-1650-156-fhd-144hz",
  m7670: "/dell-precision-7670-core-i7-12850hx-ram-32gb-ssd-512gb",
  m5570: "/dell-precision-5570-core-i7-11850h-ram-16gb-ssd-512gb-rtx-a1000-156-inch-fhd",
  p1g5: "/lenovo-thinkpad-p1-gen-5-core-i7-12800h-16gb-512gb-rtx-a1000-4gb-16-4k",
  cyborg4050: "/msi-cyborg-15-core-i7-13620h-ram-16gb-ssd-512gb-rtx-4050-6gb-156-inch-fhd-144hz",
  katana4060: "/msi-katana-15-b13vfk-core-i7-13620h-16gb-1tb-rtx-4060",
  aurora: "/dell-alienware-16-aurora-core-7-240h-ram-16gb-ssd-1tb-rtx-5050-8gb",
  katanaHx: "/msi-gaming-katana-15-hx-b14wek-i9-14900hx-ram-16gb-512gb-ssd-rtx-5050-8gb-156-inch-qhd-165hz",
  loq3050: "/lenovo-loq-15iax9i-core-i5-12450hx-16gb-512gb-rtx-3050-6gb-156-fhd-144hz",
  victus15: "/hp-gaming-victus-15-core-i5-13420h-16gb-512gb-rtx-3050-6gb-fhd-144hz",
  nitroV: "/acer-nitro-v-15-ryzen-5-6600h-16gb-512gb-rtx-2050-156-inch-fhd-165hz",
  slim3_15: "/lenovo-ideapad-slim-3-15irh8-core-i7-13620h-ram-16gb-ssd-512gb-156inch-fhd",
  modern15: "/msi-modern-15-core-i7-13700h-ram-16gb-ssd-1tb-156-fhd",
  t14g3: "/lenovo-thinkpad-t14-gen-3-core-i7-1260p-ram-16gb-512gb-14-fhd",
  t14g4: "/lenovo-thinkpad-t14-gen-4-core-i7-1355u",
  t14sg2: "/lenovo-thinkpad-t14s-gen-2-core-i7-1185g7-ram-32gb-ssd-256gb-14-fhd",
  x1c10: "/lenovo-thinkpad-x1-carbon-gen-10-core-i7-1265u",
  x1c7: "/lenovo-thinkpad-x1-carbon-gen-7-core-i5-8365u-16gb-256gb-14inch-fhd-likenew",
  hp840g5: "/hp-elitebook-840-g5g6-core-i7-8850u-ram-8gb-ssd-256gb-14-inch-fhd",
  hp840g8: "/hp-elitebook-840-g8-i5-1135g7-ram-16gb-ssd-256gb-14-inch-full-hd-likenew",
  lat7390: "/dell-latitude-7390-core-i7-8650u-ram-8gb-ssd-256gb-133-inch-fhd",
  lat3320: "/dell-latitude-3320-core-i5-1135g7-ram-8gb-ssd-256gb-133-inch-fhd",
  xps9300: "/dell-xps-13-9300-core-i5-1035g1-ram-8gb-ssd-256gb-134-inch-fhd",
  lat5440: "/dell-latitude-5440-core-i7-1355u-ram-16gb-ssd-512gb-14-inch-fhd",
};

const tp = a("/lenovo-thinkpad", "ThinkPad");
const vp = a("/laptop-van-phong", "laptop văn phòng");
const gm = a("/laptop-gaming", "laptop gaming");

const DRAFTS: Draft[] = [
  // ───────────── Dell Precision 7680 ─────────────
  {
    slug: S.m7680.slice(1), name: "Dell Precision 7680",
    title: "Dell Precision 7680 i7-13850HX 32GB 4K OLED Đà Nẵng",
    desc: "Dell Precision 7680: Core i7-13850HX 20 nhân, RAM 32GB, SSD 512GB, card RTX A1000, màn 16 inch 4K OLED. Máy trạm cũ đời mới tại Đà Nẵng, bảo hành 12 tháng.",
    intro: `<strong>Dell Precision 7680</strong> là ${a("/may-tram", "máy trạm")} 16 inch đời 2023 của dòng ${a("/dell-precision", "Dell Precision")}: Core i7-13850HX 20 nhân 28 luồng, RAM 32GB, SSD 512GB, card đồ họa chuyên dụng NVIDIA RTX A1000 và màn hình 16 inch 4K OLED. Đây là cấu hình dành cho kỹ sư, kiến trúc sư và người làm đồ họa cần một chiếc máy mạnh, ổn định và màn hình màu chuẩn. Máy đang có tại Laptop Chính Nguyễn, cửa hàng ${home()} có 4 chi nhánh.`,
    sections: [
      ["Core i7-13850HX: sức mạnh của CPU dòng HX", "Core i7-13850HX thế hệ 13 có 20 nhân 28 luồng (8 nhân hiệu năng + 12 nhân tiết kiệm), xung tối đa 5.3 GHz và hỗ trợ vPro. CPU dòng HX dùng chung nền tảng với chip máy bàn, nên render, biên dịch code, chạy mô phỏng hay xuất video đều nhanh hơn rõ rệt so với chip dòng H thông thường. RAM 32GB đủ cho AutoCAD, Revit, SolidWorks và dựng video 4K cùng lúc nhiều ứng dụng."],
      ["Card RTX A1000 cho phần mềm kỹ thuật", "NVIDIA RTX A1000 là card dòng chuyên nghiệp (trước đây gọi là Quadro), có driver được chứng nhận cho các phần mềm CAD, BIM và dựng hình. Card hỗ trợ ray tracing và nhân Tensor, chạy ổn định trong thời gian dài, phù hợp công việc cần độ chính xác hơn là chơi game."],
      ["Màn hình 16 inch 4K OLED", "Tấm nền OLED cho màu đen sâu, độ tương phản rất cao và dải màu rộng, độ phân giải 4K hiển thị chi tiết sắc nét. Màn 16 inch tỉ lệ cao hơn màn 15.6 inch truyền thống, nhìn được nhiều dòng bản vẽ và timeline hơn. Rất hợp với người làm ảnh, video và thiết kế."],
      ["Bền bỉ, dễ nâng cấp", "Precision 7680 dùng khung máy chắc chắn của dòng máy trạm, bàn phím gõ êm, nhiều cổng kết nối gồm Thunderbolt 4, USB-A, HDMI và khe đọc thẻ. Máy có khe SSD M.2 để mở rộng dung lượng khi cần lưu dự án lớn."],
    ],
    fit: ["Kỹ sư, kiến trúc sư dùng AutoCAD, Revit, SolidWorks.", "Người làm đồ họa, dựng video cần màn OLED màu chuẩn.", "Lập trình viên, kỹ sư dữ liệu cần CPU nhiều nhân và RAM lớn.", "Doanh nghiệp cần máy trạm đời mới, chạy ổn định lâu dài."],
    avoid: `Ngân sách thấp hơn có ${a(S.m7670, "Dell Precision 7670 i7-12850HX")} cùng thân máy 16 inch thế hệ trước. Cần máy mỏng nhẹ hơn thì xem ${a(S.m5570, "Dell Precision 5570")} hoặc ${a(S.p1g5, "ThinkPad P1 Gen 5 RTX A1000")}. Xem thêm toàn bộ ${a("/may-tram", "máy trạm")}.`,
    lead: "Dell Precision 7680 đang có tại Laptop Chính Nguyễn. Bạn ghé cửa hàng để xem màn 4K OLED và chạy thử phần mềm mình hay dùng:",
    faq: [
      ["RTX A1000 có chơi game được không?", "Chơi được game nhẹ và vừa, nhưng card được tối ưu cho phần mềm kỹ thuật. Nếu ưu tiên chơi game, laptop gaming cùng tầm giá sẽ cho khung hình cao hơn."],
      ["Màn OLED có bị lưu ảnh không?", "Màn OLED đời mới có cơ chế chống lưu ảnh. Bạn nên bật chế độ tối và tránh để một hình ảnh tĩnh độ sáng cao quá lâu để màn bền hơn."],
      ["Máy có nâng cấp RAM được không?", "Precision 7680 dùng RAM dạng khe cắm, có thể nâng thêm. Kỹ thuật viên Chính Nguyễn sẽ kiểm tra khe trống và tư vấn linh kiện phù hợp."],
      ["Mua máy tại Chính Nguyễn được bảo hành ra sao?", bh],
    ],
    more: `${B.tram} · ${B.render}`,
  },

  // ───────────── MSI Cyborg 15 RTX 5060 ─────────────
  {
    slug: S.cyborg5060.slice(1), name: "MSI Cyborg 15 RTX 5060",
    title: "MSI Cyborg 15 i7-13620H RTX 5060 1TB 144Hz Đà Nẵng",
    desc: "MSI Cyborg 15: Core i7-13620H 10 nhân, RAM 16GB, SSD 1TB, card RTX 5060 8GB đời mới, màn 15.6 inch FHD 144Hz. Laptop gaming tại Đà Nẵng, bảo hành 12 tháng.",
    intro: `<strong>MSI Cyborg 15</strong> bản RTX 5060 là ${gm} thiết kế bán trong suốt đặc trưng của dòng ${a("/msi-cyborg", "MSI Cyborg")}: Core i7-13620H 10 nhân 16 luồng, RAM 16GB, SSD 1TB, card NVIDIA GeForce RTX 5060 8GB thế hệ mới và màn 15.6 inch Full HD 144Hz. Card RTX 50 series hỗ trợ DLSS 4, cho khung hình cao trong cả game eSports lẫn game AAA. Máy đang có tại Laptop Chính Nguyễn, cửa hàng ${home()} có 4 chi nhánh.`,
    sections: [
      ["RTX 5060 8GB: card đồ họa thế hệ mới", "RTX 5060 thuộc thế hệ Blackwell, có 8GB VRAM và hỗ trợ DLSS 4 với Multi Frame Generation, giúp tăng khung hình mạnh trong các game hỗ trợ. Máy chơi mượt Valorant, CS2, Liên Minh Huyền Thoại ở khung hình rất cao; các game AAA như Cyberpunk 2077, Black Myth: Wukong chơi tốt ở Full HD thiết lập cao."],
      ["Core i7-13620H và SSD 1TB", "Core i7-13620H thế hệ 13 có 10 nhân 16 luồng, xung tối đa 4.9 GHz, đủ mạnh để vừa chơi game vừa stream, dựng video hay lập trình. SSD 1TB cho bạn cài nhiều game nặng mà không phải xóa bớt, RAM 16GB chạy 2 khe và nâng cấp được."],
      ["Thiết kế Cyborg bán trong suốt, màn 144Hz", "Cyborg 15 có phong cách khoa học viễn tưởng với các chi tiết nhựa bán trong suốt, bàn phím đèn nền, thân máy gọn hơn nhiều laptop gaming cùng tầm. Màn 15.6 inch 144Hz cho chuyển động mượt, lợi thế rõ trong game bắn súng."],
    ],
    fit: ["Game thủ muốn card RTX 50 series đời mới.", "Sinh viên IT, đồ họa cần máy vừa học vừa chơi game.", "Streamer, người dựng video ngắn cần GPU và SSD lớn.", "Người thích thiết kế laptop gaming trẻ trung, khác biệt."],
    avoid: `Ngân sách thấp hơn có ${a(S.cyborg4050, "MSI Cyborg 15 RTX 4050")} cùng thân máy. Cần card mạnh hơn thì xem ${a(S.katana4060, "MSI Katana 15 RTX 4060")}; cùng thế hệ RTX 50 có ${a(S.v16, "Asus Gaming V16 RTX 5050")} màn 16 inch. Xem thêm toàn bộ ${a("/msi", "laptop MSI")}.`,
    lead: "MSI Cyborg 15 RTX 5060 đang có tại Laptop Chính Nguyễn. Bạn ghé cửa hàng để test game trực tiếp trước khi mua:",
    faq: [
      ["RTX 5060 mạnh hơn RTX 4060 bao nhiêu?", "RTX 5060 nhỉnh hơn RTX 4060 ở hiệu năng thuần, và vượt xa trong game hỗ trợ DLSS 4 Multi Frame Generation. Cả hai đều có 8GB VRAM."],
      ["Máy có nâng cấp được không?", "RAM 2 khe nâng cấp được, ổ SSD M.2 có thể thay dung lượng lớn hơn. Kỹ thuật viên Chính Nguyễn hỗ trợ nâng cấp tại cửa hàng."],
      ["Mua máy tại Chính Nguyễn được bảo hành ra sao?", bh],
    ],
    more: `${B.topg} · ${B.gop}`,
  },

  // ───────────── Asus Gaming V16 ─────────────
  {
    slug: S.v16.slice(1), name: "Asus Gaming V16 V3607VH",
    title: "Asus Gaming V16 Core 7 240H RTX 5050 144Hz Đà Nẵng",
    desc: "Asus Gaming V16 V3607VH: Core 7 240H 10 nhân, RAM 16GB, SSD 512GB, card RTX 5050 8GB, màn 16 inch WUXGA 144Hz. Laptop gaming đời mới tại Đà Nẵng, bảo hành 12 tháng.",
    intro: `<strong>Asus Gaming V16 V3607VH</strong> là ${gm} màn lớn đời 2025 của ${a("/asus", "Asus")}: Intel Core 7 240H 10 nhân 16 luồng, RAM 16GB, SSD 512GB, card NVIDIA GeForce RTX 5050 8GB và màn 16 inch WUXGA (1920x1200) tần số quét 144Hz. Đây là lựa chọn dễ tiếp cận để lên card RTX 50 series với DLSS 4. Máy đang có tại Laptop Chính Nguyễn, cửa hàng ${home()} có 4 chi nhánh.`,
    sections: [
      ["Core 7 240H và RTX 5050 8GB", "Intel Core 7 240H có 10 nhân 16 luồng, xung tối đa 5.2 GHz, xử lý tốt lập trình, dựng video và đa nhiệm. RTX 5050 8GB thuộc thế hệ Blackwell, hỗ trợ DLSS 4 và ray tracing, chơi mượt các game eSports ở khung hình cao và game AAA ở Full HD thiết lập trung bình đến cao."],
      ["Màn 16 inch WUXGA 144Hz tỉ lệ 16:10", "Màn 16 inch tỉ lệ 16:10 cao hơn màn 15.6 inch truyền thống, nhìn được nhiều nội dung hơn khi học, làm việc. Tần số quét 144Hz cho hình ảnh chuyển động mượt khi chơi game."],
      ["Thiết kế gọn cho laptop gaming màn lớn", "V16 có ngoại hình tối giản, không quá hầm hố nên dễ mang đi học, đi làm. Bàn phím có cụm số riêng tiện nhập liệu, đủ cổng USB-A, USB-C và HDMI để gắn màn hình rời."],
    ],
    fit: ["Sinh viên muốn laptop gaming đời mới, màn lớn để học và chơi game.", "Người làm đồ họa 2D, dựng video ngắn.", "Game thủ muốn trải nghiệm DLSS 4 với ngân sách vừa phải."],
    avoid: `Cùng CPU và card có ${a(S.aurora, "Dell Alienware 16 Aurora RTX 5050")} SSD 1TB. Cần card mạnh hơn thì xem ${a(S.cyborg5060, "MSI Cyborg 15 RTX 5060")}; muốn màn QHD 165Hz có ${a(S.katanaHx, "MSI Katana 15 HX RTX 5050")}. Xem thêm toàn bộ ${a("/asus", "laptop Asus")}.`,
    lead: "Asus Gaming V16 đang có tại Laptop Chính Nguyễn. Bạn ghé cửa hàng để xem màn 16 inch và test game:",
    faq: [
      ["Core 7 240H là chip thế hệ nào?", "Core 7 240H thuộc dòng Intel Core 200H series ra mắt năm 2025, có 10 nhân 16 luồng, hiệu năng tương đương hoặc nhỉnh hơn Core i7-13620H."],
      ["RTX 5050 chơi game AAA được không?", "Được, ở Full HD thiết lập trung bình đến cao. Với game hỗ trợ DLSS 4, khung hình tăng rõ rệt."],
      ["Mua máy tại Chính Nguyễn được bảo hành ra sao?", bh],
    ],
    more: `${B.topg} · ${B.gop}`,
  },

  // ───────────── Lenovo LOQ 15IAX9E ─────────────
  {
    slug: S.loq9e.slice(1), name: "Lenovo LOQ 15IAX9E",
    title: "Lenovo LOQ 15IAX9E i5-12450HX RTX 2050 144Hz Đà Nẵng",
    desc: "Lenovo LOQ 15IAX9E: Core i5-12450HX 8 nhân, RAM 12GB, SSD 512GB, RTX 2050 4GB, màn 15.6 inch FHD 144Hz. Laptop gaming giá mềm tại Đà Nẵng, bảo hành 12 tháng.",
    intro: `<strong>Lenovo LOQ 15IAX9E</strong> là ${gm} giá mềm của dòng ${a("/lenovo-loq", "Lenovo LOQ")}: Core i5-12450HX 8 nhân 12 luồng, RAM 12GB, SSD 512GB, card RTX 2050 4GB và màn 15.6 inch Full HD 144Hz. Máy hợp với học sinh, sinh viên cần một chiếc laptop vừa học vừa chơi game eSports. Máy đang có tại Laptop Chính Nguyễn, cửa hàng ${home()} có 4 chi nhánh.`,
    sections: [
      ["Core i5-12450HX và RTX 2050", "Core i5-12450HX thuộc dòng HX, có 8 nhân 12 luồng, xung tối đa 4.4 GHz, xử lý tốt học tập, lập trình và chỉnh ảnh. RTX 2050 4GB chơi mượt Liên Minh Huyền Thoại, Valorant, CS2, FC Online ở Full HD; game nặng hơn nên để thiết lập thấp đến trung bình."],
      ["Màn 15.6 inch 144Hz, tản nhiệt tốt", "Màn 144Hz cho chuyển động mượt hơn hẳn màn 60Hz. LOQ thừa hưởng thiết kế tản nhiệt từ dòng Legion, giữ máy mát và ổn định khi chơi game lâu."],
      ["Nâng cấp dễ", "RAM 12GB dạng khe cắm có thể nâng lên 16GB hoặc 32GB, máy có khe SSD M.2 để thay ổ lớn hơn. Đây là ưu điểm lớn so với nhiều laptop cùng tầm giá."],
    ],
    fit: ["Học sinh, sinh viên cần laptop gaming đầu tiên.", "Người chơi game eSports là chính.", "Người muốn mua máy giá mềm rồi nâng cấp RAM sau."],
    avoid: `Cần card mạnh hơn cho game AAA thì xem ${a(S.loq3050, "Lenovo LOQ 15IAX9I RTX 3050 6GB")} hoặc ${a(S.victus15, "HP Victus 15 RTX 3050 6GB")}. Ở hãng khác có ${a(S.nitroV, "Acer Nitro V 15 RTX 2050")}. Xem thêm toàn bộ ${a("/lenovo-loq", "Lenovo LOQ")}.`,
    lead: "Lenovo LOQ 15IAX9E đang có tại Laptop Chính Nguyễn. Bạn ghé cửa hàng để test game và kiểm tra máy:",
    faq: [
      ["RTX 2050 chơi được game gì?", "Chơi mượt game eSports ở Full HD. Game AAA chơi được ở thiết lập thấp, có DLSS hỗ trợ tăng khung hình."],
      ["RAM 12GB có đủ không?", "Đủ cho học tập và game eSports. Nếu chơi game nặng hoặc làm đồ họa, nên nâng lên 16GB; kỹ thuật viên Chính Nguyễn hỗ trợ nâng cấp tại cửa hàng."],
      ["Mua máy tại Chính Nguyễn được bảo hành ra sao?", bh],
    ],
    more: `${B.sv15} · ${B.topg}`,
  },

  // ───────────── Lenovo IdeaPad Slim 3 16IRH10 ─────────────
  {
    slug: S.slim3_16.slice(1), name: "Lenovo IdeaPad Slim 3 16IRH10",
    title: "Lenovo IdeaPad Slim 3 16IRH10 i7-13620H 16 inch Đà Nẵng",
    desc: "Lenovo IdeaPad Slim 3 16IRH10: Core i7-13620H 10 nhân, RAM 16GB, SSD 512GB, màn 16 inch WUXGA. Laptop mỏng nhẹ màn lớn tại Đà Nẵng, máy đẹp, còn bảo hành hãng.",
    intro: `<strong>Lenovo IdeaPad Slim 3 16IRH10</strong> là ${vp} màn lớn đời 2025 của dòng ${a("/lenovo-ideapad", "Lenovo IdeaPad")}: Core i7-13620H 10 nhân 16 luồng, RAM 16GB, SSD 512GB và màn 16 inch WUXGA (1920x1200). Máy rất đẹp và còn bảo hành hãng đến 3/2027. Máy đang có tại Laptop Chính Nguyễn, cửa hàng ${home()} có 4 chi nhánh.`,
    sections: [
      ["Core i7-13620H: hiệu năng dòng H trong thân máy mỏng", "Core i7-13620H có 10 nhân 16 luồng, xung tối đa 4.9 GHz, mạnh hơn hẳn chip dòng U thường gặp ở laptop văn phòng. Máy xử lý mượt Excel dữ liệu lớn, lập trình, Photoshop, dựng video nhẹ và mở nhiều tab trình duyệt cùng lúc."],
      ["Màn 16 inch tỉ lệ 16:10", "Màn 16 inch WUXGA cao hơn màn 15.6 inch truyền thống, hiển thị nhiều dòng hơn khi làm bảng tính, đọc tài liệu và chia đôi cửa sổ. Rất hợp với người làm kế toán, văn phòng và sinh viên."],
      ["Mỏng nhẹ, còn bảo hành hãng", "Thân máy mỏng gọn, vỏ màu xám thanh lịch, bàn phím có cụm số riêng. Máy còn bảo hành chính hãng Lenovo đến 3/2027, cộng thêm bảo hành của Chính Nguyễn."],
    ],
    fit: ["Nhân viên văn phòng, kế toán cần màn lớn và cụm phím số.", "Sinh viên kinh tế, IT cần CPU mạnh.", "Người muốn máy gần như mới, còn bảo hành hãng."],
    avoid: `Thích màn 15.6 inch gọn hơn có ${a(S.slim3_15, "Lenovo IdeaPad Slim 3 15IRH8 i7-13620H")}. Cần card rời để chơi game thì xem ${a(S.loq9e, "Lenovo LOQ 15IAX9E RTX 2050")}; cần SSD 1TB có ${a(S.modern15, "MSI Modern 15 i7-13700H")}. Xem thêm toàn bộ ${a("/lenovo", "laptop Lenovo")}.`,
    lead: "Lenovo IdeaPad Slim 3 16IRH10 đang có tại Laptop Chính Nguyễn. Bạn ghé cửa hàng để xem máy thực tế:",
    faq: [
      ["Máy còn bảo hành hãng không?", "Còn, bảo hành chính hãng Lenovo đến 3/2027. Ngoài ra Chính Nguyễn bảo hành 12 tháng và dùng thử 15 ngày."],
      ["Máy có chơi game được không?", "Máy dùng card tích hợp, chơi được game nhẹ như Liên Minh Huyền Thoại ở thiết lập thấp. Nếu chơi game nhiều, nên chọn laptop có card rời."],
      ["Mua máy tại Chính Nguyễn được bảo hành ra sao?", bh],
    ],
    more: `${B.i5i7} · ${B.sv15}`,
  },

  // ───────────── ThinkPad T14s Gen 3 ─────────────
  {
    slug: S.t14sg3.slice(1), name: "Lenovo ThinkPad T14s Gen 3",
    title: "ThinkPad T14s Gen 3 i7-1260P 16GB 512GB vỏ nhôm Đà Nẵng",
    desc: "Lenovo ThinkPad T14s Gen 3: Core i7-1260P 12 nhân, RAM 16GB, SSD 512GB, màn 14 inch FHD+ 16:10, vỏ nhôm mỏng nhẹ. Laptop doanh nhân cũ tại Đà Nẵng, bảo hành 12 tháng.",
    intro: `<strong>Lenovo ThinkPad T14s Gen 3</strong> là ${vp} doanh nhân mỏng nhẹ của dòng ${tp}: Core i7-1260P 12 nhân 16 luồng, RAM 16GB, SSD 512GB, màn 14 inch FHD+ tỉ lệ 16:10 và vỏ nhôm. Máy chỉ khoảng 1.2 kg, bền bỉ đúng chất ThinkPad. Máy đang có tại Laptop Chính Nguyễn, cửa hàng ${home()} có 4 chi nhánh.`,
    sections: [
      ["Core i7-1260P thế hệ 12", "Core i7-1260P có 12 nhân 16 luồng, xung tối đa 4.7 GHz, card Iris Xe. Máy xử lý mượt Office, Excel dữ liệu lớn, họp online, lập trình và chỉnh ảnh cơ bản, đa nhiệm nhiều ứng dụng không bị chậm."],
      ["Vỏ nhôm mỏng nhẹ, màn 16:10", "Bản T14s Gen 3 dùng vỏ nhôm, mỏng và nhẹ hơn ThinkPad T14 thường, rất tiện mang đi công tác. Màn 14 inch FHD+ (1920x1200) tỉ lệ 16:10 cao hơn màn 16:9, đọc tài liệu và làm bảng tính thoải mái hơn."],
      ["Bàn phím ThinkPad, bảo mật doanh nghiệp", "Bàn phím ThinkPad nổi tiếng gõ êm, hành trình phím sâu, có TrackPoint. Máy có cảm biến vân tay, camera có nắp che, 2 cổng Thunderbolt 4, USB-A và HDMI."],
    ],
    fit: ["Doanh nhân, nhân viên hay đi công tác.", "Lập trình viên cần bàn phím tốt và máy nhẹ.", "Người muốn ThinkPad đời mới, vỏ nhôm sang trọng."],
    avoid: `Cùng CPU nhưng bản vỏ nhựa, có tùy chọn RAM lớn là ${a(S.t14g3, "ThinkPad T14 Gen 3 i7-1260P")}. Ngân sách thấp hơn có ${a(S.t14sg2, "ThinkPad T14s Gen 2 i7-1185G7")}; cao cấp hơn có ${a(S.x1c10, "ThinkPad X1 Carbon Gen 10")}. Xem thêm toàn bộ ${a("/lenovo-thinkpad", "ThinkPad")}.`,
    lead: "Lenovo ThinkPad T14s Gen 3 đang có tại Laptop Chính Nguyễn. Bạn ghé cửa hàng để cầm thử độ nhẹ và gõ thử bàn phím:",
    faq: [
      ["T14s Gen 3 khác T14 Gen 3 thế nào?", "T14s mỏng và nhẹ hơn, vỏ nhôm, nhưng RAM hàn trên bo mạch không nâng được. T14 dày hơn một chút nhưng có khe RAM để nâng cấp."],
      ["RAM 16GB có nâng được không?", "Không, RAM của T14s Gen 3 hàn sẵn. 16GB đủ dùng thoải mái cho văn phòng, lập trình và đa nhiệm."],
      ["Mua máy tại Chính Nguyễn được bảo hành ra sao?", bh],
    ],
    more: `${B.i5i7} · ${B.check}`,
  },

  // ───────────── ThinkPad T14s Gen 1 ─────────────
  {
    slug: S.t14sg1.slice(1), name: "Lenovo ThinkPad T14s Gen 1",
    title: "ThinkPad T14s Gen 1 i7-10610U 16GB 512GB giá rẻ Đà Nẵng",
    desc: "Lenovo ThinkPad T14s Gen 1: Core i7-10610U, RAM 16GB, SSD 512GB, màn 14 inch FHD, mỏng nhẹ. Laptop văn phòng cũ dưới 10 triệu tại Đà Nẵng, bảo hành 12 tháng.",
    intro: `<strong>Lenovo ThinkPad T14s Gen 1</strong> là ${vp} mỏng nhẹ dưới 10 triệu của dòng ${tp}: Core i7-10610U 4 nhân 8 luồng, RAM 16GB, SSD 512GB và màn 14 inch Full HD. Với RAM 16GB và SSD 512GB, máy dư sức cho học tập và công việc văn phòng. Máy đang có tại Laptop Chính Nguyễn, cửa hàng ${home()} có 4 chi nhánh.`,
    sections: [
      ["Core i7-10610U, RAM 16GB", "Core i7-10610U thế hệ 10 có 4 nhân 8 luồng, xung tối đa 4.9 GHz, hỗ trợ vPro. Kết hợp RAM 16GB, máy chạy mượt Word, Excel, PowerPoint, Zoom, Teams và mở nhiều tab trình duyệt cùng lúc."],
      ["Mỏng nhẹ, bền bỉ", "T14s Gen 1 nặng khoảng 1.3 kg, mỏng gọn dễ cho vào balo. Máy đạt tiêu chuẩn độ bền quân đội MIL-STD-810G như các ThinkPad khác."],
      ["Bàn phím tốt, đủ cổng", "Bàn phím ThinkPad gõ êm, có đèn nền và TrackPoint. Máy có USB-C, USB-A, HDMI và cảm biến vân tay để đăng nhập nhanh."],
    ],
    fit: ["Sinh viên cần laptop bền, nhẹ, giá dưới 10 triệu.", "Nhân viên văn phòng, kế toán.", "Người cần máy phụ mang đi công tác."],
    avoid: `Cùng CPU nhưng có màn cảm ứng là ${a(S.t14g1t, "ThinkPad T14 Gen 1 i7-10610U cảm ứng")}. Muốn CPU mạnh hơn có ${a(S.t14g1r7, "ThinkPad T14 Gen 1 Ryzen 7 Pro 4750U")} hoặc ${a(S.t14sg2, "ThinkPad T14s Gen 2")}. Xem thêm toàn bộ ${a("/lenovo-thinkpad", "ThinkPad")}.`,
    lead: "Lenovo ThinkPad T14s Gen 1 đang có tại Laptop Chính Nguyễn. Bạn ghé cửa hàng để xem máy thực tế:",
    faq: [
      ["Máy có nâng RAM được không?", "RAM của T14s Gen 1 hàn sẵn, nhưng 16GB đã đủ dùng lâu dài cho văn phòng và học tập."],
      ["Pin dùng được bao lâu?", "Tùy tình trạng pin từng máy và tác vụ. Kỹ thuật viên sẽ đo độ chai pin cho bạn xem trước khi mua."],
      ["Mua máy tại Chính Nguyễn được bảo hành ra sao?", bh],
    ],
    more: `${B.u10} · ${B.sv}`,
  },

  // ───────────── ThinkPad T14 Gen 1 i7 cảm ứng ─────────────
  {
    slug: S.t14g1t.slice(1), name: "Lenovo ThinkPad T14 Gen 1 i7 cảm ứng",
    title: "ThinkPad T14 Gen 1 i7-10610U 16GB màn cảm ứng Đà Nẵng",
    desc: "Lenovo ThinkPad T14 Gen 1: Core i7-10610U, RAM 16GB, SSD 256GB, màn 14 inch FHD cảm ứng. Laptop văn phòng cũ dưới 10 triệu tại Đà Nẵng, bảo hành 12 tháng.",
    intro: `<strong>Lenovo ThinkPad T14 Gen 1</strong> bản màn cảm ứng là ${vp} bền bỉ của dòng ${tp}: Core i7-10610U 4 nhân 8 luồng, RAM 16GB, SSD 256GB và màn 14 inch Full HD cảm ứng. Màn cảm ứng giúp thao tác nhanh khi thuyết trình, ký tài liệu hay đọc file PDF. Máy đang có tại Laptop Chính Nguyễn, cửa hàng ${home()} có 4 chi nhánh.`,
    sections: [
      ["Core i7-10610U, RAM 16GB", "Core i7-10610U thế hệ 10 có 4 nhân 8 luồng, xung tối đa 4.9 GHz, hỗ trợ vPro. RAM 16GB giúp máy đa nhiệm mượt với Office, trình duyệt và họp online."],
      ["Màn 14 inch Full HD cảm ứng", "Màn cảm ứng cho phép chạm, vuốt, phóng to trực tiếp, tiện khi duyệt web, xem tài liệu và thuyết trình. Độ phân giải Full HD hiển thị sắc nét."],
      ["Bền, dễ nâng cấp", "T14 Gen 1 có 1 khe RAM để nâng thêm và khe SSD M.2 để thay ổ lớn hơn. Bàn phím ThinkPad gõ êm, có TrackPoint, đủ cổng USB-A, USB-C, HDMI và LAN."],
    ],
    fit: ["Nhân viên văn phòng hay thuyết trình.", "Sinh viên cần máy bền, giá dưới 10 triệu.", "Người thích thao tác cảm ứng."],
    avoid: `Muốn SSD 512GB và máy mỏng hơn có ${a(S.t14sg1, "ThinkPad T14s Gen 1 i7-10610U")}. CPU mạnh hơn có ${a(S.t14g1r7, "ThinkPad T14 Gen 1 Ryzen 7 Pro 4750U")} hoặc ${a(S.t14g2, "ThinkPad T14 Gen 2 i7-1165G7")}. Xem thêm toàn bộ ${a("/lenovo-thinkpad", "ThinkPad")}.`,
    lead: "Lenovo ThinkPad T14 Gen 1 cảm ứng đang có tại Laptop Chính Nguyễn. Bạn ghé cửa hàng để thử màn cảm ứng:",
    faq: [
      ["SSD 256GB có đủ không?", "Đủ cho văn phòng và học tập. Nếu cần lưu nhiều, có thể nâng SSD lớn hơn ngay tại cửa hàng."],
      ["Máy có nâng RAM được không?", "Có. T14 Gen 1 có 1 khe RAM trống để nâng thêm dung lượng."],
      ["Mua máy tại Chính Nguyễn được bảo hành ra sao?", bh],
    ],
    more: `${B.u10} · ${B.check}`,
  },

  // ───────────── ThinkPad T14 Gen 1 Ryzen 7 Pro ─────────────
  {
    slug: S.t14g1r7.slice(1), name: "Lenovo ThinkPad T14 Gen 1 Ryzen 7 Pro 4750U",
    title: "ThinkPad T14 Gen 1 Ryzen 7 Pro 4750U 16GB 512GB Đà Nẵng",
    desc: "Lenovo ThinkPad T14 Gen 1 AMD: Ryzen 7 Pro 4750U 8 nhân 16 luồng, RAM 16GB, SSD 512GB, màn 14 inch FHD. Laptop văn phòng mạnh, giá tốt tại Đà Nẵng, bảo hành 12 tháng.",
    intro: `<strong>Lenovo ThinkPad T14 Gen 1</strong> bản AMD là ${vp} mạnh trong tầm giá của dòng ${tp}: Ryzen 7 Pro 4750U 8 nhân 16 luồng, RAM 16GB, SSD 512GB và màn 14 inch Full HD. Số nhân gấp đôi các chip Intel dòng U cùng đời, rất hợp người cần đa nhiệm nặng. Máy đang có tại Laptop Chính Nguyễn, cửa hàng ${home()} có 4 chi nhánh.`,
    sections: [
      ["Ryzen 7 Pro 4750U: 8 nhân 16 luồng", "Ryzen 7 Pro 4750U có 8 nhân 16 luồng, xung tối đa 4.1 GHz, card Radeon tích hợp. Máy xử lý tốt Excel dữ liệu lớn, lập trình, chạy máy ảo và chỉnh ảnh, đa nhiệm nhiều ứng dụng mượt mà."],
      ["RAM 16GB, SSD 512GB", "Cấu hình RAM 16GB và SSD 512GB đủ dùng lâu dài. T14 Gen 1 AMD có khe RAM để nâng thêm khi cần."],
      ["Bền bỉ chuẩn ThinkPad", "Bàn phím ThinkPad gõ êm, có TrackPoint, máy đạt tiêu chuẩn độ bền quân đội. Đủ cổng USB-A, USB-C, HDMI và LAN cho văn phòng."],
    ],
    fit: ["Lập trình viên, kế toán cần CPU nhiều nhân.", "Sinh viên IT cần chạy máy ảo.", "Người cần ThinkPad mạnh với giá hợp lý."],
    avoid: `Thích chip Intel và màn cảm ứng có ${a(S.t14g1t, "ThinkPad T14 Gen 1 i7-10610U cảm ứng")}. Đời mới hơn có ${a(S.t14g2, "ThinkPad T14 Gen 2 i7-1165G7")} hoặc ${a(S.t14g3, "ThinkPad T14 Gen 3 i7-1260P")}. Xem thêm toàn bộ ${a("/lenovo-thinkpad", "ThinkPad")}.`,
    lead: "Lenovo ThinkPad T14 Gen 1 Ryzen 7 Pro đang có tại Laptop Chính Nguyễn. Bạn ghé cửa hàng để xem máy thực tế:",
    faq: [
      ["Ryzen 7 Pro 4750U so với Core i7-10610U thế nào?", "Ryzen 7 Pro 4750U có 8 nhân 16 luồng, gấp đôi i7-10610U, nên mạnh hơn rõ ở tác vụ đa nhân như biên dịch code, render và chạy máy ảo."],
      ["Máy có nâng RAM được không?", "Có, máy có khe RAM để nâng thêm. Kỹ thuật viên Chính Nguyễn hỗ trợ tại cửa hàng."],
      ["Mua máy tại Chính Nguyễn được bảo hành ra sao?", bh],
    ],
    more: `${B.i5i7} · ${B.check}`,
  },

  // ───────────── ThinkPad T14 Gen 2 ─────────────
  {
    slug: S.t14g2.slice(1), name: "Lenovo ThinkPad T14 Gen 2",
    title: "ThinkPad T14 Gen 2 i7-1165G7 8GB 512GB giá rẻ Đà Nẵng",
    desc: "Lenovo ThinkPad T14 Gen 2: Core i7-1165G7, RAM 8GB, SSD 512GB, màn 14 inch FHD. Laptop văn phòng cũ dưới 10 triệu tại Đà Nẵng, bảo hành 12 tháng.",
    intro: `<strong>Lenovo ThinkPad T14 Gen 2</strong> là ${vp} bền bỉ giá dưới 10 triệu của dòng ${tp}: Core i7-1165G7 4 nhân 8 luồng, RAM 8GB, SSD 512GB và màn 14 inch Full HD. Máy có cổng Thunderbolt 4 và dễ nâng cấp RAM. Máy đang có tại Laptop Chính Nguyễn, cửa hàng ${home()} có 4 chi nhánh.`,
    sections: [
      ["Core i7-1165G7 thế hệ 11", "Core i7-1165G7 có 4 nhân 8 luồng, xung tối đa 4.7 GHz, card Iris Xe mạnh hơn hẳn card Intel UHD đời trước. Máy chạy mượt Office, họp online, chỉnh ảnh cơ bản và xem phim 4K."],
      ["Dễ nâng cấp RAM", "T14 Gen 2 có 1 khe RAM trống, nâng từ 8GB lên 16GB hoặc hơn rất đơn giản và tiết kiệm. SSD 512GB đủ rộng để lưu tài liệu và phần mềm."],
      ["Thunderbolt 4, bàn phím ThinkPad", "Máy có Thunderbolt 4 để gắn dock, màn hình rời, cùng USB-A, HDMI và LAN. Bàn phím ThinkPad gõ êm, có TrackPoint và cảm biến vân tay."],
    ],
    fit: ["Sinh viên, nhân viên văn phòng cần máy bền dưới 10 triệu.", "Người muốn mua giá rẻ rồi nâng RAM sau.", "Người cần cổng Thunderbolt để gắn dock."],
    avoid: `Muốn sẵn RAM 16GB có ${a(S.t14sg1, "ThinkPad T14s Gen 1 i7-10610U")} hoặc ${a(S.t14g1r7, "ThinkPad T14 Gen 1 Ryzen 7 Pro")}. Ở hãng khác có ${a(S.hp840g8, "HP EliteBook 840 G8")}. Xem thêm toàn bộ ${a("/lenovo-thinkpad", "ThinkPad")}.`,
    lead: "Lenovo ThinkPad T14 Gen 2 đang có tại Laptop Chính Nguyễn. Bạn ghé cửa hàng để xem máy thực tế:",
    faq: [
      ["RAM 8GB có đủ không?", "Đủ cho văn phòng cơ bản. Nếu hay mở nhiều tab hoặc làm việc nặng, nên nâng lên 16GB; Chính Nguyễn hỗ trợ nâng cấp tại cửa hàng."],
      ["Máy có Thunderbolt không?", "Có, T14 Gen 2 bản Intel có cổng Thunderbolt 4."],
      ["Mua máy tại Chính Nguyễn được bảo hành ra sao?", bh],
    ],
    more: `${B.u10} · ${B.i5i7}`,
  },

  // ───────────── HP ZBook 14u G5 ─────────────
  {
    slug: S.zbook14u.slice(1), name: "HP ZBook 14u G5",
    title: "HP ZBook 14u G5 i7-8850U 8GB 256GB giá rẻ Đà Nẵng",
    desc: "HP ZBook 14u G5: Core i7-8850U, RAM 8GB, SSD 256GB, màn 14 inch FHD, vỏ nhôm bền bỉ. Laptop văn phòng cũ dưới 8 triệu tại Đà Nẵng, bảo hành 12 tháng.",
    intro: `<strong>HP ZBook 14u G5</strong> là máy trạm di động mỏng nhẹ của ${a("/hp", "HP")}: Core i7-8850U 4 nhân 8 luồng, RAM 8GB, SSD 256GB và màn 14 inch Full HD, vỏ nhôm chắc chắn. Với giá dưới 8 triệu, đây là ${vp} bền và đáng tiền cho học sinh, sinh viên. Máy đang có tại Laptop Chính Nguyễn, cửa hàng ${home()} có 4 chi nhánh.`,
    sections: [
      ["Core i7-8850U thế hệ 8", "Core i7-8850U có 4 nhân 8 luồng, xung tối đa 4.0 GHz. Máy chạy mượt Word, Excel, PowerPoint, học online và lướt web."],
      ["Vỏ nhôm, chuẩn bền dòng ZBook", "ZBook là dòng máy trạm của HP, được thử nghiệm độ bền theo tiêu chuẩn quân đội. Vỏ nhôm cứng cáp, bàn phím gõ êm có đèn nền."],
      ["Dễ nâng cấp", "Máy dùng RAM dạng khe cắm, có thể nâng lên 16GB trở lên; SSD M.2 thay được dung lượng lớn hơn. Đủ cổng USB-A, USB-C, HDMI và LAN."],
    ],
    fit: ["Học sinh, sinh viên cần laptop bền giá dưới 8 triệu.", "Nhân viên văn phòng dùng Office, email.", "Người cần máy phụ chắc chắn."],
    avoid: `Cùng CPU và cấu hình có ${a(S.hp840g5, "HP EliteBook 840 G5/G6 i7-8850U")}. Muốn máy đời mới hơn có ${a(S.t14g2, "ThinkPad T14 Gen 2 i7-1165G7")}; nhỏ gọn hơn có ${a(S.lat7390, "Dell Latitude 7390")}. Xem thêm toàn bộ ${a("/hp", "laptop HP")}.`,
    lead: "HP ZBook 14u G5 đang có tại Laptop Chính Nguyễn. Bạn ghé cửa hàng để xem máy thực tế:",
    faq: [
      ["ZBook 14u G5 có phải máy trạm không?", "Đúng, ZBook là dòng máy trạm của HP. Bản 14u dùng chip tiết kiệm điện dòng U nên mỏng nhẹ, hợp văn phòng hơn là đồ họa nặng."],
      ["Máy có nâng RAM được không?", "Có, máy dùng RAM khe cắm. Kỹ thuật viên Chính Nguyễn hỗ trợ nâng cấp tại cửa hàng."],
      ["Mua máy tại Chính Nguyễn được bảo hành ra sao?", bh],
    ],
    more: `${B.u10} · ${B.sv}`,
  },

  // ───────────── Lenovo ThinkBook 13s G2 ─────────────
  {
    slug: S.tb13s.slice(1), name: "Lenovo ThinkBook 13s G2",
    title: "Lenovo ThinkBook 13s G2 i5-1135G7 vỏ nhôm Đà Nẵng",
    desc: "Lenovo ThinkBook 13s G2: Core i5-1135G7, RAM 8GB, SSD 256GB, màn 13.3 inch FHD, vỏ nhôm mỏng nhẹ. Laptop văn phòng cũ dưới 10 triệu tại Đà Nẵng, bảo hành 12 tháng.",
    intro: `<strong>Lenovo ThinkBook 13s G2</strong> là ${vp} 13.3 inch mỏng nhẹ của dòng ${a("/lenovo-thinkbook", "Lenovo ThinkBook")}: Core i5-1135G7 4 nhân 8 luồng, RAM 8GB, SSD 256GB và màn 13.3 inch Full HD, vỏ nhôm. Máy nhỏ gọn, sang trọng, rất tiện mang theo mỗi ngày. Máy đang có tại Laptop Chính Nguyễn, cửa hàng ${home()} có 4 chi nhánh.`,
    sections: [
      ["Core i5-1135G7 và card Iris Xe", "Core i5-1135G7 thế hệ 11 có 4 nhân 8 luồng, xung tối đa 4.2 GHz, card Iris Xe. Máy chạy mượt Office, học online, Canva, chỉnh ảnh nhẹ."],
      ["Vỏ nhôm 13.3 inch nhỏ gọn", "Thân máy bằng nhôm, nặng khoảng 1.3 kg, mỏng gọn dễ cho vào túi xách. Thiết kế thanh lịch hợp cả sinh viên lẫn người đi làm."],
      ["Tiện ích văn phòng", "Máy có cảm biến vân tay ở nút nguồn, bàn phím đèn nền, cổng Thunderbolt 4, USB-A và HDMI."],
    ],
    fit: ["Sinh viên cần laptop nhỏ gọn, đẹp.", "Nhân viên văn phòng hay di chuyển.", "Người muốn máy vỏ nhôm giá dưới 10 triệu."],
    avoid: `Cùng CPU, cỡ 13.3 inch có ${a(S.lat3320, "Dell Latitude 3320 i5-1135G7")}; cao cấp hơn có ${a(S.xps9300, "Dell XPS 13 9300")}. Muốn màn 14 inch và RAM 16GB có ${a(S.hp840g8, "HP EliteBook 840 G8")}. Xem thêm toàn bộ ${a("/lenovo", "laptop Lenovo")}.`,
    lead: "Lenovo ThinkBook 13s G2 đang có tại Laptop Chính Nguyễn. Bạn ghé cửa hàng để cầm thử máy:",
    faq: [
      ["Máy có nâng RAM được không?", "RAM của ThinkBook 13s G2 hàn sẵn, không nâng được. 8GB đủ cho Office và học tập."],
      ["ThinkBook khác ThinkPad thế nào?", "ThinkBook là dòng văn phòng cho doanh nghiệp vừa và nhỏ, thiết kế trẻ trung, vỏ nhôm; ThinkPad thiên về độ bền và bàn phím có TrackPoint."],
      ["Mua máy tại Chính Nguyễn được bảo hành ra sao?", bh],
    ],
    more: `${B.u10} · ${B.sv}`,
  },
  // ───────────── Dell Precision 5760 ─────────────
  {
    slug: S.m5760.slice(1), name: "Dell Precision 5760",
    title: "Dell Precision 5760 i9-11950H 32GB 1TB RTX A3000 Đà Nẵng",
    desc: "Dell Precision 5760: Core i9-11950H 8 nhân, RAM 32GB, SSD 1TB, card RTX A3000 6GB, màn 17 inch FHD IPS, vỏ nhôm mỏng. Máy trạm 17 inch cũ tại Đà Nẵng, bảo hành 12 tháng.",
    intro: `<strong>Dell Precision 5760</strong> là ${a("/may-tram", "máy trạm")} 17 inch mỏng nhẹ của dòng ${a("/dell-precision", "Dell Precision")}: Core i9-11950H 8 nhân 16 luồng, RAM 32GB, SSD 1TB, card đồ họa chuyên dụng NVIDIA RTX A3000 6GB và màn 17 inch Full HD IPS. Máy dùng chung thiết kế vỏ nhôm với Dell XPS 17, mạnh như máy trạm mà vẫn gọn gàng. Máy đang có tại Laptop Chính Nguyễn, cửa hàng ${home()} có 4 chi nhánh.`,
    sections: [
      ["Core i9-11950H và RAM 32GB", "Core i9-11950H thế hệ 11 có 8 nhân 16 luồng, xung tối đa 5.0 GHz, hỗ trợ vPro. RAM 32GB đủ cho AutoCAD, Revit, SolidWorks, 3ds Max và dựng video cùng lúc nhiều phần mềm; SSD 1TB lưu thoải mái dự án lớn."],
      ["RTX A3000 6GB: card máy trạm tầm cao", "NVIDIA RTX A3000 là card chuyên nghiệp dòng Ampere, 6GB VRAM, có driver chứng nhận cho phần mềm CAD, BIM và dựng hình. Card hỗ trợ ray tracing, render bằng GPU (V-Ray, Enscape, Lumion) nhanh và ổn định khi chạy lâu."],
      ["Màn 17 inch, vỏ nhôm mỏng", "Màn 17 inch rộng rãi, nhìn được nhiều bản vẽ và timeline. Thân máy nhôm viền màn hình mỏng nên kích thước gọn gần bằng laptop 15.6 inch, có nhiều cổng Thunderbolt 4."],
    ],
    fit: ["Kiến trúc sư, kỹ sư dùng Revit, SolidWorks, Lumion.", "Người dựng hình 3D, render bằng GPU.", "Người cần màn hình lớn mà máy vẫn gọn đẹp."],
    avoid: `Cùng thiết kế nhưng thiên về giải trí có ${a(S.xps17, "Dell XPS 17 9710")}. Màn 15.6 inch 4K có ${a(S.m5560i9, "Dell Precision 5560 i9-11950H RTX A2000")}; cần máy trạm 17 inch dày, dễ nâng cấp hơn có ${a(S.m7760, "Dell Precision 7760")}. Xem thêm toàn bộ ${a("/may-tram", "máy trạm")}.`,
    lead: "Dell Precision 5760 đang có tại Laptop Chính Nguyễn. Bạn ghé cửa hàng để chạy thử phần mềm mình hay dùng:",
    faq: [
      ["RTX A3000 khác card gaming thế nào?", "RTX A3000 có driver chứng nhận cho phần mềm kỹ thuật, chạy ổn định và chính xác hơn trong CAD/BIM. Card vẫn chơi được game nhưng không tối ưu bằng card GeForce."],
      ["Máy có nâng cấp được không?", "Precision 5760 có 2 khe RAM và 2 khe SSD M.2, nâng cấp dễ dàng. Kỹ thuật viên Chính Nguyễn hỗ trợ tại cửa hàng."],
      ["Mua máy tại Chính Nguyễn được bảo hành ra sao?", bh],
    ],
    more: `${B.tram} · ${B.render}`,
  },

  // ───────────── ThinkPad X1 Extreme Gen 4 i7 ─────────────
  {
    slug: S.x1e4i7.slice(1), name: "Lenovo ThinkPad X1 Extreme Gen 4 i7",
    title: "ThinkPad X1 Extreme Gen 4 i7-11850H 24GB 1TB RTX 3050Ti",
    desc: "Lenovo ThinkPad X1 Extreme Gen 4: Core i7-11850H 8 nhân, RAM 24GB, SSD 1TB, RTX 3050Ti 4GB, màn 16 inch 2.5K 16:10. ThinkPad cao cấp cũ tại Đà Nẵng, bảo hành 12 tháng.",
    intro: `<strong>Lenovo ThinkPad X1 Extreme Gen 4</strong> là ${tp} cao cấp mạnh nhất dòng X1: Core i7-11850H 8 nhân 16 luồng, RAM 24GB, SSD 1TB, card RTX 3050Ti 4GB và màn 16 inch 2.5K tỉ lệ 16:10. Máy kết hợp độ bền, bàn phím ThinkPad với hiệu năng đủ cho đồ họa và lập trình nặng. Máy đang có tại Laptop Chính Nguyễn, cửa hàng ${home()} có 4 chi nhánh.`,
    sections: [
      ["Core i7-11850H, RAM 24GB, SSD 1TB", "Core i7-11850H có 8 nhân 16 luồng, xung tối đa 4.8 GHz, hỗ trợ vPro. RAM 24GB và SSD 1TB cho phép mở nhiều phần mềm nặng cùng lúc, chạy máy ảo, Docker hay dựng video mà không phải lo thiếu dung lượng."],
      ["RTX 3050Ti 4GB", "Card RTX 3050Ti xử lý tốt Photoshop, Premiere, Lightroom, AutoCAD 2D/3D cơ bản và chơi được nhiều game ở Full HD. Đây là cấu hình cân bằng giữa hiệu năng và thời lượng pin."],
      ["Màn 16 inch 2.5K, vỏ nhôm và carbon", "Màn 16 inch 2560x1600 tỉ lệ 16:10 sắc nét, rộng rãi. Thân máy làm từ nhôm và sợi carbon, nặng khoảng 1.8 kg, có 2 cổng Thunderbolt 4, USB-A, HDMI và khe thẻ SD."],
    ],
    fit: ["Lập trình viên, kỹ sư cần RAM lớn và SSD 1TB.", "Người làm ảnh, video cần màn 2.5K đẹp.", "Doanh nhân muốn ThinkPad cao cấp, mạnh mẽ."],
    avoid: `Cần card mạnh hơn cho đồ họa 3D, render có ${a(S.x1e4i9, "ThinkPad X1 Extreme Gen 4 i9 RTX 3080")}. Bản máy trạm có card chuyên dụng là ${a(S.p1g5, "ThinkPad P1 Gen 5 RTX A1000")}; ở hãng khác có ${a(S.zbookS, "HP ZBook Studio G8 RTX 3070")}. Xem thêm toàn bộ ${a("/lenovo-thinkpad", "ThinkPad")}.`,
    lead: "Lenovo ThinkPad X1 Extreme Gen 4 đang có tại Laptop Chính Nguyễn. Bạn ghé cửa hàng để xem màn 2.5K và gõ thử bàn phím:",
    faq: [
      ["X1 Extreme Gen 4 có nâng RAM được không?", "Có. Máy có 2 khe RAM DDR4 và 2 khe SSD M.2, nâng cấp dễ dàng."],
      ["RTX 3050Ti có làm đồ họa được không?", "Được cho đồ họa 2D, chỉnh ảnh, dựng video Full HD đến 2K. Với render 3D nặng, nên chọn bản RTX 3080."],
      ["Mua máy tại Chính Nguyễn được bảo hành ra sao?", bh],
    ],
    more: `${B.tram} · ${B.i5i7}`,
  },

  // ───────────── MSI Bravo 15 ─────────────
  {
    slug: S.bravo15.slice(1), name: "MSI Bravo 15",
    title: "MSI Bravo 15 Ryzen 5 4600H RX 5500M 16GB giá rẻ Đà Nẵng",
    desc: "MSI Bravo 15: Ryzen 5 4600H 6 nhân 12 luồng, RAM 16GB, SSD 512GB, card AMD Radeon RX 5500M 4GB, màn 15.6 inch FHD 120Hz. Laptop gaming giá rẻ tại Đà Nẵng, bảo hành 12 tháng.",
    intro: `<strong>MSI Bravo 15</strong> là ${gm} giá rẻ của ${a("/msi", "MSI")} dùng nền tảng AMD: Ryzen 5 4600H 6 nhân 12 luồng, RAM 16GB, SSD 512GB, card AMD Radeon RX 5500M 4GB và màn 15.6 inch Full HD 120Hz. Với tầm giá khoảng 11 triệu, đây là lựa chọn tốt cho học sinh, sinh viên muốn vừa học vừa chơi game. Máy đang có tại Laptop Chính Nguyễn, cửa hàng ${home()} có 4 chi nhánh.`,
    sections: [
      ["Ryzen 5 4600H và RAM 16GB", "Ryzen 5 4600H có 6 nhân 12 luồng, xung tối đa 4.0 GHz, xử lý tốt học tập, lập trình, chỉnh ảnh. RAM 16GB sẵn giúp chơi game và đa nhiệm mượt, không cần nâng cấp thêm."],
      ["Card Radeon RX 5500M 4GB", "RX 5500M có hiệu năng ngang GTX 1650 Ti, chơi mượt Liên Minh Huyền Thoại, Valorant, CS2, FC Online ở Full HD; game AAA như GTA V chơi tốt ở thiết lập trung bình."],
      ["Màn 120Hz, thiết kế gọn", "Màn 15.6 inch 120Hz mượt hơn màn 60Hz thông thường. Thân máy đen nhám, gọn nhẹ hơn nhiều laptop gaming, bàn phím đèn nền đỏ."],
    ],
    fit: ["Học sinh, sinh viên cần laptop gaming khoảng 11 triệu.", "Người chơi game eSports là chính.", "Người cần máy RAM 16GB để học đồ họa cơ bản."],
    avoid: `Cùng tầm giá có ${a(S.g513ih, "Asus ROG Strix G15 G513IH GTX 1650")} màn 144Hz. Muốn card NVIDIA đời mới có ${a(S.loq9e, "Lenovo LOQ 15IAX9E RTX 2050")} hoặc ${a(S.nitroV, "Acer Nitro V 15 RTX 2050")}. Xem thêm toàn bộ ${a("/msi", "laptop MSI")}.`,
    lead: "MSI Bravo 15 đang có tại Laptop Chính Nguyễn. Bạn ghé cửa hàng để test game trước khi mua:",
    faq: [
      ["RX 5500M tương đương card NVIDIA nào?", "RX 5500M có hiệu năng gần GTX 1650 Ti, đủ chơi mượt game eSports và game AAA ở thiết lập trung bình."],
      ["Máy có nâng cấp được không?", "Có, RAM dạng khe cắm và máy có khe SSD M.2. Kỹ thuật viên Chính Nguyễn hỗ trợ tại cửa hàng."],
      ["Mua máy tại Chính Nguyễn được bảo hành ra sao?", bh],
    ],
    more: `${B.topg} · ${B.sv15}`,
  },
];

export const PRODUCT_ARTICLES_2026_12B: ProductArticle[] = DRAFTS.map(build);
