// Bài viết cho 7 sản phẩm còn trống bài ngày 02/12/2026 (cùng khuôn với product-articles-2026-11b.ts).
// Thông số lấy từ bảng thông số đang hiển thị trên web; chỗ tên và thông số lệch nhau thì
// bài viết tránh khẳng định con số đó.
import { storeBlock, type ProductArticle } from "./product-articles";

export interface Draft {
  slug: string;
  title: string;
  desc: string;
  name: string;
  intro: string;
  sections: [string, string][];
  fit: string[];
  avoid: string;
  lead: string;
  faq: [string, string][];
  more: string;
}

export const a = (href: string, text: string) => `<a href="${href}">${text}</a>`;
export const home = (text = "laptop Đà Nẵng") => a("/", text);

export const B = {
  check: a("/blog/cach-kiem-tra-laptop-cu-truoc-khi-mua-checklist", "Checklist kiểm tra laptop cũ trước khi mua"),
  where: a("/blog/mua-laptop-cu-o-dau-uy-tin-tai-da-nang", "Mua laptop cũ ở đâu uy tín tại Đà Nẵng"),
  i5i7: a("/blog/laptop-van-phong-2026-nen-chon-core-i5-hay-core-i7", "Laptop văn phòng 2026 nên chọn Core i5 hay Core i7"),
  sv: a("/blog/kinh-nghiem-mua-laptop-cu-da-nang-cho-sinh-vien", "Kinh nghiệm mua laptop cũ Đà Nẵng cho sinh viên"),
  sv15: a("/blog/chon-laptop-cho-sinh-vien-2026-ngan-sach-15-trieu", "Chọn laptop cho sinh viên 2026 ngân sách 15 triệu"),
  u10: a("/blog/laptop-cu-da-nang-duoi-10-trieu-nen-mua-may-nao", "Laptop cũ Đà Nẵng dưới 10 triệu nên mua máy nào"),
  topg: a("/blog/top-5-laptop-gaming-cu-gia-re-da-nang-2026", "Top 5 laptop gaming cũ giá rẻ tại Đà Nẵng 2026"),
  tram: a("/blog/kinh-nghiem-chon-laptop-may-tram-do-hoa-render", "Kinh nghiệm chọn laptop máy trạm đồ họa, render"),
  render: a("/blog/laptop-render-3d-chon-may-tram-hay-gaming", "Laptop render 3D: chọn máy trạm hay gaming"),
  newold: a("/blog/nen-mua-laptop-moi-hay-laptop-cu-nam-2026", "Nên mua laptop mới hay laptop cũ năm 2026"),
  gop: a("/blog/co-nen-mua-laptop-tra-gop-0-tai-da-nang", "Có nên mua laptop trả góp 0% tại Đà Nẵng"),
};

export function build(d: Draft): ProductArticle {
  return {
    slug: d.slug,
    metaTitle: d.title,
    metaDescription: d.desc,
    contentHtml: `<p>${d.intro}</p>
${d.sections.map(([h, p]) => `<h3>${h}</h3>\n<p>${p}</p>`).join("\n")}
<h3>${d.name} phù hợp với ai?</h3>
<ul>
${d.fit.map((x) => `<li>${x}</li>`).join("\n")}
</ul>
<h3>Khi nào nên chọn máy khác?</h3>
<p>${d.avoid}</p>
<h3>Mua ${d.name} ở đâu tại Đà Nẵng?</h3>
${storeBlock(d.lead)}
<h3>Câu hỏi thường gặp về ${d.name}</h3>
${d.faq.map(([q, t]) => `<h4>${q}</h4>\n<p>${t}</p>`).join("\n")}
<p><strong>Xem thêm:</strong> ${d.more}</p>`,
  };
}

