export interface TetHeroSlide {
  id: string;
  href: string;
  badge: string;
  title1: string;
  title2: string;
  chips: string[];
  cta: string;
  variant: "crimson" | "emerald";
}

export const TET_2027_SLIDES: TetHeroSlide[] = [
  {
    id: "tet-2027-khai-xuan",
    href: "/san-pham",
    badge: "XUÂN ĐINH MÙI 2027 · LAPTOP CHÍNH NGUYỄN",
    title1: "Rước Laptop Xịn",
    title2: "Lì Xì Khai Xuân 2027",
    chips: ["Lì xì & quà tặng Tết", "Hỗ trợ trả góp 0%", "Lỗi 1 đổi 1 · 03 tháng"],
    cta: "Săn Deal Tết Ngay",
    variant: "crimson",
  },
  {
    id: "tet-2027-thu-cu-doi-moi",
    href: "/thu-cu-doi-moi",
    badge: "ĐỔI MÁY ĐÓN TẾT · TRỢ GIÁ CỰC TỐT",
    title1: "Thu Cũ Đổi Mới",
    title2: "Lên Đời Máy Khỏe Đón Tết",
    chips: ["Định giá nhanh minh bạch", "Trợ giá lên đời cao", "Đổi mẫu 15–20 ngày"],
    cta: "Định Giá Máy Ngay",
    variant: "emerald",
  },
];

/** Cành hoa mai vàng 5 cánh góc trang trí (SVG siêu nhẹ). */
function ApricotBranch({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 180 120" className={className} aria-hidden="true">
      <path
        d="M180,14 C136,24 106,44 74,58 C48,69 28,74 10,84"
        fill="none"
        stroke="#B45309"
        strokeWidth="3.2"
        strokeLinecap="round"
      />
      <path
        d="M126,35 C114,22 98,16 84,12"
        fill="none"
        stroke="#B45309"
        strokeWidth="2.2"
        strokeLinecap="round"
      />
      <path
        d="M92,50 C82,66 72,78 58,88"
        fill="none"
        stroke="#B45309"
        strokeWidth="2"
        strokeLinecap="round"
      />
      {/* 4 bông hoa mai vàng */}
      {[
        { x: 138, y: 28, s: 1.05 },
        { x: 96, y: 46, s: 0.92 },
        { x: 54, y: 66, s: 0.85 },
        { x: 86, y: 15, s: 0.72 },
        { x: 60, y: 86, s: 0.75 },
      ].map((f, idx) => (
        <g key={idx} transform={`translate(${f.x}, ${f.y}) scale(${f.s})`}>
          <circle cx="0" cy="-7" r="5" fill="#FDE047" />
          <circle cx="6.7" cy="-2.2" r="5" fill="#FACC15" />
          <circle cx="4.1" cy="5.7" r="5" fill="#FDE047" />
          <circle cx="-4.1" cy="5.7" r="5" fill="#FACC15" />
          <circle cx="-6.7" cy="-2.2" r="5" fill="#FDE047" />
          <circle cx="0" cy="0" r="2.8" fill="#DC2626" />
        </g>
      ))}
      {/* Nụ hoa nhỏ */}
      <circle cx="28" cy="76" r="3.2" fill="#FDE047" />
      <circle cx="112" cy="23" r="2.8" fill="#FACC15" />
    </svg>
  );
}

