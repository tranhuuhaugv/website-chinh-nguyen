// Bộ nội dung SEO + FAQ chuẩn từ khóa Đà Nẵng cho 12 danh mục laptop trọng điểm.
// Nguyên tắc: chỉ nêu chính sách & địa chỉ CÓ THẬT của Laptop Chính Nguyễn
// (bảo hành CHIP-RAM-SSD 12 tháng, phần cứng lỗi 1 đổi 1 03 tháng, 15–20 ngày
// đầu không ưng ý đổi mẫu mới KHÔNG mất phí, vệ sinh & phần mềm trọn đời, trả
// góp, thu cũ đổi mới, cơ sở Đỗ Quang / Trần Cao Vân / Nguyễn Hoàng / Hội An).
//
// Cách dùng:
// 1. CategoryView tự dùng làm nội dung dự phòng khi danh mục trong DB chưa soạn.
// 2. Chạy `npm run db:seed-category-seo` để nạp thẳng vào DB (chỉ điền ô trống,
//    không ghi đè bài admin đã viết) -> admin chỉnh sửa tự do trong giao diện quản trị.

export interface CategorySeoPack {
  metaTitle: string;
  metaDescription: string;
  seoContent: string;
  faq: { q: string; a: string }[];
}

export const CATEGORY_SEO_DEFAULTS: Record<string, CategorySeoPack> = {
  "laptop-cu": {
    metaTitle: "Laptop cũ Đà Nẵng Like New giá tốt, bảo hành 12 tháng",
    metaDescription:
      "Mua laptop cũ Đà Nẵng uy tín tại Laptop Chính Nguyễn: Dell Latitude, Lenovo ThinkPad, HP EliteBook, MacBook Like New. Bảo hành CHIP-RAM-SSD 12 tháng, phần cứng lỗi 1 đổi 1 03 tháng, 15–20 ngày đầu đổi mẫu không mất phí.",
    seoContent: `
      <h2>Mua laptop cũ Đà Nẵng uy tín tại Laptop Chính Nguyễn</h2>
      <p>Nếu bạn đang tìm địa chỉ mua <strong>laptop cũ Đà Nẵng</strong> chất lượng, giá hợp lý cho sinh viên, dân văn phòng hay kỹ thuật, <strong>Laptop Chính Nguyễn</strong> mang đến đa dạng mẫu laptop Like New đã qua quy trình kiểm tra phần cứng nghiêm ngặt trước khi lên kệ.</p>
      <h3>Vì sao nhiều khách hàng tại Đà Nẵng chọn laptop cũ Like New?</h3>
      <ul>
        <li><strong>Tối ưu ngân sách:</strong> Cùng một số tiền, laptop doanh nhân cũ (Dell Latitude, ThinkPad, HP EliteBook, Dell XPS, Precision) có độ hoàn thiện khung vỏ, bàn phím và màn hình vượt trội máy mới phổ thông.</li>
        <li><strong>Kiểm định kỹ từng chi tiết:</strong> Kỹ thuật viên test kỹ màn hình, pin, bàn phím, loa, webcam, cổng kết nối và nhiệt độ hoạt động trước khi bàn giao.</li>
        <li><strong>Chính sách rõ ràng:</strong> Bảo hành <strong>CHIP - RAM - SSD 12 tháng</strong>, bảo hành <strong>phần cứng lỗi 1 đổi 1 trong 03 tháng</strong>, <strong>15–20 ngày đầu sử dụng không ưng ý đổi mẫu mới KHÔNG mất phí</strong> và hỗ trợ <strong>vệ sinh máy, cài đặt phần mềm trọn đời</strong>.</li>
      </ul>
      <h3>Xem và test máy trực tiếp tại Đà Nẵng</h3>
      <p>Bạn có thể đến trực tiếp các chi nhánh của Laptop Chính Nguyễn tại <strong>175/8 Đỗ Quang</strong>, <strong>605 Trần Cao Vân</strong>, <strong>306/14 Nguyễn Hoàng (Đà Nẵng)</strong> hoặc cơ sở Hội An để cầm máy trải nghiệm thực tế và được kỹ thuật viên tư vấn đúng cấu hình theo nhu cầu.</p>
    `,
    faq: [
      {
        q: "Mua laptop cũ tại Đà Nẵng ở Laptop Chính Nguyễn có được kiểm tra máy kỹ trước khi mua không?",
        a: "Có. Bạn hoàn toàn có thể xem ngoại hình, kiểm tra màn hình, pin, phím, loa và test hiệu năng thực tế trực tiếp tại cửa hàng cùng kỹ thuật viên trước khi thanh toán.",
      },
      {
        q: "Laptop cũ Like New được bảo hành và đổi máy như thế nào?",
        a: "Bảo hành CHIP - RAM - SSD theo máy 12 tháng, bảo hành phần cứng lỗi 1 đổi 1 trong 03 tháng, 15–20 ngày đầu sử dụng không ưng ý đổi mẫu mới KHÔNG mất phí và hỗ trợ vệ sinh máy, cài đặt phần mềm trọn đời.",
      },
      {
        q: "Cửa hàng có hỗ trợ nâng cấp RAM/SSD cho laptop cũ không?",
        a: "Có. Kỹ thuật viên hỗ trợ kiểm tra khả năng nâng cấp và lắp thêm RAM, ổ cứng SSD lấy liền ngay tại cửa hàng, cài đặt phần mềm cơ bản miễn phí.",
      },
      {
        q: "Sinh viên mua laptop cũ tại Đà Nẵng có hỗ trợ trả góp không?",
        a: "Có. Chính Nguyễn hỗ trợ trả góp thủ tục đơn giản, duyệt nhanh để sinh viên và người đi làm dễ dàng chia nhỏ chi phí.",
      },
    ],
  },

  "laptop-moi": {
    metaTitle: "Laptop mới chính hãng Đà Nẵng nguyên seal giá tốt",
    metaDescription:
      "Laptop mới chính hãng nguyên seal tại Đà Nẵng: Dell, Lenovo, HP, Asus, Acer, MSI, MacBook bảo hành chính hãng, hỗ trợ trả góp, thu cũ đổi mới tại Laptop Chính Nguyễn.",
    seoContent: `
      <h2>Laptop mới chính hãng tại Đà Nẵng — Nguyên seal, giá cạnh tranh</h2>
      <p><strong>Laptop Chính Nguyễn</strong> cung cấp các mẫu <strong>laptop mới Đà Nẵng</strong> chính hãng từ Dell, Lenovo, HP, Asus, Acer, MSI và Apple MacBook. Sản phẩm đầy đủ hộp, phụ kiện tiêu chuẩn và chế độ bảo hành minh bạch, phù hợp cho khách hàng cần máy đời mới cấu hình cao, pin tối ưu và trải nghiệm nguyên bản.</p>
      <h3>Ưu điểm khi mua laptop mới tại Laptop Chính Nguyễn</h3>
      <ul>
        <li><strong>Tư vấn trung thực theo nhu cầu:</strong> Gợi ý đúng dòng máy cho học tập, văn phòng, đồ họa hay gaming, tránh mua dư cấu hình gây lãng phí.</li>
        <li><strong>Hỗ trợ kỹ thuật trọn đời:</strong> Hỗ trợ vệ sinh máy và cài đặt phần mềm miễn phí trọn đời, chuyển dữ liệu từ máy cũ nhanh chóng tại chỗ.</li>
        <li><strong>Thu cũ lên đời &amp; Trả góp:</strong> Mang laptop cũ đến định giá minh bạch, trừ thẳng vào giá máy mới hoặc chọn hình thức trả góp linh hoạt.</li>
      </ul>
      <p>Ghé hệ thống cửa hàng tại Đà Nẵng (Đỗ Quang, Trần Cao Vân, Nguyễn Hoàng) hoặc liên hệ hotline để nhận báo giá mới nhất và giao hàng nhanh toàn quốc.</p>
    `,
    faq: [
      {
        q: "Laptop mới tại Chính Nguyễn có đầy đủ hộp và bảo hành không?",
        a: "Có. Laptop mới đầy đủ hộp, phụ kiện tiêu chuẩn từ nhà sản xuất và hưởng đầy đủ chính sách bảo hành chính hãng 12 tháng.",
      },
      {
        q: "Có thể mang laptop cũ đến đổi sang laptop mới không?",
        a: "Có. Chương trình thu cũ đổi mới tại Laptop Chính Nguyễn định giá máy cũ trực tiếp tại cửa hàng và trừ thẳng vào giá chiếc laptop mới bạn chọn.",
      },
      {
        q: "Cửa hàng có giao laptop mới tận nơi trong nội thành Đà Nẵng không?",
        a: "Có. Bạn có thể nhận máy tại cửa hàng hoặc đặt giao nhanh tận nơi tại Đà Nẵng và ship toàn quốc, kiểm tra máy khi nhận.",
      },
    ],
  },

  "laptop-gaming": {
    metaTitle: "Laptop Gaming Đà Nẵng RTX giá tốt, tản nhiệt mát, trả góp nhanh",
    metaDescription:
      "Mua laptop gaming tại Đà Nẵng ở Laptop Chính Nguyễn: Lenovo Legion/LOQ, Asus ROG/TUF, Acer Nitro, MSI, HP Victus card rời RTX. Bảo hành CHIP-RAM-SSD 12 tháng, phần cứng 1 đổi 1 03 tháng, đổi mẫu 15–20 ngày không mất phí.",
    seoContent: `
      <h2>Laptop Gaming Đà Nẵng — Chiến game mượt, dựng phim &amp; đồ họa khỏe</h2>
      <p>Tại <strong>Laptop Chính Nguyễn Đà Nẵng</strong>, bạn có thể dễ dàng chọn mua các dòng <strong>laptop gaming</strong> từ phổ thông đến cao cấp như <strong>Lenovo Legion / LOQ</strong>, <strong>Asus TUF / ROG Strix</strong>, <strong>Acer Nitro / Predator</strong>, <strong>HP Victus / Omen</strong> và <strong>MSI Gaming</strong> với mức giá cạnh tranh cho cả máy mới lẫn Like New.</p>
      <h3>Tiêu chí quan trọng khi chọn mua laptop gaming</h3>
      <ul>
        <li><strong>Card đồ họa (GPU):</strong> Các dòng NVIDIA GeForce RTX hỗ trợ DLSS và Ray Tracing giúp chơi mượt game Esports lẫn AAA, đồng thời tăng tốc render video và 3D.</li>
        <li><strong>CPU &amp; Tản nhiệt:</strong> Ưu tiên chip Intel Core H/HX hoặc AMD Ryzen H/HS đi cùng hệ thống 2 quạt tản nhiệt nhiều ống đồng để giữ hiệu năng ổn định khi chơi lâu.</li>
        <li><strong>Màn hình tần số quét cao:</strong> 144Hz – 165Hz cho chuyển động mượt mà, giảm xé hình; kết hợp RAM từ 16GB và SSD NVMe tốc độ cao.</li>
      </ul>
      <p>Mời bạn ghé trực tiếp cửa hàng tại Đà Nẵng để test thực tế màn hình, bàn phím LED, loa và nhiệt độ máy trước khi mua. Bảo hành CHIP - RAM - SSD 12 tháng, phần cứng lỗi 1 đổi 1 trong 03 tháng, 15–20 ngày đầu không ưng ý đổi mẫu mới KHÔNG mất phí và hỗ trợ vệ sinh máy, cài đặt phần mềm trọn đời.</p>
    `,
    faq: [
      {
        q: "Laptop gaming có dùng để học đồ họa, kiến trúc và dựng video được không?",
        a: "Rất tốt. Nhờ CPU dòng H hiệu năng cao, card rời RTX và tản nhiệt khỏe, laptop gaming xử lý mượt Premiere, After Effects, AutoCAD, SketchUp, Blender và Lumion.",
      },
      {
        q: "Mua laptop gaming cũ tại Đà Nẵng cần lưu ý gì?",
        a: "Nên kiểm tra kỹ nhiệt độ CPU/GPU khi tải nặng, tình trạng quạt tản nhiệt, bản lề, điểm chết màn hình và sạc zin đúng công suất. Tại Chính Nguyễn, kỹ thuật viên đã kiểm tra sẵn và cho bạn test lại trực tiếp cùng bảo hành 12 tháng.",
      },
      {
        q: "Có hỗ trợ nâng cấp thêm RAM 16GB/32GB và ổ SSD thứ 2 không?",
        a: "Có. Đa số laptop gaming đều có 2 khe RAM và 2 khe SSD NVMe, cửa hàng hỗ trợ nâng cấp trực tiếp lấy ngay.",
      },
    ],
  },

  "laptop-do-hoa": {
    metaTitle: "Laptop Đồ họa — Máy trạm Workstation Đà Nẵng giá tốt, chuẩn màu",
    metaDescription:
      "Mua laptop đồ họa, máy trạm Workstation tại Đà Nẵng: Dell Precision, Lenovo ThinkPad P-Series, HP ZBook, MacBook Pro. Card rời khỏe, màn hình chuẩn màu, bảo hành 12 tháng tại Chính Nguyễn.",
    seoContent: `
      <h2>Laptop Đồ họa &amp; Máy trạm (Workstation) tại Đà Nẵng</h2>
      <p>Sinh viên kiến trúc, xây dựng, cơ khí, thiết kế 2D/3D hay editor chuyên nghiệp tại Đà Nẵng cần một chiếc máy <strong>bền bỉ, ổn định khi render liên tục và màn hình chuẩn màu</strong>. <strong>Laptop Chính Nguyễn</strong> chuyên cung cấp các dòng máy trạm di động danh tiếng như <strong>Dell Precision</strong>, <strong>Lenovo ThinkPad P-Series</strong>, <strong>HP ZBook</strong> và các mẫu laptop đồ họa card rời mạnh mẽ.</p>
      <h3>Cấu hình phù hợp cho từng nhóm phần mềm đồ họa</h3>
      <ul>
        <li><strong>Thiết kế 2D (Photoshop, Illustrator, Figma):</strong> CPU Core i5/i7 hoặc Apple Silicon, RAM 16GB, màn hình độ phủ màu 100% sRGB.</li>
        <li><strong>Kỹ thuật &amp; 3D (AutoCAD, Revit, SolidWorks, 3ds Max, SketchUp, Lumion):</strong> Máy trạm Workstation card NVIDIA Quadro/RTX A-series hoặc RTX, RAM 16GB–32GB, SSD NVMe 512GB–1TB.</li>
        <li><strong>Dựng phim (Premiere Pro, DaVinci Resolve, After Effects):</strong> CPU đa nhân hiệu năng cao kết hợp GPU rời có VRAM lớn giúp xem trước timeline mượt mà và xuất file nhanh.</li>
      </ul>
      <p>Ghé cửa hàng Laptop Chính Nguyễn tại Đà Nẵng để cài thử phần mềm chuyên ngành, kiểm tra độ chuẩn màu màn hình và nhận tư vấn cấu hình vừa vặn ngân sách nhất — bảo hành CHIP - RAM - SSD 12 tháng, phần cứng lỗi 1 đổi 1 trong 03 tháng, 15–20 ngày đầu đổi mẫu mới KHÔNG mất phí và vệ sinh máy, cài đặt phần mềm trọn đời.</p>
    `,
    faq: [
      {
        q: "Máy trạm Workstation (Dell Precision, ThinkPad P, HP ZBook) khác gì laptop gaming?",
        a: "Máy trạm Workstation được tối ưu driver chuyên dụng cho phần mềm CAD/3D/kỹ thuật, khung vỏ chuẩn quân đội cực kỳ bền bỉ, chạy render liên tục ổn định và dễ nâng cấp RAM/ổ cứng dung lượng lớn.",
      },
      {
        q: "Làm đồ họa nên chọn RAM bao nhiêu GB?",
        a: "Tối thiểu 16GB cho thiết kế 2D/CAD cơ bản; nếu bạn làm Revit, 3D nặng, Lumion hoặc dựng video 4K nên chọn 32GB để tránh tràn RAM.",
      },
      {
        q: "Mua máy trạm đồ họa cũ tại Đà Nẵng được bảo hành như thế nào?",
        a: "Tất cả máy trạm Workstation Like New tại Chính Nguyễn đều được bảo hành CHIP - RAM - SSD 12 tháng, phần cứng lỗi 1 đổi 1 trong 03 tháng, 15–20 ngày đầu không ưng ý đổi mẫu mới KHÔNG mất phí và hỗ trợ vệ sinh, cài phần mềm trọn đời.",
      },
    ],
  },

  "laptop-van-phong": {
    metaTitle: "Laptop văn phòng & sinh viên Đà Nẵng mỏng nhẹ, pin bền giá tốt",
    metaDescription:
      "Mua laptop văn phòng, sinh viên tại Đà Nẵng: Dell Latitude/Inspiron, Lenovo ThinkPad/IdeaPad, HP EliteBook/Pavilion, Asus Zenbook, MacBook Air. Mỏng nhẹ, mượt Office, bảo hành 12 tháng.",
    seoContent: `
      <h2>Laptop văn phòng &amp; sinh viên Đà Nẵng — Mỏng nhẹ, gõ sướng, bền bỉ</h2>
      <p>Với dân văn phòng, kế toán, giáo viên và sinh viên các trường đại học tại Đà Nẵng, một chiếc <strong>laptop văn phòng</strong> lý tưởng cần hội tụ 4 yếu tố: <strong>gọn nhẹ dễ mang theo, bàn phím gõ êm, màn hình chống chói dịu mắt và hoạt động ổn định nhiều năm</strong>.</p>
      <h3>Những dòng laptop văn phòng được ưa chuộng nhất tại Chính Nguyễn</h3>
      <ul>
        <li><strong>Lenovo ThinkPad &amp; Dell Latitude:</strong> Bàn phím gõ hàng đầu, độ bền cao, chạy mượt Word, Excel nặng, phần mềm kế toán và duyệt hàng chục tab trình duyệt.</li>
        <li><strong>HP EliteBook, Asus Zenbook, Dell XPS &amp; MacBook Air:</strong> Thiết kế vỏ kim loại thanh lịch, trọng lượng nhẹ chỉ khoảng 1.1–1.4kg, pin tốt cho cả ngày học tập và họp hành.</li>
      </ul>
      <p>Đến ngay các cửa hàng Laptop Chính Nguyễn tại Đà Nẵng để so sánh trực tiếp độ mỏng nhẹ, bàn phím và màn hình. Mọi máy đều đi kèm bảo hành CHIP - RAM - SSD 12 tháng, phần cứng lỗi 1 đổi 1 trong 03 tháng, 15–20 ngày đầu không ưng ý đổi mẫu mới KHÔNG mất phí và hỗ trợ vệ sinh máy, cài đặt phần mềm trọn đời.</p>
    `,
    faq: [
      {
        q: "Laptop văn phòng cần cấu hình như thế nào để dùng ổn 4–5 năm?",
        a: "Bạn nên chọn CPU từ Intel Core i5 hoặc AMD Ryzen 5 (hoặc Apple M-series), RAM 16GB (hoặc 8GB nâng cấp được) và ổ cứng SSD NVMe từ 256GB–512GB.",
      },
      {
        q: "Kế toán, nhập liệu nhiều số có mẫu laptop nào có bàn phím số riêng không?",
        a: "Có. Các mẫu màn hình 15.6 inch như Dell Latitude/Inspiron 15, Lenovo ThinkPad/IdeaPad 15 hay HP ProBook/Pavilion 15 đều có cụm phím số Numpad riêng rất tiện nhập liệu.",
      },
      {
        q: "Cửa hàng có hỗ trợ cài đặt Office và phần mềm học tập miễn phí không?",
        a: "Có. Kỹ thuật viên của Chính Nguyễn hỗ trợ cài đặt phần mềm văn phòng, trình duyệt, bộ gõ và chuyển dữ liệu hoàn toàn miễn phí.",
      },
    ],
  },

  dell: {
    metaTitle: "Laptop Dell Đà Nẵng cũ, mới chính hãng giá tốt — XPS, Latitude, Precision",
    metaDescription:
      "Mua laptop Dell tại Đà Nẵng uy tín ở Laptop Chính Nguyễn: Dell Latitude, Dell XPS, Dell Precision, Dell Inspiron cũ & mới. Bảo hành CHIP-RAM-SSD 12 tháng, 1 đổi 1 phần cứng 03 tháng, đổi mẫu 15–20 ngày không mất phí.",
    seoContent: `
      <h2>Laptop Dell Đà Nẵng — Bền bỉ, dễ nâng cấp, giữ giá tốt</h2>
      <p><strong>Dell</strong> luôn là thương hiệu laptop được tin dùng hàng đầu tại Đà Nẵng nhờ độ bền cao, linh kiện phổ biến dễ bảo trì và dải sản phẩm phủ kín mọi nhu cầu — từ sinh viên, văn phòng cho đến doanh nhân và kỹ sư đồ họa.</p>
      <h3>Các dòng laptop Dell nổi bật tại Laptop Chính Nguyễn</h3>
      <ul>
        <li><strong>Dell Latitude:</strong> Dòng laptop doanh nhân siêu bền, bàn phím êm, cổng kết nối đầy đủ, tối ưu nhất trong phân khúc văn phòng &amp; sinh viên.</li>
        <li><strong>Dell XPS:</strong> Thiết kế viền siêu mỏng, vỏ nhôm cao cấp, màn hình cực sắc nét dành cho doanh nhân và người làm sáng tạo.</li>
        <li><strong>Dell Precision:</strong> Máy trạm Workstation chuyên đồ họa 3D, AutoCAD, Revit, kỹ thuật nặng.</li>
        <li><strong>Dell Inspiron / Vostro / Gaming G-Series:</strong> Giá hợp lý, thiết kế trẻ trung cho học tập, văn phòng và giải trí.</li>
      </ul>
      <p>Ghé hệ thống cửa hàng Laptop Chính Nguyễn tại Đà Nẵng (Đỗ Quang, Trần Cao Vân, Nguyễn Hoàng) để xem trực tiếp nhiều cấu hình laptop Dell có sẵn — bảo hành CHIP - RAM - SSD 12 tháng, phần cứng lỗi 1 đổi 1 trong 03 tháng, 15–20 ngày đầu đổi mẫu mới KHÔNG mất phí và vệ sinh, cài phần mềm trọn đời.</p>
    `,
    faq: [
      {
        q: "Nên chọn Dell Latitude hay Dell Inspiron cho sinh viên và văn phòng?",
        a: "Nếu ưu tiên độ bền khung vỏ, chạy ổn định lâu dài và mức giá tiết kiệm ở phân khúc Like New thì Dell Latitude là lựa chọn vượt trội. Nếu thích kiểu dáng trẻ trung hoặc máy mới đời mới, bạn có thể chọn Dell Inspiron.",
      },
      {
        q: "Laptop Dell tại Chính Nguyễn có dễ nâng cấp RAM và SSD không?",
        a: "Đa số các dòng Dell Latitude, Inspiron và Precision đều có khe cắm rời cho phép nâng cấp RAM/SSD nhanh chóng. Riêng một số mẫu Dell XPS siêu mỏng có RAM hàn liền bo mạch nên bạn nên chọn mức 16GB ngay từ đầu.",
      },
      {
        q: "Chính sách bảo hành laptop Dell cũ tại Đà Nẵng như thế nào?",
        a: "Mọi laptop Dell tại Laptop Chính Nguyễn được bảo hành CHIP - RAM - SSD 12 tháng, phần cứng lỗi 1 đổi 1 trong 03 tháng, 15–20 ngày đầu không ưng ý đổi mẫu mới KHÔNG mất phí và hỗ trợ vệ sinh máy, cài đặt phần mềm trọn đời.",
      },
    ],
  },

  lenovo: {
    metaTitle: "Laptop Lenovo Đà Nẵng — ThinkPad, Legion, LOQ, IdeaPad cũ & mới giá tốt",
    metaDescription:
      "Mua laptop Lenovo tại Đà Nẵng ở Laptop Chính Nguyễn: Lenovo ThinkPad bền bỉ, Lenovo Legion/LOQ Gaming, IdeaPad. Bảo hành CHIP-RAM-SSD 12 tháng, phần cứng 1 đổi 1 03 tháng, đổi mẫu 15–20 ngày không mất phí.",
    seoContent: `
      <h2>Laptop Lenovo Đà Nẵng — ThinkPad huyền thoại &amp; Legion hiệu năng đỉnh</h2>
      <p><strong>Lenovo</strong> chinh phục người dùng Đà Nẵng ở cả hai thái cực: dòng <strong>ThinkPad</strong> nổi tiếng với bàn phím gõ sướng nhất thế giới và độ bền chuẩn doanh nghiệp, cùng dòng <strong>Legion / LOQ</strong> được đánh giá là một trong những laptop gaming tản nhiệt tốt và thiết kế tinh tế nhất hiện nay.</p>
      <h3>Các dòng laptop Lenovo phổ biến tại Chính Nguyễn</h3>
      <ul>
        <li><strong>Lenovo ThinkPad (T-Series, X1 Carbon, P-Series):</strong> Lựa chọn số 1 của lập trình viên, kỹ sư, doanh nhân nhờ độ bền vượt trội và bàn phím hành trình sâu.</li>
        <li><strong>Lenovo Legion &amp; LOQ:</strong> Laptop gaming / đồ họa mạnh mẽ, tản nhiệt mát, màn hình chuẩn màu sắc nét.</li>
        <li><strong>Lenovo IdeaPad &amp; Yoga:</strong> Thiết kế hiện đại, gọn nhẹ, giá dễ tiếp cận cho sinh viên và nhân viên văn phòng.</li>
      </ul>
      <p>Mời bạn ghé trực tiếp hệ thống cửa hàng Laptop Chính Nguyễn tại Đà Nẵng để trải nghiệm gõ thử bàn phím ThinkPad và test hiệu năng Legion/IdeaPad — bảo hành CHIP - RAM - SSD 12 tháng, phần cứng lỗi 1 đổi 1 trong 03 tháng, 15–20 ngày đầu đổi mẫu mới KHÔNG mất phí và vệ sinh, cài phần mềm trọn đời.</p>
    `,
    faq: [
      {
        q: "Sinh viên CNTT / lập trình tại Đà Nẵng có nên mua Lenovo ThinkPad không?",
        a: "Rất nên. ThinkPad có bàn phím gõ cực thoải mái khi code nhiều giờ, hỗ trợ Linux/Windows tốt, tản nhiệt ổn định và khung vỏ bền bỉ theo suốt 4–5 năm đại học.",
      },
      {
        q: "Lenovo Legion và Lenovo LOQ khác nhau điểm gì?",
        a: "Lenovo LOQ là dòng gaming tầm trung dễ tiếp cận với hiệu năng/giá rất tốt, còn Lenovo Legion thuộc phân khúc cao cấp hơn với khung vỏ chắc chắn, màn hình độ phân giải/độ phủ màu cao và hệ thống tản nhiệt mạnh hơn.",
      },
      {
        q: "Mua laptop Lenovo tại Chính Nguyễn có được kiểm tra và cài phần mềm miễn phí không?",
        a: "Có. Bạn được kiểm tra máy trực tiếp tại cửa hàng, cài đặt Windows & phần mềm học tập/làm việc miễn phí và hưởng bảo hành 12 tháng.",
      },
    ],
  },

  hp: {
    metaTitle: "Laptop HP Đà Nẵng — EliteBook, Pavilion, Victus, ZBook giá tốt",
    metaDescription:
      "Mua laptop HP cũ & mới tại Đà Nẵng ở Laptop Chính Nguyễn: HP EliteBook, Envy, Pavilion, Victus Gaming, ZBook. Bảo hành CHIP-RAM-SSD 12 tháng, 1 đổi 1 phần cứng 03 tháng, đổi mẫu 15–20 ngày không mất phí.",
    seoContent: `
      <h2>Laptop HP Đà Nẵng — Thiết kế thanh lịch, hoàn thiện tinh tế</h2>
      <p><strong>Laptop HP</strong> được đông đảo khách hàng văn phòng, sinh viên và doanh nhân tại Đà Nẵng yêu thích nhờ thiết kế vỏ nhôm sang trọng, trọng lượng nhẹ, loa hay và mức giá rất cân đối với hiệu năng.</p>
      <h3>Các dòng laptop HP nổi bật tại Laptop Chính Nguyễn</h3>
      <ul>
        <li><strong>HP EliteBook &amp; ProBook:</strong> Vỏ nhôm bạc sang trọng, bền bỉ chuẩn doanh nghiệp, bảo mật cao — rất được ưa chuộng ở phân khúc laptop cũ Like New văn phòng.</li>
        <li><strong>HP Pavilion &amp; Envy:</strong> Kiểu dáng hiện đại, màn hình đẹp, phù hợp sinh viên, nhân viên văn phòng và người sáng tạo nội dung.</li>
        <li><strong>HP Victus &amp; ZBook:</strong> Hiệu năng mạnh mẽ với card rời cho game thủ, kiến trúc sư và dân đồ họa.</li>
      </ul>
      <p>Ghé ngay hệ thống cửa hàng Laptop Chính Nguyễn tại Đà Nẵng để trải nghiệm thực tế và nhận ưu đãi bảo hành CHIP - RAM - SSD 12 tháng, phần cứng lỗi 1 đổi 1 trong 03 tháng, 15–20 ngày đầu không ưng ý đổi mẫu mới KHÔNG mất phí và vệ sinh máy, cài đặt phần mềm trọn đời.</p>
    `,
    faq: [
      {
        q: "HP EliteBook cũ có bền và đẹp không?",
        a: "Rất bền và đẹp. HP EliteBook sở hữu khung vỏ hợp kim nhôm nguyên khối ít bám vân tay, bàn phím dễ gõ và linh kiện bền bỉ, là lựa chọn hàng đầu cho dân văn phòng và sinh viên.",
      },
      {
        q: "HP Victus có phù hợp vừa học kỹ thuật vừa chơi game không?",
        a: "Rất phù hợp. HP Victus có thiết kế tối giản lịch sự (dễ mang lên giảng đường hoặc đi làm) nhưng bên trong trang bị CPU hiệu năng cao và card rời RTX mạnh mẽ.",
      },
      {
        q: "Laptop HP tại Chính Nguyễn có hỗ trợ trả góp không?",
        a: "Có. Cửa hàng hỗ trợ trả góp nhanh gọn cho tất cả các mẫu laptop HP mới và Like New.",
      },
    ],
  },

  asus: {
    metaTitle: "Laptop Asus Đà Nẵng — Zenbook, Vivobook, TUF & ROG Gaming giá tốt",
    metaDescription:
      "Mua laptop Asus chính hãng & Like New tại Đà Nẵng ở Laptop Chính Nguyễn: Vivobook, Zenbook, TUF Gaming, ROG Strix. Bảo hành CHIP-RAM-SSD 12 tháng, phần cứng 1 đổi 1 03 tháng, đổi mẫu 15–20 ngày không mất phí.",
    seoContent: `
      <h2>Laptop Asus Đà Nẵng — Đa dạng từ Vivobook, Zenbook đến ROG/TUF Gaming</h2>
      <p><strong>Asus</strong> là một trong những thương hiệu sáng tạo và có nhiều phân khúc laptop hấp dẫn nhất tại Đà Nẵng: từ <strong>Vivobook</strong> giá tốt cho sinh viên, <strong>Zenbook</strong> siêu mỏng màn hình sắc nét cho tới <strong>TUF Gaming / ROG Strix</strong> mạnh mẽ cho game thủ và người làm đồ họa.</p>
      <h3>Gợi ý chọn dòng laptop Asus phù hợp</h3>
      <ul>
        <li><strong>Asus Vivobook:</strong> Thiết kế trẻ trung, cấu hình tốt trong tầm giá, nhiều mẫu có màn hình lớn và bàn phím số tiện lợi.</li>
        <li><strong>Asus Zenbook:</strong> Ultrabook cao cấp siêu mỏng nhẹ, hoàn thiện kim loại, màn hình hiển thị đẹp rực rỡ.</li>
        <li><strong>Asus TUF Gaming &amp; ROG:</strong> Hiệu năng đồ họa cao với card RTX, tản nhiệt tốt, màn hình tần số quét cao cho gaming và dựng video.</li>
      </ul>
      <p>Ghé Laptop Chính Nguyễn Đà Nẵng để xem máy trực tiếp, nhận tư vấn 1-1 cùng chế độ bảo hành CHIP - RAM - SSD 12 tháng, phần cứng lỗi 1 đổi 1 trong 03 tháng, 15–20 ngày đầu không ưng ý đổi mẫu mới KHÔNG mất phí và hỗ trợ vệ sinh, cài phần mềm trọn đời.</p>
    `,
    faq: [
      {
        q: "Asus TUF Gaming và Asus ROG khác nhau như thế nào?",
        a: "Asus TUF Gaming tập trung vào độ bền và hiệu năng/giá dễ tiếp cận, còn Asus ROG (Strix, Zephyrus) là dòng cao cấp hơn với màn hình chuẩn màu cao, thiết kế nổi bật và tản nhiệt tối ưu hơn.",
      },
      {
        q: "Sinh viên nên chọn Asus Vivobook hay Zenbook?",
        a: "Vivobook có mức giá tiết kiệm và đa dạng kích thước màn hình cho sinh viên phổ thông; nếu bạn cần máy siêu mỏng nhẹ, vỏ kim loại và pin bền hơn khi di chuyển nhiều thì Zenbook là lựa chọn rất đáng cân nhắc.",
      },
      {
        q: "Mua laptop Asus tại Chính Nguyễn có được bảo hành tại Đà Nẵng không?",
        a: "Có. Bạn được bảo hành 12 tháng và hỗ trợ kỹ thuật trực tiếp tại các cơ sở của Laptop Chính Nguyễn tại Đà Nẵng.",
      },
    ],
  },

  acer: {
    metaTitle: "Laptop Acer Đà Nẵng — Nitro Gaming, Aspire, Swift chính hãng giá tốt",
    metaDescription:
      "Mua laptop Acer tại Đà Nẵng ở Laptop Chính Nguyễn: Acer Nitro Gaming, Acer Aspire văn phòng sinh viên, Acer Swift mỏng nhẹ. Giá tốt mỗi ngày, bảo hành 12 tháng, hỗ trợ trả góp.",
    seoContent: `
      <h2>Laptop Acer Đà Nẵng — Cấu hình khỏe trong tầm giá dễ tiếp cận</h2>
      <p><strong>Acer</strong> luôn nổi bật với tỷ lệ <strong>cấu hình trên giá thành rất tốt</strong>, đặc biệt phù hợp với học sinh, sinh viên và game thủ tại Đà Nẵng muốn tối ưu chi phí mà vẫn có hiệu năng cao.</p>
      <h3>Các dòng laptop Acer tiêu biểu tại Chính Nguyễn</h3>
      <ul>
        <li><strong>Acer Nitro &amp; Predator:</strong> Dòng laptop gaming quốc dân, tản nhiệt khỏe, dễ nâng cấp RAM/SSD, chơi game mượt và làm đồ họa tốt.</li>
        <li><strong>Acer Aspire:</strong> Laptop học tập &amp; văn phòng giá hợp lý, đáp ứng tốt nhu cầu hằng ngày.</li>
        <li><strong>Acer Swift:</strong> Mỏng nhẹ, thời trang, pin ổn định cho người hay di chuyển.</li>
      </ul>
      <p>Đến trực tiếp Laptop Chính Nguyễn Đà Nẵng để trải nghiệm và kiểm tra máy trước khi mua — bảo hành CHIP - RAM - SSD 12 tháng, phần cứng lỗi 1 đổi 1 trong 03 tháng, 15–20 ngày đầu đổi mẫu mới KHÔNG mất phí và vệ sinh máy, cài phần mềm trọn đời.</p>
    `,
    faq: [
      {
        q: "Acer Nitro có dễ nâng cấp RAM và ổ cứng không?",
        a: "Có. Đa số các dòng Acer Nitro đều thiết kế 2 khe RAM và 2 khe SSD M.2 giúp bạn nâng cấp rất dễ dàng ngay tại cửa hàng.",
      },
      {
        q: "Mua laptop Acer cũ/mới tại Chính Nguyễn có hỗ trợ trả góp không?",
        a: "Có. Cửa hàng hỗ trợ trả góp linh hoạt và chương trình thu cũ đổi mới giúp bạn dễ dàng sở hữu chiếc laptop Acer ưng ý.",
      },
    ],
  },

  msi: {
    metaTitle: "Laptop MSI Đà Nẵng — Gaming Katana, GF/Thin, Modern chính hãng giá tốt",
    metaDescription:
      "Mua laptop MSI tại Đà Nẵng ở Laptop Chính Nguyễn: MSI Gaming hiệu năng cao, MSI Modern mỏng nhẹ. Bảo hành CHIP-RAM-SSD 12 tháng, phần cứng 1 đổi 1 03 tháng, 15–20 ngày đầu đổi mẫu không mất phí.",
    seoContent: `
      <h2>Laptop MSI Đà Nẵng — Mạnh mẽ cho Gaming &amp; Tinh gọn cho Văn phòng</h2>
      <p><strong>MSI</strong> là thương hiệu quen thuộc với cộng đồng game thủ và người dùng sáng tạo tại Đà Nẵng. Không chỉ mạnh ở các dòng <strong>MSI Gaming</strong> (Thin/GF, Cyborg, Katana, Bravo), MSI còn ghi điểm ở dòng <strong>MSI Modern &amp; Prestige</strong> mỏng nhẹ, lịch lãm cho dân văn phòng.</p>
      <h3>Lợi ích khi mua laptop MSI tại Laptop Chính Nguyễn</h3>
      <ul>
        <li>Đa dạng cấu hình từ văn phòng gọn nhẹ đến gaming card rời RTX.</li>
        <li>Bảo hành CHIP - RAM - SSD 12 tháng, phần cứng lỗi 1 đổi 1 trong 03 tháng.</li>
        <li>15–20 ngày đầu sử dụng không ưng ý đổi mẫu mới KHÔNG mất phí, hỗ trợ vệ sinh máy &amp; cài đặt phần mềm trọn đời.</li>
      </ul>
    `,
    faq: [
      {
        q: "Laptop MSI có những dòng nào cho sinh viên không chơi game?",
        a: "Dòng MSI Modern có thiết kế mỏng nhẹ, bàn phím gõ tốt, mức giá dễ tiếp cận — rất phù hợp cho sinh viên kinh tế, văn phòng và học tập hằng ngày.",
      },
      {
        q: "Mua laptop MSI tại Chính Nguyễn Đà Nẵng được bảo hành bao lâu?",
        a: "Tất cả laptop MSI tại cửa hàng được bảo hành CHIP - RAM - SSD 12 tháng, phần cứng lỗi 1 đổi 1 trong 03 tháng, 15–20 ngày đầu đổi mẫu mới KHÔNG mất phí và hỗ trợ vệ sinh, cài phần mềm trọn đời.",
      },
    ],
  },

  macbook: {
    metaTitle: "MacBook Đà Nẵng — MacBook Air & MacBook Pro M1, M2, M3 giá tốt",
    metaDescription:
      "Mua MacBook cũ Like New & mới tại Đà Nẵng ở Laptop Chính Nguyễn: MacBook Air M1/M2/M3, MacBook Pro. Bảo hành CHIP-RAM-SSD 12 tháng, phần cứng 1 đổi 1 03 tháng, 15–20 ngày đầu đổi mẫu không mất phí.",
    seoContent: `
      <h2>MacBook Đà Nẵng — Mỏng nhẹ đẳng cấp, pin lâu, mượt mà nhiều năm</h2>
      <p><strong>Apple MacBook</strong> là lựa chọn hàng đầu tại Đà Nẵng cho doanh nhân, lập trình viên, marketer, designer và sinh viên nhờ thiết kế nhôm nguyên khối tinh xảo, màn hình Retina siêu nét, bàn di chuột Force Touch mượt mà và thời lượng pin vượt trội trên dòng chip Apple Silicon (M1, M2, M3…).</p>
      <h3>Nên chọn MacBook Air hay MacBook Pro?</h3>
      <ul>
        <li><strong>MacBook Air (M1 / M2 / M3):</strong> Siêu mỏng nhẹ, không quạt êm ái, pin dùng trọn ngày — hoàn hảo cho văn phòng, học tập, kinh doanh, lập trình web và thiết kế 2D.</li>
        <li><strong>MacBook Pro:</strong> Có quạt tản nhiệt chủ động, màn hình độ sáng cao, loa xuất sắc và hiệu năng duy trì ổn định — lý tưởng cho dựng video, thiết kế đồ họa chuyên sâu và lập trình nặng.</li>
      </ul>
      <h3>Yên tâm khi mua MacBook tại Laptop Chính Nguyễn Đà Nẵng</h3>
      <p>Tất cả MacBook cũ Like New đều được kiểm tra kỹ tình trạng pin (số lần sạc), màn hình, phím, loa, cổng kết nối và đảm bảo sạch tài khoản iCloud/MDM trước khi giao. Hưởng trọn <strong>bảo hành CHIP - RAM - SSD 12 tháng</strong>, <strong>phần cứng lỗi 1 đổi 1 trong 03 tháng</strong>, <strong>15–20 ngày đầu sử dụng không ưng ý đổi mẫu mới KHÔNG mất phí</strong> và <strong>vệ sinh máy, cài đặt phần mềm trọn đời</strong> tại các cơ sở Đà Nẵng.</p>
    `,
    faq: [
      {
        q: "Mua MacBook cũ tại Đà Nẵng ở Chính Nguyễn có đảm bảo không dính iCloud hay MDM không?",
        a: "Có. Kỹ thuật viên kiểm tra kỹ và bao test reset máy trực tiếp ngay tại cửa hàng để đảm bảo máy sạch hoàn toàn iCloud/MDM.",
      },
      {
        q: "Lần đầu dùng MacBook có được hướng dẫn và cài phần mềm miễn phí không?",
        a: "Có. Đội ngũ kỹ thuật tại Laptop Chính Nguyễn hướng dẫn làm quen macOS, cài bộ Office, bộ gõ tiếng Việt và các phần mềm cần thiết hoàn toàn miễn phí.",
      },
      {
        q: "MacBook Air RAM 8GB hay 16GB thì hợp lý hơn?",
        a: "Nếu chỉ làm văn phòng cơ bản và duyệt web nhẹ nhàng thì 8GB vẫn đáp ứng tốt; nhưng nếu bạn mở nhiều tab Chrome, dùng Photoshop/Figma hoặc lập trình và muốn dùng lâu dài 4–5 năm thì bản 16GB rất đáng đầu tư.",
      },
      {
        q: "Có hỗ trợ thu laptop Windows cũ để đổi sang MacBook không?",
        a: "Có. Laptop Chính Nguyễn nhận thu cũ đổi mới mọi thương hiệu laptop (Dell, HP, Lenovo, Asus, MacBook đời cũ...) và trừ thẳng vào giá MacBook bạn chọn.",
      },
    ],
  },
};

/** Chuyển mảng FAQ sang định dạng text lưu trong cột Category.faq của DB. */
export function formatFaqForDb(faq: { q: string; a: string }[]): string {
  return faq.map((item) => `${item.q}\n${item.a}`).join("\n\n");
}