// Slug sản phẩm để nối bài (đều đang hiển thị trên web ngày 02/12/2026)
const S = {
  fx517: "/asus-tuf-gaming-fx517ze-core-i7-12650h-ram-16gb-ssd-512gb-rtx-3050ti-156-fhd-144hz",
  g513ih: "/asus-rog-strix-g15-g513ih-ryzen-7-4800h-8gb-512gb-gtx-1650-156-fhd-144hz",
  victus16: "/hp-victus-16-core-i5-11400h-ram-16gb-ssd-512gb-rtx-3050-16inch-fhd-144hz",
  p14s: "/lenovo-thinkpad-p14s-gen-2-core-i7-1165g7-ram-16gb-ssd-512gb-quadro-t500-14-inch-fhd",
  p15g2: "/lenovo-thinkpad-p15-gen-2-core-i7-11800h-ram-16gb-ssd-512gb-quadro-t1200-156-fhd",
  x1y7: "/lenovo-thinkpad-x1-yoga-gen-7-core-i5-1250p",
  v14: "/lenovo-v14-g4-iru-core-i5-1335u-ram-16gb-ssd-512gb-14-inch-fhd",
  // máy liên quan
  fx507: "/asus-tuf-fx507z-core-i7-12650h",
  tufF15: "/asus-tuf-gaming-f15-fx506-core-i5-11400h-16gb-512gb-rtx-2050-4gb-156-144hz",
  g513rm: "/asus-rog-strix-g513rm-rtx-3060",
  nitro1650: "/acer-nitro-5-an515-57-core-i5-11400h-8gb-512gb-gtx-1650-156-fhd-ips-144hz",
  nitro3050: "/acer-nitro-5-an515-57-core-i5-11400h-16gb-512gb-rtx-3050-156-fhd-ips-144hz",
  nitroTiger: "/acer-nitro-5-tiger-an515-58-i7-12700h-ram-16gb-ssd-512gb-rtx-3050-fhd-144hz",
  gf63: "/msi-gf63-thin-11uc-core-i7-11800h-ram-16gb-ssd-512gb-rtx-3050-4gb-156inch-fhd-144hz",
  victus16r5: "/hp-victus-16-ryzen-5-6600h-ram-8gb-ssd-512gb-rtx-3050-4gb-16-fhd-144hz",
  victus15: "/hp-victus-15-core-i5-13420h-8gb-512gb-rtx-3050-4gb-156-fhd-144hz",
  r7000p: "/lenovo-legion-5-r7000p-ryzen-7-5800h",
  p15g2i5: "/lenovo-thinkpad-p15-gen-2-core-i5-1165g7-ram-16gb-ssd-512gb-t500-156-inch-fhd",
  p15g1t2000: "/lenovo-thinkpad-p15-gen-1-core-i7-10850h-ram-16gb-ssd-512gb-quadro-t2000",
  p15g1rtx: "/lenovo-thinkpad-p15-gen-1-intel-core-i7-10750h-16gb-ram-1tb-ssd-nvidia-quadro-rtx-3000-6gb-156-fhd",
  p1g4: "/lenovo-thinkpad-p1-gen-4-core-i7-11850h",
  m7560: "/dell-precision-7560-core-i7-11850h",
  m3480: "/dell-precision-3480-core-i7-1370p-ram-16gb-ssd-512gb-rtx-a500-4gb-14-inch-fhd-60hz",
  m5560: "/dell-precision-5560-core-i7-11850h-ram-16gb-ssd-512gb-nvidia-quadro-a2000-156-inch-fhd",
  t14g3: "/lenovo-thinkpad-t14-gen-3-core-i7-1260p-ram-16gb-512gb-14-fhd",
  t14g4: "/lenovo-thinkpad-t14-gen-4-core-i7-1355u",
  x1y6: "/thinkpad-x1-yoga-gen-6-core-i7-1185g7",
  x1y8: "/lenovo-thinkpad-x1-yoga-gen-8-core-i7-1365u-ram-16gb-ssd-512gb-2k-touch",
  x1c10: "/lenovo-thinkpad-x1-carbon-gen-10-core-i7-1265u",
  lat5320t: "/dell-latitude-5300-2in1-core-i5-8265u-ram-8gb-ssd-256gb-fhd-touch",
  slim3: "/lenovo-ideapad-slim-3-15irh8-core-i7-13620h-ram-16gb-ssd-512gb-156inch-fhd",
  lat5440: "/dell-latitude-5440-core-i7-1355u-ram-16gb-ssd-512gb-14-inch-fhd",
  lat5420: "/dell-latitude-5420-core-i5-1145g7-ram-8gb-ssd-256gb-14-fhd-win-11",
};