/** Minh họa Laptop + Bao Lì Xì + Huy hiệu 2027 (hiển thị bên phải trên desktop). */
function TetDeviceArtwork({ variant }: { variant: "crimson" | "emerald" }) {
  const screenFrom = variant === "crimson" ? "#C81D25" : "#0E7A3A";
  const screenTo = variant === "crimson" ? "#5C0810" : "#063619";
  const uid = `tet-scr-${variant}`;

  return (
    <svg viewBox="0 0 460 310" className="h-full w-full" aria-hidden="true">
      <defs>
        <linearGradient id={uid} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor={screenFrom} />
          <stop offset="100%" stopColor={screenTo} />
        </linearGradient>
        <linearGradient id={`${uid}-gold`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#FFF7CC" />
          <stop offset="50%" stopColor="#FACC15" />
          <stop offset="100%" stopColor="#D97706" />
        </linearGradient>
      </defs>

      {/* Vòng hào quang vàng phía sau laptop */}
      <circle cx="235" cy="148" r="126" fill="#FACC15" fillOpacity="0.11" />
      <circle
        cx="235"
        cy="148"
        r="102"
        fill="none"
        stroke="#FDE047"
        strokeOpacity="0.28"
        strokeWidth="1.2"
        strokeDasharray="6 6"
      />

      {/* Tia pháo hoa nhẹ */}
      <g stroke="#FDE047" strokeLinecap="round" strokeOpacity="0.7">
        <line x1="68" y1="54" x2="68" y2="38" strokeWidth="2" />
        <line x1="68" y1="74" x2="68" y2="86" strokeWidth="1.6" />
        <line x1="56" y1="64" x2="44" y2="64" strokeWidth="1.6" />
        <line x1="80" y1="64" x2="92" y2="64" strokeWidth="1.6" />
        <line x1="59" y1="55" x2="51" y2="47" strokeWidth="1.4" />
        <line x1="77" y1="55" x2="85" y2="47" strokeWidth="1.4" />
        <circle cx="404" cy="76" r="3" fill="#FDE047" stroke="none" />
        <circle cx="386" cy="52" r="2" fill="#FEF08A" stroke="none" />
        <circle cx="418" cy="108" r="2.2" fill="#FACC15" stroke="none" />
      </g>

      {/* Bóng đổ laptop */}
      <ellipse cx="230" cy="272" rx="190" ry="18" fill="#000" opacity="0.24" />

      {/* Thân màn hình laptop */}
      <rect
        x="88"
        y="46"
        width="284"
        height="184"
        rx="16"
        fill="#14181F"
        stroke="#F5C542"
        strokeOpacity="0.55"
        strokeWidth="1.5"
      />
      <rect x="102" y="60" width="256" height="156" rx="8" fill={`url(#${uid})`} />

      {/* Họa tiết trên màn hình: 2027 Xuân Đinh Mùi */}
      <circle cx="230" cy="138" r="56" fill="#FACC15" fillOpacity="0.12" />
      <circle
        cx="230"
        cy="138"
        r="46"
        fill="none"
        stroke="#FDE047"
        strokeOpacity="0.45"
        strokeWidth="1.2"
      />
      <text
        x="230"
        y="128"
        textAnchor="middle"
        fill="#FEF08A"
        fontSize="11"
        fontWeight="700"
        letterSpacing="3"
      >
        XUÂN ĐINH MÙI
      </text>
      <text
        x="230"
        y="162"
        textAnchor="middle"
        fill={`url(#${uid}-gold)`}
        fontSize="36"
        fontWeight="900"
        letterSpacing="2"
      >
        2027
      </text>
      <rect x="180" y="176" width="100" height="4" rx="2" fill="#FDE047" fillOpacity="0.55" />

      {/* Đế bàn phím laptop */}
      <path d="M54 230 H406 L444 270 H16 Z" fill="#E5E7EB" />
      <path d="M54 230 H406 L408 237 H52 Z" fill="#000" opacity="0.12" />
      <rect x="194" y="233" width="72" height="6" rx="3" fill="#9CA3AF" />

      {/* Bao lì xì đỏ viền vàng góc dưới phải */}
      <g transform="translate(342, 168) rotate(11)">
        <rect
          x="0"
          y="0"
          width="66"
          height="92"
          rx="10"
          fill="#DC2626"
          stroke="#FACC15"
          strokeWidth="2.2"
        />
        <path
          d="M2,18 Q33,44 64,18"
          fill="none"
          stroke="#FACC15"
          strokeWidth="2"
        />
        <circle cx="33" cy="36" r="11" fill="#FACC15" />
        <text
          x="33"
          y="40"
          textAnchor="middle"
          fill="#991B1B"
          fontSize="11"
          fontWeight="900"
        >
          LỘC
        </text>
        <rect x="18" y="64" width="30" height="4" rx="2" fill="#FDE047" fillOpacity="0.7" />
        <rect x="23" y="73" width="20" height="3.5" rx="1.75" fill="#FDE047" fillOpacity="0.5" />
      </g>

      {/* Đồng xu / huy hiệu vàng nổi bên trái */}
      <g transform="translate(56, 178) rotate(-12)">
        <circle
          cx="22"
          cy="22"
          r="21"
          fill={`url(#${uid}-gold)`}
          stroke="#FEF9C3"
          strokeWidth="1.5"
        />
        <rect
          x="15"
          y="15"
          width="14"
          height="14"
          rx="2"
          fill="#991B1B"
        />
      </g>
    </svg>
  );
}

/**
 * Slide Hero Banner Tết Đinh Mùi 2027 — tối ưu riêng cho cả Mobile & Desktop.
 * - Mobile (< 768px): bố cục thoáng, không bị cắt chữ, có huy hiệu 2027 + cành mai nhỏ góc phải.
 * - Desktop (>= 768px): 2 cột cân đối (Nội dung + CTA bên trái, Artwork Laptop Tết bên phải).
 */
export function TetHeroBanner({ slide }: { slide: TetHeroSlide }) {
  const isCrimson = slide.variant === "crimson";

  return (
    <div
      className="relative flex h-full w-full items-center overflow-hidden"
      style={{
        background: isCrimson
          ? "linear-gradient(118deg, #640710 0%, #9E121B 48%, #C01F24 82%, #7A0C15 100%)"
          : "linear-gradient(118deg, #06381C 0%, #0B5E2C 44%, #82131B 86%, #580910 100%)",
      }}
    >
      {/* Lớp ánh sáng vàng ấm & mây cát tường nền */}
      <div
        className="pointer-events-none absolute -right-20 -top-24 h-[340px] w-[340px] rounded-full opacity-55 max-[767px]:h-[220px] max-[767px]:w-[220px]"
        style={{
          background:
            "radial-gradient(circle, rgba(250,204,21,0.34) 0%, transparent 68%)",
        }}
      />
      <div
        className="pointer-events-none absolute -bottom-28 -left-16 h-[280px] w-[280px] rounded-full opacity-40"
        style={{
          background:
            "radial-gradient(circle, rgba(253,224,71,0.22) 0%, transparent 70%)",
        }}
      />

      {/* Viền chỉ vàng kim sang trọng chạy quanh khung banner */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-2 rounded-xl border border-[#F5C542]/30 sm:inset-3"
      />

      {/* Cành hoa mai vàng góc phải trên */}
      <ApricotBranch className="pointer-events-none absolute right-0 top-0 h-[86px] w-[132px] opacity-90 sm:h-[108px] sm:w-[164px] md:h-[124px] md:w-[188px]" />

      {/* Nội dung chính */}
      <div className="relative z-10 flex w-full items-center justify-between gap-4 px-5 py-6 pb-10 sm:px-8 sm:py-7 sm:pb-11 md:px-[6%] md:py-0">
        <div className="max-w-[580px]">
          {/* Badge năm Đinh Mùi */}
          <span className="inline-flex items-center gap-1.5 rounded-full border border-[#F5C542]/55 bg-[#4A060C]/55 px-3 py-1 text-[10.5px] font-bold uppercase tracking-[0.12em] text-[#FDE047] backdrop-blur-sm sm:px-3.5 sm:py-1.5 sm:text-[12px]">
            <span aria-hidden="true">{isCrimson ? "🧧" : "🌼"}</span>
            <span>{slide.badge}</span>
          </span>

          {/* Tiêu đề 2 dòng sắc nét */}
          <h2 className="mt-2.5 text-[24px] font-black leading-[1.12] tracking-[-0.02em] text-white sm:mt-3.5 sm:text-[34px] lg:text-[44px]">
            <span className="block">{slide.title1}</span>
            <span className="mt-0.5 block bg-gradient-to-r from-[#FFF7CC] via-[#FDE047] to-[#F59E0B] bg-clip-text text-transparent">
              {slide.title2}
            </span>
          </h2>

          {/* Điểm nhấn ưu đãi dạng chip gọn (tự co giãn mobile & desktop) */}
          <ul className="mt-3 flex flex-wrap gap-1.5 sm:mt-4 sm:gap-2">
            {slide.chips.map((chip, idx) => (
              <li
                key={chip}
                className={`inline-flex items-center gap-1 rounded-full border border-white/15 bg-white/10 px-2.5 py-1 text-[11px] font-semibold text-[#FFF7ED] backdrop-blur-sm sm:px-3 sm:text-[12.5px] ${
                  idx === 2 ? "max-[400px]:hidden" : ""
                }`}
              >
                <span className="text-[#FDE047]" aria-hidden="true">
                  ✦
                </span>
                <span>{chip}</span>
              </li>
            ))}
          </ul>

          {/* Nút CTA vàng kim nổi bật */}
          <div className="mt-4 flex items-center gap-3 sm:mt-5">
            <span className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-[#FEF08A] via-[#FACC15] to-[#F59E0B] px-5 py-2 text-[13px] font-extrabold text-[#640710] shadow-[0_10px_24px_rgba(0,0,0,0.28)] transition group-hover:-translate-y-0.5 sm:px-7 sm:py-3 sm:text-[15px]">
              <span>{slide.cta}</span>
              <span aria-hidden="true">→</span>
            </span>
            <span className="hidden text-[12.5px] font-semibold text-[#FEF08A]/90 sm:inline">
              Giao nhanh Đà Nẵng &amp; toàn quốc
            </span>
          </div>
        </div>

        {/* Huy hiệu 2027 nhỏ gọn góc phải dưới cho Mobile (< 768px) */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute bottom-9 right-4 flex h-[62px] w-[62px] flex-col items-center justify-center rounded-full border border-[#F5C542]/60 bg-[#5C0810]/70 text-center shadow-lg backdrop-blur-sm max-[360px]:hidden md:hidden"
        >
          <span className="text-[8px] font-bold uppercase tracking-wider text-[#FEF08A]">
            Đinh Mùi
          </span>
          <span className="text-[17px] font-black leading-none text-[#FDE047]">
            2027
          </span>
        </div>

        {/* Artwork Laptop + Bao Lì Xì cho Desktop (>= 768px) */}
        <div className="hidden w-[42%] max-w-[430px] shrink-0 md:block">
          <TetDeviceArtwork variant={slide.variant} />
        </div>
      </div>
    </div>
  );
}
