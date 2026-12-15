// Các trang đích SEO theo tầm giá phổ biến tại Đà Nẵng (không cần thêm bảng DB).
// Route gốc /[slug] tự nhận diện slug ở đây -> lọc sản phẩm đúng khoảng giá,
// gắn Meta Title/Description, bài viết SEO, FAQ + Schema CollectionPage/FAQPage
// và tự xuất hiện trong sitemap.xml.

export interface PriceLanding {
  slug: string;
  name: string;
  shortLabel: string;
  h1: string;
  metaTitle: string;
  metaDescription: string;
  minPrice?: number;
  maxPrice?: number;
  seoContent: string;
  faq: { q: string; a: string }[];
}

export const PRICE_LANDINGS: PriceLanding[] = [
  {
    slug: "laptop-duoi-10-trieu",
    name: "Laptop dưới 10 triệu",
    shortLabel: "Dưới 10 triệu",
    h1: "Laptop dưới 10 triệu Đà Nẵng — Bền đẹp cho sinh viên & văn phòng",
    metaTitle: "Laptop dưới 10 triệu Đà Nẵng — Laptop cũ Like New bền đẹp giá tốt",
    metaDescription:
      "Mua laptop dưới 10 triệu tại Đà Nẵng ở Laptop Chính Nguyễn: Dell Latitude, Lenovo ThinkPad, HP EliteBook cũ Like New. Bảo hành CHIP-RAM-SSD 12 tháng, 1 đổi 1 phần cứng 03 tháng, 15–20 ngày đổi mẫu không mất phí.",
    maxPrice: 10_000_000,
    seoContent: `
      <h2>Nên chọn laptop dưới 10 triệu nào tại Đà Nẵng?</h2>
      <p>Với ngân sách <strong>dưới 10 triệu đồng</strong>, lựa chọn tối ưu nhất tại Đà Nẵng là các dòng <strong>laptop doanh nhân cũ Like New</strong> nhập khẩu như Dell Latitude, Lenovo ThinkPad hay HP EliteBook. So với máy mới cùng tầm giá, laptop doanh nhân cũ có khung vỏ chắc chắn hơn, bàn phím gõ sướng, màn hình chống chói dịu mắt và độ bền cao hơn rõ rệt.</p>
      <h3>Cấu hình khuyến nghị trong tầm giá dưới 10 triệu</h3>
      <ul>
        <li><strong>CPU:</strong> Intel Core i5 thế hệ 8–11 hoặc AMD Ryzen 5, xử lý mượt Word, Excel, PowerPoint, Chrome nhiều tab và họp trực tuyến.</li>
        <li><strong>RAM:</strong> Tối thiểu 8GB (nên nâng lên 16GB nếu mở nhiều tài liệu hoặc học lập trình cơ bản).</li>
        <li><strong>Ổ cứng:</strong> SSD NVMe 256GB – 512GB giúp khởi động Windows và mở ứng dụng chỉ vài giây.</li>
      </ul>
      <h3>Cam kết khi mua laptop dưới 10 triệu tại Laptop Chính Nguyễn Đà Nẵng</h3>
      <p>Mọi chiếc máy đều được kỹ thuật viên kiểm tra kỹ pin, màn hình, bàn phím và cổng kết nối trước khi giao. Khách hàng tại Đà Nẵng được ghé xem &amp; test máy trực tiếp tại các cơ sở Đỗ Quang, Trần Cao Vân, Nguyễn Hoàng, hưởng <strong>bảo hành CHIP - RAM - SSD 12 tháng</strong>, <strong>phần cứng lỗi 1 đổi 1 trong 03 tháng</strong>, <strong>15–20 ngày đầu không ưng ý đổi mẫu mới KHÔNG mất phí</strong> và <strong>vệ sinh máy, cài đặt phần mềm trọn đời</strong>.</p>
    `,
    faq: [
      {
        q: "Laptop dưới 10 triệu có đủ dùng cho sinh viên kinh tế, sư phạm, ngôn ngữ không?",
        a: "Hoàn toàn đủ. Các mẫu Dell Latitude, ThinkPad, HP EliteBook Core i5 + RAM 8GB/16GB + SSD NVMe trong tầm dưới 10 triệu chạy rất mượt bộ Office, Canva, học trực tuyến và làm khóa luận.",
      },
      {
        q: "Mua laptop cũ dưới 10 triệu tại Đà Nẵng được bảo hành và đổi máy như thế nào?",
        a: "Tất cả laptop tại Laptop Chính Nguyễn đều được bảo hành CHIP - RAM - SSD theo máy 12 tháng, phần cứng lỗi 1 đổi 1 trong 03 tháng, 15–20 ngày đầu không ưng ý đổi mẫu mới KHÔNG mất phí và hỗ trợ vệ sinh, cài phần mềm trọn đời.",
      },
      {
        q: "Trong tầm giá dưới 10 triệu có thể nâng cấp thêm RAM hoặc SSD sau này không?",
        a: "Đa số các dòng Dell Latitude, Lenovo ThinkPad và HP EliteBook đều hỗ trợ nâng cấp RAM và ổ cứng SSD rất dễ dàng ngay tại cửa hàng.",
      },
    ],
  },
  {
    slug: "laptop-10-den-15-trieu",
    name: "Laptop 10 – 15 triệu",
    shortLabel: "10 – 15 triệu",
    h1: "Laptop 10 đến 15 triệu Đà Nẵng — Học tập, văn phòng & làm việc mượt mà",
    metaTitle: "Laptop 10 đến 15 triệu Đà Nẵng — Chính hãng & Like New giá tốt",
    metaDescription:
      "Tổng hợp laptop 10 – 15 triệu tại Đà Nẵng: Dell Inspiron/XPS, Lenovo ThinkPad, Asus Zenbook, HP Pavilion, laptop gaming phổ thông. Bảo hành 12 tháng, trả góp nhanh tại Chính Nguyễn.",
    minPrice: 10_000_000,
    maxPrice: 15_000_000,
    seoContent: `
      <h2>Phân khúc laptop 10 – 15 triệu tại Đà Nẵng có gì nổi bật?</h2>
      <p><strong>10 đến 15 triệu</strong> là phân khúc được sinh viên và dân văn phòng tại Đà Nẵng chọn mua nhiều nhất. Ở tầm giá này, bạn dễ dàng sở hữu laptop <strong>mỏng nhẹ vỏ kim loại</strong> (Dell XPS, Asus Zenbook, Lenovo ThinkPad đời mới, HP Envy) hoặc các mẫu <strong>laptop có card rời</strong> phục vụ thiết kế 2D, chỉnh ảnh Photoshop/Illustrator và giải trí game phổ thông.</p>
      <h3>Ai nên chọn laptop tầm giá 10 – 15 triệu?</h3>
      <ul>
        <li><strong>Sinh viên CNTT, kỹ thuật, marketing:</strong> cần CPU i5/i7 hoặc Ryzen 5/7 kết hợp RAM 16GB để code, chạy máy ảo nhẹ hoặc thiết kế ấn phẩm.</li>
        <li><strong>Nhân viên văn phòng &amp; doanh nhân trẻ:</strong> ưu tiên máy gọn nhẹ 1.2–1.4kg, pin ổn định, màn hình Full HD sắc nét để mang đi làm mỗi ngày.</li>
      </ul>
      <h3>Trải nghiệm thực tế tại cửa hàng Laptop Chính Nguyễn</h3>
      <p>Ghé trực tiếp các chi nhánh tại Đà Nẵng (175/8 Đỗ Quang, 605 Trần Cao Vân, 306/14 Nguyễn Hoàng) để cầm máy thực tế, so sánh màn hình và bàn phím. Mọi máy đều đi kèm <strong>bảo hành CHIP - RAM - SSD 12 tháng</strong>, <strong>phần cứng lỗi 1 đổi 1 trong 03 tháng</strong>, <strong>15–20 ngày đầu không ưng ý đổi mẫu mới KHÔNG mất phí</strong>, <strong>vệ sinh &amp; cài phần mềm trọn đời</strong> cùng hỗ trợ trả góp, thu cũ đổi mới.</p>
    `,
    faq: [
      {
        q: "Tầm giá 10 đến 15 triệu nên chọn laptop mới hay laptop cũ Like New?",
        a: "Nếu ưu tiên thiết kế cao cấp, màn hình đẹp và hiệu năng mạnh hơn trong cùng số tiền, laptop cũ Like New (ThinkPad, XPS, EliteBook, gaming card rời) rất đáng chọn. Nếu muốn máy mới nguyên seal, bạn vẫn có nhiều mẫu văn phòng chính hãng đời mới.",
      },
      {
        q: "Laptop 10 – 15 triệu có làm được đồ họa Photoshop, Canva, CapCut không?",
        a: "Chạy rất tốt. Với RAM 16GB và CPU Core i5/i7 hoặc Ryzen 5/7 (kèm card rời nếu dựng video nặng), bạn xử lý mượt Photoshop, Illustrator, Figma và dựng video Full HD.",
      },
      {
        q: "Cửa hàng có hỗ trợ vệ sinh máy và cài đặt phần mềm sau khi mua không?",
        a: "Có. Laptop Chính Nguyễn hỗ trợ vệ sinh máy và cài đặt phần mềm trọn đời hoàn toàn miễn phí cho khách hàng.",
      },
    ],
  },
  {
    slug: "laptop-15-den-20-trieu",
    name: "Laptop 15 – 20 triệu",
    shortLabel: "15 – 20 triệu",
    h1: "Laptop 15 đến 20 triệu Đà Nẵng — Gaming, Đồ họa & Cao cấp",
    metaTitle: "Laptop 15 đến 20 triệu Đà Nẵng — Gaming RTX, Đồ họa & MacBook giá tốt",
    metaDescription:
      "Mua laptop 15 – 20 triệu tại Đà Nẵng: Lenovo Legion/LOQ, Asus TUF/ROG, Acer Nitro, MacBook Air, Dell Precision/XPS. Bảo hành CHIP-RAM-SSD 12 tháng, 1 đổi 1 phần cứng 03 tháng, đổi mẫu 15–20 ngày không mất phí.",
    minPrice: 15_000_000,
    maxPrice: 20_000_000,
    seoContent: `
      <h2>Laptop 15 – 20 triệu Đà Nẵng: Hiệu năng mạnh cho Gaming, Đồ họa &amp; Công việc chuyên sâu</h2>
      <p>Với mức đầu tư <strong>15 đến 20 triệu đồng</strong>, bạn đã bước vào phân khúc hiệu năng cao với nhiều lựa chọn chất lượng tại Đà Nẵng: từ <strong>laptop gaming màn hình 144Hz + card RTX</strong> (Lenovo Legion/LOQ, Asus TUF, Acer Nitro, HP Victus), <strong>máy trạm đồ họa Dell Precision / ThinkPad P-Series</strong> cho đến <strong>MacBook Air Apple Silicon</strong> mỏng nhẹ pin lâu.</p>
      <h3>Tiêu chí chọn máy trong tầm 15 – 20 triệu</h3>
      <ul>
        <li><strong>Gaming &amp; dựng video:</strong> Chọn CPU dòng H (Intel Core i5/i7-H hoặc Ryzen 5/7-H), GPU rời RTX, hệ thống tản nhiệt 2 quạt và màn hình 144Hz.</li>
        <li><strong>Kiến trúc, AutoCAD, 3D:</strong> Ưu tiên RAM 16GB–32GB, màn hình độ phủ màu cao (100% sRGB) và ổ cứng SSD 512GB trở lên.</li>
        <li><strong>Văn phòng cao cấp / Sáng tạo di động:</strong> MacBook Air hoặc Ultrabook màn hình 2K/OLED cho trải nghiệm sắc nét, pin bền cả ngày.</li>
      </ul>
      <p>Đến ngay Laptop Chính Nguyễn Đà Nẵng để test trực tiếp hiệu năng, đo nhiệt độ và kiểm tra màn hình trước khi mua — bảo hành CHIP - RAM - SSD 12 tháng, phần cứng lỗi 1 đổi 1 trong 03 tháng, 15–20 ngày đầu đổi mẫu mới KHÔNG mất phí, vệ sinh &amp; cài đặt phần mềm trọn đời.</p>
    `,
    faq: [
      {
        q: "Tầm 15 – 20 triệu có mua được laptop gaming card RTX không?",
        a: "Có rất nhiều lựa chọn như Lenovo LOQ/Legion, Asus TUF Gaming, Acer Nitro hay HP Victus trang bị card đồ họa RTX, màn hình 144Hz, đủ chiến game Esports, AAA ở mức thiết lập hợp lý và dựng video mượt.",
      },
      {
        q: "Sinh viên kiến trúc, xây dựng, thiết kế đồ họa ở Đà Nẵng nên chọn máy nào tầm 15–20 triệu?",
        a: "Bạn nên ưu tiên laptop gaming màn hình chuẩn màu hoặc máy trạm Dell Precision / ThinkPad dòng P có GPU rời và RAM từ 16GB trở lên để chạy mượt AutoCAD, Revit, SketchUp, Lumion và Premiere.",
      },
      {
        q: "Có thể mang laptop cũ tới đổi lên máy 15 – 20 triệu không?",
        a: "Có. Chính Nguyễn có chương trình thu cũ đổi mới, định giá máy cũ minh bạch tại chỗ và trừ thẳng vào giá chiếc laptop mới bạn chọn.",
      },
    ],
  },
  {
    slug: "laptop-tren-20-trieu",
    name: "Laptop trên 20 triệu",
    shortLabel: "Trên 20 triệu",
    h1: "Laptop trên 20 triệu Đà Nẵng — Gaming RTX, Workstation & MacBook Pro/Air",
    metaTitle: "Laptop trên 20 triệu Đà Nẵng — Cao cấp, Gaming RTX & Workstation",
    metaDescription:
      "Laptop cao cấp trên 20 triệu tại Đà Nẵng ở Laptop Chính Nguyễn: MacBook Pro/Air, Dell XPS/Precision, Lenovo Legion/ThinkPad X1, Asus ROG. Bảo hành 12 tháng, hỗ trợ trả góp & thu cũ đổi mới.",
    minPrice: 20_000_000,
    seoContent: `
      <h2>Phân khúc laptop cao cấp trên 20 triệu tại Đà Nẵng</h2>
      <p>Phân khúc <strong>laptop trên 20 triệu</strong> dành cho người dùng chuyên nghiệp cần hiệu năng đỉnh cao, màn hình chuẩn màu sắc nét và độ bền vượt trội trong nhiều năm: <strong>MacBook Pro / MacBook Air đời mới</strong>, <strong>Dell XPS &amp; Precision</strong>, <strong>Lenovo ThinkPad X1 Carbon / Legion Pro</strong> hay <strong>Asus ROG Strix / Zephyrus</strong>.</p>
      <h3>Giá trị nhận được khi đầu tư laptop trên 20 triệu</h3>
      <ul>
        <li><strong>Hiệu năng hàng đầu:</strong> CPU đa nhân cao cấp, GPU RTX 4060/4070 hoặc chip Apple Silicon M-series, RAM 16GB–32GB xử lý nhẹ nhàng render 3D, dựng phim 4K, lập trình AI và đa nhiệm nặng.</li>
        <li><strong>Màn hình &amp; hoàn thiện cao cấp:</strong> Tấm nền 2.5K/4K/OLED độ sáng cao, chuẩn màu 100% sRGB/DCI-P3, khung hợp kim nhôm/magie sang trọng.</li>
      </ul>
      <p>Tại Laptop Chính Nguyễn Đà Nẵng, bạn được tư vấn chọn đúng cấu hình theo phần mềm chuyên ngành, kiểm tra máy trực tiếp tại cửa hàng, bảo hành CHIP - RAM - SSD 12 tháng, phần cứng lỗi 1 đổi 1 trong 03 tháng, 15–20 ngày đầu không ưng ý đổi mẫu mới KHÔNG mất phí và hỗ trợ vệ sinh, cài phần mềm trọn đời.</p>
    `,
    faq: [
      {
        q: "Mua laptop cao cấp trên 20 triệu tại Laptop Chính Nguyễn được bảo hành như thế nào?",
        a: "Mọi sản phẩm đều có phiếu bảo hành minh bạch: CHIP - RAM - SSD theo máy 12 tháng, phần cứng lỗi 1 đổi 1 trong 03 tháng, 15–20 ngày đầu không ưng ý đổi mẫu mới KHÔNG mất phí và hỗ trợ vệ sinh máy, cài đặt phần mềm trọn đời.",
      },
      {
        q: "Nên chọn MacBook hay Laptop Windows Gaming/Workstation ở phân khúc trên 20 triệu?",
        a: "Nếu bạn làm lập trình web/mobile, thiết kế UI/UX, chỉnh ảnh/video trên hệ sinh thái Apple và cần pin lâu, MacBook là lựa chọn rất mạnh. Nếu bạn chơi game nặng, làm kỹ thuật CAD/Revit/3ds Max hoặc cần nâng cấp RAM/SSD linh hoạt, laptop Windows RTX/Workstation sẽ phù hợp hơn.",
      },
      {
        q: "Khách ở tỉnh khác ngoài Đà Nẵng có mua online được không?",
        a: "Có. Laptop Chính Nguyễn hỗ trợ tư vấn chi tiết, quay video kiểm tra đúng chiếc máy trước khi đóng gói và giao hàng nhanh toàn quốc, khách được kiểm tra máy khi nhận.",
      },
    ],
  },
];

export function getPriceLandingBySlug(slug: string): PriceLanding | null {
  return PRICE_LANDINGS.find((p) => p.slug === slug) ?? null;
}

export function matchesPriceLanding(price: number, landing: PriceLanding): boolean {
  if (landing.minPrice != null && price < landing.minPrice) return false;
  if (landing.maxPrice != null && price >= landing.maxPrice) return false;
  return true;
}