const DRAFTS: Draft[] = [
  // ───────────── Asus TUF Gaming FX517ZE ─────────────
  {
    slug: S.fx517.slice(1), name: "Asus TUF Gaming FX517ZE",
    title: "Asus TUF FX517ZE i7-12650H RTX 3050Ti 144Hz Đà Nẵng",
    desc: "Asus TUF Gaming FX517ZE (TUF Dash F15): Core i7-12650H 10 nhân, RAM 16GB DDR5, SSD 512GB, RTX 3050Ti 4GB, màn 15.6 inch FHD 144Hz, nặng 2 kg. Laptop gaming cũ tại Đà Nẵng, bảo hành 12 tháng.",
    intro: `<strong>Asus TUF Gaming FX517ZE</strong> (còn gọi là TUF Dash F15) là ${a("/laptop-gaming", "laptop gaming")} mỏng nhẹ của dòng ${a("/asus-tuf-gaming", "Asus TUF Gaming")}: Core i7-12650H 10 nhân 16 luồng, RAM 16GB DDR5, SSD 512GB, card RTX 3050Ti 4GB và màn 15.6 inch Full HD 144Hz, nặng chỉ khoảng 2 kg. Đây là lựa chọn hợp lý cho người tìm <strong>laptop gaming Đà Nẵng</strong> vừa chơi game, vừa mang đi học, đi làm mỗi ngày. Máy đang có tại Laptop Chính Nguyễn, cửa hàng ${home()} có 4 chi nhánh.`,
    sections: [
      ["Thiết kế TUF Dash: gaming nhưng gọn và nhẹ", "Khác với các mẫu TUF dày nặng đời trước, FX517ZE có thân máy mỏng, nặng khoảng 2 kg, mặt lưng phẳng và ít chi tiết hầm hố. Bàn phím full-size có đèn nền, phím WASD nổi bật để chơi game. Máy đạt độ bền theo tiêu chuẩn quân đội MIL-STD-810H như các mẫu TUF khác, phù hợp người hay di chuyển."],
      ["Hiệu năng: Core i7-12650H và RTX 3050Ti", "Core i7-12650H thế hệ 12 có 10 nhân 16 luồng, xung tối đa 4.7 GHz, xử lý tốt lập trình, dựng video Full HD, Photoshop và đa nhiệm nhiều ứng dụng. RAM 16GB DDR5 4800MHz chạy 2 khe, nâng tối đa 32GB. Card RTX 3050Ti 4GB chơi mượt Liên Minh Huyền Thoại, Valorant, CS2, FC Online ở khung hình cao trên màn 144Hz; game AAA như GTA V, Elden Ring chơi tốt ở thiết lập trung bình, có DLSS hỗ trợ tăng khung hình."],
      ["Màn hình 15.6 inch Full HD 144Hz", "Tần số quét 144Hz cho chuyển động mượt và rõ hơn hẳn màn 60Hz, lợi thế rõ trong game bắn súng và game đối kháng. Kích thước 15.6 inch đủ rộng để chia đôi cửa sổ khi học online hoặc làm việc."],
      ["Pin 76Wh, Thunderbolt 4 và khả năng nâng cấp", "Viên pin 76Wh thuộc loại lớn trong nhóm gaming mỏng nhẹ, dùng tác vụ văn phòng được lâu hơn nhiều máy cùng tầm. Máy có cổng Thunderbolt 4, USB-C hỗ trợ DisplayPort và sạc Power Delivery, 2 cổng USB 3.2, HDMI và LAN 1Gb/s. Máy có 2 khe SSD M.2 NVMe, sau này muốn thêm dung lượng chỉ cần gắn thêm ổ, không phải bỏ ổ cũ."],
    ],
    fit: ["Sinh viên IT, đồ họa cần máy vừa học vừa chơi game.", "Người đi làm muốn laptop gaming nhẹ, mang theo hằng ngày.", "Game thủ eSports cần màn 144Hz và CPU mạnh để stream.", "Người muốn máy có Thunderbolt 4 để gắn dock, màn hình rời."],
    avoid: `Cùng CPU i7-12650H nhưng thân máy TUF truyền thống có ${a(S.fx507, "Asus TUF FX507Z RTX 3050")}. Ngân sách thấp hơn có ${a(S.tufF15, "Asus TUF Gaming F15 i5-11400H RTX 2050")}; cần card mạnh hơn cho game AAA thì xem ${a(S.g513rm, "Asus ROG Strix G513RM RTX 3060")}. Ở hãng khác, ${a(S.nitroTiger, "Acer Nitro 5 Tiger i7-12700H RTX 3050")} cũng là lựa chọn đáng so sánh. Xem thêm toàn bộ ${a("/asus", "laptop Asus")}.`,
    lead: "Asus TUF Gaming FX517ZE đang có tại Laptop Chính Nguyễn. Bạn ghé cửa hàng để cầm thử độ nhẹ, test game và kiểm tra nhiệt độ máy:",
    faq: [
      ["Asus TUF FX517ZE có phải TUF Dash F15 không?", "Đúng. FX517ZE là mã máy của dòng TUF Dash F15 bản 2022, mỏng nhẹ hơn các mẫu TUF Gaming F15 thông thường."],
      ["RTX 3050Ti chơi được game gì?", "Chơi mượt các game eSports ở khung hình cao và phần lớn game AAA ở Full HD thiết lập trung bình. Với game rất nặng, bật DLSS để giữ khung hình ổn định."],
      ["Máy có nâng cấp RAM và ổ cứng được không?", "Có. Máy có 2 khe RAM DDR5 (tối đa 32GB) và 2 khe SSD M.2 NVMe. Kỹ thuật viên Chính Nguyễn hỗ trợ nâng cấp ngay tại cửa hàng."],
      ["Mua máy tại Chính Nguyễn được bảo hành ra sao?", `Bảo hành 12 tháng, dùng thử 15 ngày lỗi 1 đổi 1, miễn phí cài đặt và vệ sinh máy. Chi tiết tại ${a("/chinh-sach/bao-hanh", "chính sách bảo hành")}.`],
    ],
    more: `${B.topg} · ${B.check}`,
  },

  // ───────────── Asus ROG Strix G15 G513IH ─────────────
  {
    slug: S.g513ih.slice(1), name: "Asus ROG Strix G15 G513IH",
    title: "Asus ROG Strix G15 G513IH Ryzen 7 GTX 1650 Đà Nẵng",
    desc: "Asus ROG Strix G15 G513IH: Ryzen 7 4800H 8 nhân 16 luồng, RAM 8GB, SSD 512GB, GTX 1650 4GB, màn 15.6 inch FHD 144Hz. Laptop gaming cũ giá mềm tại Đà Nẵng, bảo hành 12 tháng, dùng thử 15 ngày.",
    intro: `<strong>Asus ROG Strix G15 G513IH</strong> là ${a("/laptop-gaming", "laptop gaming")} giá mềm thuộc dòng ${a("/asus-rog", "Asus ROG")} cao cấp: CPU AMD Ryzen 7 4800H 8 nhân 16 luồng, RAM 8GB DDR4, SSD 512GB, card GTX 1650 4GB và màn 15.6 inch Full HD 144Hz. Với người tìm <strong>laptop gaming cũ Đà Nẵng</strong> ngân sách vừa phải nhưng muốn CPU mạnh và thiết kế ROG đẹp, đây là mẫu rất đáng cân nhắc. Máy có tại Laptop Chính Nguyễn, cửa hàng ${home()} uy tín.`,
    sections: [
      ["Thiết kế ROG Strix: đèn RGB, tản nhiệt tốt", "G513IH mang thiết kế Strix G15 đặc trưng: dải đèn RGB phía trước, bàn phím có đèn nền, khe tản nhiệt lớn hai bên và phía sau. Máy nặng khoảng 2.3 kg, chắc chắn, hoàn thiện tốt hơn mặt bằng laptop gaming phổ thông."],
      ["Ryzen 7 4800H: 8 nhân 16 luồng vẫn rất mạnh", "Ryzen 7 4800H có 8 nhân 16 luồng, xung tối đa 4.2 GHz. Đến nay chip này vẫn xử lý tốt dựng video, render, lập trình, chạy máy ảo và livestream, mạnh hơn nhiều CPU Intel 4–6 nhân cùng thời. Đây là điểm cộng lớn nếu bạn vừa chơi game vừa làm việc nặng về CPU."],
      ["GTX 1650 4GB chơi được game gì?", "GTX 1650 4GB GDDR6 chơi mượt Liên Minh Huyền Thoại, Valorant, CS2, FC Online, PUBG ở thiết lập trung bình. Các game AAA mới nên chơi ở thiết lập thấp đến trung bình. Card không có Ray Tracing và DLSS như dòng RTX, nên nếu ưu tiên game nặng đời mới bạn nên chọn máy RTX 3050 trở lên."],
      ["Màn 144Hz, cổng kết nối và nâng cấp", "Màn 15.6 inch IPS 144Hz chống lóa cho chuyển động mượt khi chơi eSports. Máy có USB-C hỗ trợ DisplayPort và sạc, 3 cổng USB-A, HDMI 2.0b. Máy đi kèm RAM 8GB DDR4 3200MHz dạng khe cắm: đủ cho game eSports và học tập; nếu hay mở nhiều ứng dụng hoặc dựng video, nên nâng lên 16GB (chạy kênh đôi giúp game mượt hơn), kỹ thuật viên Chính Nguyễn hỗ trợ nâng ngay tại cửa hàng."],
    ],
    fit: ["Sinh viên ngân sách vừa phải muốn máy gaming thương hiệu ROG.", "Người chơi eSports: Liên Minh, Valorant, CS2, FC Online.", "Người cần CPU 8 nhân cho dựng video, lập trình, máy ảo.", "Người mua laptop gaming cũ đầu tiên, ưu tiên bền và dễ nâng cấp."],
    avoid: `Muốn card RTX để chơi game mới tốt hơn, xem ${a(S.fx517, "Asus TUF FX517ZE RTX 3050Ti")} hoặc ${a(S.r7000p, "Lenovo Legion 5 R7000P Ryzen 7-5800H RTX 3050")}. Cùng tầm GTX 1650 có ${a(S.nitro1650, "Acer Nitro 5 i5-11400H GTX 1650")}. Cần mạnh hơn hẳn thì xem ${a(S.g513rm, "ROG Strix G513RM RTX 3060")}.`,
    lead: "Asus ROG Strix G15 G513IH đang có tại Laptop Chính Nguyễn. Bạn đến test game, xem đèn RGB và kiểm tra máy trực tiếp tại:",
    faq: [
      ["Ryzen 7 4800H năm 2026 còn mạnh không?", "Còn rất ổn. 8 nhân 16 luồng vẫn đủ cho học tập, làm việc, dựng video Full HD và chơi game eSports. Điểm hạn chế của máy nằm ở card GTX 1650 hơn là CPU."],
      ["GTX 1650 có chơi được GTA V, PUBG không?", "Chơi được ở thiết lập trung bình với khung hình ổn định. Với game AAA mới ra, nên hạ thiết lập xuống thấp đến trung bình."],
      ["RAM 8GB có đủ dùng không?", "Đủ cho game eSports, học tập và văn phòng. Nếu chơi game AAA, dựng video hay mở nhiều ứng dụng cùng lúc, nên nâng lên 16GB. RAM dạng khe cắm nên nâng cấp dễ, có thể làm ngay tại cửa hàng."],
      ["Có hỗ trợ trả góp không?", `Có. Xem ${a("/chinh-sach/tra-gop", "chính sách trả góp")} hoặc mang máy cũ đến ${a("/thu-cu-doi-moi", "thu cũ đổi mới")} để giảm chi phí.`],
    ],
    more: `${B.topg} · ${B.sv15}`,
  },

  // ───────────── HP Victus 16 i5-11400H ─────────────
  {
    slug: S.victus16.slice(1), name: "HP Victus 16 Core i5-11400H",
    title: "HP Victus 16 i5-11400H RTX 3050 màn 16.1 inch Đà Nẵng",
    desc: "HP Victus 16: Core i5-11400H, RAM 16GB, SSD 512GB, RTX 3050 4GB, màn 16.1 inch FHD 144Hz, pin 70Wh. Laptop gaming màn lớn tại Laptop Chính Nguyễn Đà Nẵng, bảo hành 12 tháng.",
    intro: `<strong>HP Victus 16</strong> bản Core i5-11400H là ${a("/laptop-gaming", "laptop gaming")} màn hình lớn 16.1 inch của ${a("/hp-victus", "dòng HP Victus")}: RAM 16GB, SSD 512GB, card RTX 3050 4GB, màn Full HD 144Hz và pin 70Wh. Màn hình rộng hơn chuẩn 15.6 inch giúp chơi game, xem phim và làm việc thoải mái hơn. Nếu bạn đang tìm <strong>laptop gaming Đà Nẵng</strong> màn lớn, giá hợp lý, máy đang có tại Laptop Chính Nguyễn – cửa hàng ${home()} có 4 chi nhánh.`,
    sections: [
      ["Màn hình 16.1 inch 144Hz – điểm khác biệt", "Victus 16 dùng màn 16.1 inch IPS Full HD 144Hz, thời gian phản hồi 3ms. Viền màn mỏng nên kích thước máy không lớn hơn nhiều so với laptop 15.6 inch, nhưng vùng hiển thị rộng hơn rõ rệt khi chơi game hay chia đôi cửa sổ làm việc."],
      ["Core i5-11400H và RTX 3050 4GB", "Core i5-11400H có 6 nhân 12 luồng, xung tối đa 4.5 GHz, xử lý tốt học tập, lập trình, Photoshop và dựng video ngắn. RAM 16GB DDR4 đủ đa nhiệm thoải mái. RTX 3050 4GB chơi mượt Valorant, Liên Minh, CS2, FC Online ở khung hình cao; game AAA chơi tốt ở Full HD thiết lập trung bình, có DLSS hỗ trợ."],
      ["Thiết kế gọn, lịch sự", "Victus là dòng gaming phổ thông của HP nên thiết kế khá trung tính, không quá hầm hố, mang vào lớp học hay văn phòng đều hợp. Bàn phím full-size có phím số, thuận tiện cho cả nhập liệu lẫn chơi game."],
      ["Pin 70Wh và cổng kết nối", "Viên pin 70Wh lớn hơn nhiều mẫu gaming cùng tầm, đủ cho các buổi học, buổi họp với tác vụ nhẹ. Máy có 3 cổng USB-A, USB-C, HDMI, LAN RJ45 và jack 3.5mm. Máy nặng khoảng 2.46 kg, phù hợp đặt bàn cố định và thỉnh thoảng mang đi."],
    ],
    fit: ["Người thích màn hình lớn để chơi game, xem phim.", "Sinh viên cần một máy vừa học vừa giải trí.", "Người đi làm muốn laptop gaming thiết kế lịch sự.", "Người cần pin tốt hơn mặt bằng laptop gaming."],
    avoid: `Cùng dòng nhưng CPU AMD có ${a(S.victus16r5, "HP Victus 16 Ryzen 5 6600H RTX 3050")}. Thích máy 15.6 inch đời mới hơn, xem ${a(S.victus15, "HP Victus 15 i5-13420H")}. Cùng CPU i5-11400H ở hãng khác có ${a(S.nitro3050, "Acer Nitro 5 AN515-57 RTX 3050")}. Xem tất cả ${a("/hp", "laptop HP")}.`,
    lead: "HP Victus 16 Core i5-11400H đang có tại Laptop Chính Nguyễn. Bạn ghé cửa hàng để xem màn hình 16.1 inch ngoài thực tế và test game:",
    faq: [
      ["Màn 16.1 inch có khác nhiều so với 15.6 inch không?", "Màn 16.1 inch rộng hơn khoảng 6% diện tích hiển thị. Viền mỏng nên thân máy chỉ lớn hơn chút ít so với laptop 15.6 inch."],
      ["HP Victus 16 i5-11400H chơi game có nóng không?", "Khi chơi game nặng, máy ấm lên như mọi laptop gaming. Nên kê máy cho thoáng đáy và vệ sinh định kỳ. Chính Nguyễn miễn phí vệ sinh máy trong thời gian bảo hành."],
      ["RAM 16GB có đủ cho chơi game và học đồ họa không?", "Đủ. 16GB là mức nên có cho laptop gaming hiện nay, chạy game và Photoshop, Premiere cơ bản thoải mái."],
      ["Mua trả góp được không?", `Được. Xem ${a("/chinh-sach/tra-gop", "chính sách trả góp")} để biết thủ tục.`],
    ],
    more: `${B.topg} · ${B.gop}`,
  },

  // ───────────── ThinkPad P14s Gen 2 ─────────────
  {
    slug: S.p14s.slice(1), name: "ThinkPad P14s Gen 2",
    title: "ThinkPad P14s Gen 2 i7-1165G7 Quadro T500 Đà Nẵng",
    desc: "Lenovo ThinkPad P14s Gen 2: Core i7-1165G7, RAM 16GB, SSD 512GB, Quadro T500 4GB, màn 14 inch FHD IPS, nặng 1.5 kg. Máy trạm mỏng nhẹ cho kỹ thuật tại Đà Nẵng, bảo hành 12 tháng.",
    intro: `<strong>Lenovo ThinkPad P14s Gen 2</strong> là ${a("/may-tram", "máy trạm")} mỏng nhẹ nhất của dòng ThinkPad P: Core i7-1165G7, RAM 16GB, SSD 512GB, card chuyên dụng NVIDIA Quadro T500 4GB và màn 14 inch Full HD IPS, nặng chỉ khoảng 1.5 kg. Máy dành cho sinh viên kỹ thuật, kỹ sư, kiến trúc sư cần chạy AutoCAD, SketchUp, Revit cơ bản trên một chiếc laptop dễ mang theo. Bạn có thể xem máy tại Laptop Chính Nguyễn, địa chỉ mua ${home()} uy tín.`,
    sections: [
      ["Máy trạm nhẹ 1.5 kg", "Phần lớn máy trạm nặng từ 2.3 đến 3 kg. P14s Gen 2 có thân máy 14 inch mỏng như laptop văn phòng, dễ bỏ balo mang lên lớp, ra công trình hay đi gặp khách hàng. Máy giữ trọn chất ThinkPad: bàn phím gõ êm, có TrackPoint, vỏ chắc chắn đạt chuẩn độ bền MIL-STD-810H."],
      ["Quadro T500 4GB: card cho phần mềm kỹ thuật", "Quadro T500 là card dòng chuyên nghiệp của NVIDIA với driver được chứng nhận cho phần mềm CAD. So với card tích hợp, T500 giúp AutoCAD 2D/3D, SketchUp, Revit mức cơ bản, Photoshop và dựng video nhẹ chạy mượt và ổn định hơn. Đây là card phân khúc phổ thông, phù hợp mô hình vừa và nhỏ; dựng hình 3D nặng hoặc render cần card mạnh hơn."],
      ["Core i7-1165G7 và RAM 16GB", "Core i7-1165G7 thế hệ 11 có 4 nhân 8 luồng, xung tối đa 4.7 GHz, tiết kiệm điện nên máy mát và pin bền hơn các máy trạm dùng chip dòng H. RAM 16GB đủ cho đa nhiệm văn phòng, CAD và lập trình."],
      ["Thunderbolt 4 và màn 14 inch FHD", "Máy có 2 cổng Thunderbolt 4/USB4 40Gbps hỗ trợ sạc và xuất DisplayPort, 2 cổng USB-A, HDMI 2.0. Chỉ cần một dock là gắn được màn hình rời, chuột, bàn phím khi về bàn làm việc. Màn 14 inch Full HD IPS 300 nits chống chói, dễ chịu khi làm việc lâu."],
    ],
    fit: ["Sinh viên kiến trúc, xây dựng, cơ khí cần chạy AutoCAD, SketchUp.", "Kỹ sư hay đi công trình, cần máy nhẹ nhưng có card chuyên dụng.", "Người làm văn phòng kiêm đồ họa nhẹ.", "Người thích bàn phím và độ bền ThinkPad."],
    avoid: `Cần màn lớn 15.6 inch với cấu hình tương tự có ${a(S.p15g2i5, "ThinkPad P15 Gen 2 i5-1165G7 T500")}. Cần card mạnh hơn cho mô hình 3D lớn, xem ${a(S.p15g2, "ThinkPad P15 Gen 2 i7-11800H T1200")} hoặc ${a(S.p1g4, "ThinkPad P1 Gen 4 T1200")}. Máy trạm 14 inch đời mới hơn có ${a(S.m3480, "Dell Precision 3480 RTX A500")}. Xem thêm mục ${a("/lenovo-thinkpad", "Lenovo ThinkPad")}.`,
    lead: "Máy trạm nên được test với đúng phần mềm bạn dùng. Mang file bản vẽ đến thử ThinkPad P14s Gen 2 tại:",
    faq: [
      ["Quadro T500 có chạy được AutoCAD 3D, Revit không?", "Chạy được ở mức cơ bản đến trung bình: bản vẽ 2D, mô hình 3D vừa và nhỏ. Với công trình lớn hoặc render nặng, nên chọn máy có card T1200, A2000 trở lên."],
      ["P14s Gen 2 có chơi game được không?", "Chơi được game nhẹ như Liên Minh, FC Online ở thiết lập thấp đến trung bình. Card T500 tối ưu cho phần mềm kỹ thuật, không dành cho game nặng."],
      ["Máy trạm và laptop gaming nên chọn loại nào để học kỹ thuật?", `Máy trạm bền, nhẹ, driver ổn định cho phần mềm CAD; laptop gaming mạnh GPU hơn ở cùng tầm giá. Xem phân tích trong bài ${B.render}.`],
      ["Mua máy cũ có được đổi trả không?", `Có. Dùng thử 15 ngày lỗi 1 đổi 1, bảo hành 12 tháng. Xem ${a("/chinh-sach/doi-tra", "chính sách đổi trả")}.`],
    ],
    more: `${B.tram} · ${B.check}`,
  },

  // ───────────── ThinkPad P15 Gen 2 i7-11800H T1200 ─────────────
  {
    slug: S.p15g2.slice(1), name: "ThinkPad P15 Gen 2 i7-11800H",
    title: "ThinkPad P15 Gen 2 i7-11800H Quadro T1200 Đà Nẵng",
    desc: "Lenovo ThinkPad P15 Gen 2: Core i7-11800H 8 nhân 16 luồng, RAM 16GB, SSD 512GB, Quadro T1200 4GB, màn 15.6 inch FHD IPS. Máy trạm đồ họa kỹ thuật tại Đà Nẵng, bảo hành 12 tháng.",
    intro: `<strong>Lenovo ThinkPad P15 Gen 2</strong> bản Core i7-11800H là ${a("/may-tram", "máy trạm")} 15.6 inch mạnh mẽ dành cho dân kỹ thuật: CPU 8 nhân 16 luồng, RAM 16GB, SSD 512GB, card chuyên dụng NVIDIA Quadro T1200 4GB và màn Full HD IPS. Máy chạy tốt AutoCAD, Revit, SketchUp, SolidWorks và dựng video. Với người tìm <strong>laptop đồ họa kỹ thuật tại Đà Nẵng</strong> bền bỉ, dễ nâng cấp, P15 Gen 2 là lựa chọn đáng tin. Máy có tại Laptop Chính Nguyễn – cửa hàng ${home()} có 4 chi nhánh.`,
    sections: [
      ["Core i7-11800H: CPU dòng H 8 nhân 16 luồng", "Core i7-11800H là chip hiệu năng cao thế hệ 11, xung tối đa 4.6 GHz. CPU này xử lý nhanh các tác vụ ăn CPU như dựng mô hình, xuất bản vẽ, render CPU, biên dịch code và xuất video, mạnh hơn rõ so với các chip tiết kiệm điện dòng U/G7 trên máy trạm mỏng nhẹ."],
      ["Quadro T1200 4GB: card chuyên dụng cho CAD", "T1200 là card dòng chuyên nghiệp với driver được chứng nhận cho AutoCAD, Revit, SolidWorks, 3ds Max, Inventor. Card mạnh hơn T500 và T1000, xử lý tốt mô hình 3D cỡ vừa, viewport mượt và ổn định khi làm việc nhiều giờ liền."],
      ["Thân máy bền, nâng cấp dễ", "P15 là dòng máy trạm 15.6 inch đầy đủ cổng: 2 USB 4/Thunderbolt 4, USB-C, 2 USB-A, khe thẻ SD, LAN RJ45. Máy dùng RAM dạng khe và có nhiều khe SSD M.2, dễ nâng cấp RAM lên 32–64GB khi dự án lớn hơn. Đổi lại máy khá nặng (khoảng 2.8 kg), phù hợp đặt bàn làm việc hoặc mang đi khi cần."],
      ["Bàn phím ThinkPad có phím số", "Bàn phím full-size có phím số, TrackPoint và 3 nút chuột vật lý – rất tiện khi thao tác bản vẽ và nhập liệu. Màn 15.6 inch IPS Full HD chống chói đủ rộng để mở thanh công cụ CAD mà vẫn còn nhiều không gian làm việc."],
    ],
    fit: ["Kỹ sư xây dựng, cơ khí, kiến trúc dùng AutoCAD, Revit, SolidWorks.", "Người dựng mô hình 3D cỡ vừa cần card chuyên dụng ổn định.", "Văn phòng thiết kế cần máy bền, dễ nâng cấp RAM khi dự án lớn.", "Người làm việc chủ yếu tại bàn, cần nhiều cổng kết nối."],
    avoid: `Cần nhẹ hơn để mang đi hằng ngày, xem ${a(S.p14s, "ThinkPad P14s Gen 2 Quadro T500")} hoặc ${a(S.p1g4, "ThinkPad P1 Gen 4 T1200")}. Cần card mạnh hơn cho render GPU, xem ${a(S.p15g1rtx, "ThinkPad P15 Gen 1 Quadro RTX 3000")}. Ở hãng Dell, máy tương đương là ${a(S.m7560, "Dell Precision 7560 i7-11850H T1200")}. Xem tất cả ${a("/may-tram", "máy trạm")}.`,
    lead: "ThinkPad P15 Gen 2 i7-11800H đang có tại Laptop Chính Nguyễn. Mang file bản vẽ đến để test trực tiếp với phần mềm bạn dùng:",
    faq: [
      ["Quadro T1200 mạnh hơn T500 bao nhiêu?", "T1200 thuộc phân khúc cao hơn T500, xử lý mô hình 3D lớn hơn và viewport mượt hơn rõ rệt. Với công việc CAD 3D thường xuyên, T1200 là mức nên chọn."],
      ["ThinkPad P15 Gen 2 nâng cấp RAM tối đa bao nhiêu?", "Dòng P15 Gen 2 dùng RAM dạng khe cắm, nâng được lên dung lượng lớn khi cần. Kỹ thuật viên sẽ kiểm tra số khe trống trên đúng máy và tư vấn."],
      ["Máy có chơi game được không?", "Chơi được nhiều game ở thiết lập trung bình, nhưng card Quadro tối ưu cho phần mềm kỹ thuật. Nếu ưu tiên game, nên chọn laptop gaming."],
      ["Mua máy trạm cũ cần kiểm tra gì?", `Kiểm tra nhiệt độ khi tải nặng, màn hình, bàn phím, pin và các cổng. Xem thêm ${B.tram}.`],
    ],
    more: `${B.render} · ${B.where}`,
  },

  // ───────────── ThinkPad X1 Yoga Gen 7 ─────────────
  {
    slug: S.x1y7.slice(1), name: "ThinkPad X1 Yoga Gen 7",
    title: "ThinkPad X1 Yoga Gen 7 i5-1250P cảm ứng xoay 360 Đà Nẵng",
    desc: "Lenovo ThinkPad X1 Yoga Gen 7: Core i5-1250P, RAM 16GB, SSD 512GB, màn 14 inch WUXGA cảm ứng xoay 360 độ, nặng 1.38 kg. Laptop doanh nhân 2 trong 1 tại Đà Nẵng, bảo hành 12 tháng.",
    intro: `<strong>Lenovo ThinkPad X1 Yoga Gen 7</strong> là laptop doanh nhân 2 trong 1 cao cấp của ${a("/lenovo-thinkpad", "dòng ThinkPad")}: Core i5-1250P thế hệ 12, RAM 16GB, SSD 512GB, màn 14 inch WUXGA cảm ứng xoay gập 360 độ, nặng chỉ khoảng 1.38 kg. Máy vừa là laptop làm việc, vừa gập thành máy tính bảng để ghi chú, ký tài liệu, thuyết trình. Bạn đang tìm <strong>laptop văn phòng cao cấp tại Đà Nẵng</strong>? Máy có tại Laptop Chính Nguyễn, cửa hàng ${home()} uy tín.`,
    sections: [
      ["Thiết kế 2 trong 1, xoay 360 độ", "Bản lề xoay 360 độ cho phép dùng máy ở 4 tư thế: laptop, lều (tent) để xem video, đứng (stand) để thuyết trình và máy tính bảng để ghi chú, ký văn bản. Thân máy nhôm mỏng nhẹ khoảng 1.38 kg, hoàn thiện cao cấp đúng chất dòng X1."],
      ["Màn 14 inch WUXGA cảm ứng, tỷ lệ 16:10", "Màn hình 14 inch độ phân giải WUXGA 1920 x 1200 tỷ lệ 16:10 cho thêm không gian theo chiều dọc so với màn 16:9, đọc tài liệu, làm Excel thoải mái hơn. Bề mặt chống phản chiếu, chống bám vân tay, hỗ trợ cảm ứng đa điểm."],
      ["Core i5-1250P và RAM 16GB", "Core i5-1250P thế hệ 12 có 12 nhân 16 luồng (4 nhân hiệu năng cao + 8 nhân tiết kiệm điện), xung tối đa 4.4 GHz, xử lý mượt Office, Zoom, Teams, nhiều tab trình duyệt và chỉnh ảnh nhẹ. RAM 16GB tốc độ cao 5200MHz cho đa nhiệm ổn định."],
      ["Bảo mật và kết nối doanh nghiệp", "Máy có cảm biến vân tay để đăng nhập nhanh, 2 cổng Thunderbolt 4, 2 cổng USB-A, HDMI 2.0b – đủ cổng để gắn màn hình rời và thiết bị văn phòng mà không cần hub. Bàn phím ThinkPad gõ êm, có TrackPoint quen thuộc."],
    ],
    fit: ["Doanh nhân, quản lý cần máy nhẹ, sang và linh hoạt.", "Người hay ký tài liệu, ghi chú tay, thuyết trình.", "Giảng viên, giáo viên dạy học trình chiếu.", "Người thích ThinkPad nhưng muốn màn cảm ứng xoay gập."],
    avoid: `Muốn CPU mạnh hơn trong cùng dòng, xem ${a(S.x1y8, "ThinkPad X1 Yoga Gen 8 i7-1365U")}; ngân sách thấp hơn có ${a(S.x1y6, "ThinkPad X1 Yoga Gen 6 i7-1185G7")}. Không cần cảm ứng và muốn nhẹ nhất có ${a(S.x1c10, "ThinkPad X1 Carbon Gen 10")}. Cần máy bền giá mềm hơn cho văn phòng, xem ${a(S.t14g4, "ThinkPad T14 Gen 4")} hoặc mục ${a("/laptop-van-phong", "laptop văn phòng")}.`,
    lead: "ThinkPad X1 Yoga Gen 7 đang có tại Laptop Chính Nguyễn. Bạn đến trải nghiệm xoay gập màn hình và cảm ứng trực tiếp tại:",
    faq: [
      ["ThinkPad X1 Yoga Gen 7 có dùng bút cảm ứng được không?", "Dòng X1 Yoga hỗ trợ bút cảm ứng chủ động. Bút có kèm theo hay không tùy từng máy, bạn hỏi nhân viên khi xem máy."],
      ["Core i5-1250P có đủ cho công việc văn phòng không?", `Dư dùng. 12 nhân 16 luồng xử lý mượt Office, họp online, nhiều tab và chỉnh ảnh nhẹ. Tham khảo thêm bài ${B.i5i7}.`],
      ["Màn cảm ứng xoay 360 độ có bền không?", "Bản lề dòng X1 Yoga được thiết kế cho việc xoay gập thường xuyên. Khi mua máy cũ, nên kiểm tra độ chắc của bản lề và độ nhạy cảm ứng ở mọi góc màn hình."],
      ["Mua máy có được giao tận nơi không?", `Có. Nội thành Đà Nẵng giao trong khoảng 2 giờ, toàn quốc 1–3 ngày. Xem ${a("/chinh-sach/giao-hang", "chính sách giao hàng")}.`],
    ],
    more: `${B.newold} · ${B.check}`,
  },

  // ───────────── Lenovo V14 G4 IRU ─────────────
  {
    slug: S.v14.slice(1), name: "Lenovo V14 G4 IRU",
    title: "Lenovo V14 G4 IRU i5-1335U 16GB 512GB văn phòng Đà Nẵng",
    desc: "Lenovo V14 G4 IRU: Core i5-1335U thế hệ 13, RAM 16GB, SSD 512GB, màn 14 inch FHD IPS chống chói, nặng 1.43 kg. Laptop văn phòng, sinh viên giá tốt tại Đà Nẵng, bảo hành 12 tháng.",
    intro: `<strong>Lenovo V14 G4 IRU</strong> là ${a("/laptop-van-phong", "laptop văn phòng")} 14 inch gọn nhẹ, giá dễ tiếp cận: Core i5-1335U thế hệ 13, RAM 16GB, SSD 512GB PCIe 4.0 và màn Full HD IPS chống chói, nặng khoảng 1.43 kg. Cấu hình RAM 16GB và CPU đời mới giúp máy dùng mượt nhiều năm cho học tập và công việc văn phòng. Nếu bạn đang tìm <strong>laptop sinh viên, văn phòng tại Đà Nẵng</strong> vừa túi tiền, máy có tại Laptop Chính Nguyễn – cửa hàng ${home()} có 4 chi nhánh.`,
    sections: [
      ["Core i5-1335U thế hệ 13", "Core i5-1335U có 10 nhân 12 luồng (2 nhân hiệu năng cao + 8 nhân tiết kiệm điện), xung tối đa 4.6 GHz. Chip xử lý mượt Word, Excel, Google Docs, họp Zoom/Teams, Canva và chỉnh ảnh nhẹ, đồng thời tiết kiệm điện nên máy chạy mát, êm."],
      ["RAM 16GB và SSD 512GB PCIe 4.0", "16GB RAM giúp mở cùng lúc nhiều tab Chrome, file Excel lớn và phần mềm họp online mà không bị chậm – mức RAM nhiều máy văn phòng cùng tầm giá chỉ có 8GB. SSD 512GB chuẩn PCIe 4.0 cho máy khởi động và mở ứng dụng nhanh, đủ chỗ lưu tài liệu học tập, công việc."],
      ["Màn 14 inch FHD IPS chống chói", "Màn 14 inch Full HD IPS độ sáng 300 nits, chống chói, nhìn rõ trong phòng học và văn phòng nhiều đèn. Độ phủ màu 45% NTSC phù hợp học tập, văn phòng, giải trí; không phù hợp công việc thiết kế cần màu chính xác."],
      ["Đủ cổng cho văn phòng", "Máy có cổng LAN RJ45 cho mạng dây ổn định, HDMI để xuất máy chiếu, USB-C hỗ trợ sạc và xuất hình, USB-A và jack tai nghe. Pin 38Wh đáp ứng các buổi học, buổi họp ngắn; nếu làm việc cả ngày xa ổ điện nên mang theo sạc."],
    ],
    fit: ["Sinh viên các ngành kinh tế, ngôn ngữ, sư phạm.", "Nhân viên văn phòng, kế toán, hành chính.", "Doanh nghiệp nhỏ trang bị máy cho nhân viên.", "Người cần máy mới đời, RAM 16GB với ngân sách tiết kiệm."],
    avoid: `Cần màn 15.6 inch và CPU dòng H mạnh hơn, xem ${a(S.slim3, "Lenovo IdeaPad Slim 3 i7-13620H")}. Ưu tiên độ bền doanh nghiệp, có ${a(S.t14g3, "ThinkPad T14 Gen 3 i7-1260P")} và ${a(S.lat5440, "Dell Latitude 5440 i7-1355U")}. Ngân sách thấp hơn có ${a(S.lat5420, "Dell Latitude 5420 i5-1145G7")}. Xem thêm tất cả ${a("/lenovo", "laptop Lenovo")}.`,
    lead: "Lenovo V14 G4 IRU đang có tại Laptop Chính Nguyễn. Bạn ghé cửa hàng gần nhất để xem máy và được tư vấn chọn cấu hình phù hợp:",
    faq: [
      ["Lenovo V14 G4 có phù hợp cho sinh viên không?", `Rất phù hợp. Máy nhẹ, RAM 16GB và SSD 512GB đủ cho học tập, làm đồ án văn phòng, học online. Xem thêm ${B.sv}.`],
      ["Máy có chơi game được không?", "Chơi được game nhẹ như Liên Minh Huyền Thoại, FC Online ở thiết lập thấp nhờ đồ họa tích hợp. Máy không dành cho game nặng hoặc đồ họa 3D."],
      ["Core i5-1335U khác gì Core i5 thế hệ 11?", "Thế hệ 13 có nhiều nhân hơn (10 nhân so với 4 nhân), xử lý đa nhiệm tốt hơn và tiết kiệm điện hơn, dùng lâu dài ổn định hơn."],
      ["Máy có được bảo hành không?", `Bảo hành 12 tháng, dùng thử 15 ngày lỗi 1 đổi 1, miễn phí cài đặt phần mềm. Xem ${a("/chinh-sach/bao-hanh", "chính sách bảo hành")}.`],
    ],
    more: `${B.sv15} · ${B.i5i7}`,
  },
];

export const PRODUCT_ARTICLES_2026_12: ProductArticle[] = DRAFTS.map(build);
