"use client";

import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";

// 14 cánh hoa mai vàng & hoa đào hồng trên desktop; mobile (< 768px) chỉ giữ 6 cánh đầu.
const PETALS: {
  x: string;
  w: number;
  h: number;
  dur: number;
  delay: number;
  drift: number;
  opacity: number;
  kind: "mai" | "dao";
  mobile: boolean;
}[] = [
  { x: "6%", w: 11, h: 8, dur: 13, delay: -2, drift: 22, opacity: 0.78, kind: "mai", mobile: true },
  { x: "21%", w: 10, h: 7, dur: 15, delay: -7, drift: -24, opacity: 0.72, kind: "dao", mobile: true },
  { x: "38%", w: 12, h: 8, dur: 12.5, delay: -4, drift: 20, opacity: 0.76, kind: "mai", mobile: true },
  { x: "57%", w: 10, h: 7, dur: 14, delay: -9, drift: -22, opacity: 0.7, kind: "dao", mobile: true },
  { x: "76%", w: 11, h: 8, dur: 13.5, delay: -3, drift: 24, opacity: 0.78, kind: "mai", mobile: true },
  { x: "91%", w: 9, h: 7, dur: 12, delay: -6, drift: -18, opacity: 0.72, kind: "dao", mobile: true },
  // Các cánh bổ sung chỉ hiện trên desktop (>= 768px)
  { x: "13%", w: 9, h: 6, dur: 11.5, delay: -5, drift: 18, opacity: 0.65, kind: "mai", mobile: false },
  { x: "29%", w: 11, h: 8, dur: 14.5, delay: -10, drift: -20, opacity: 0.74, kind: "mai", mobile: false },
  { x: "47%", w: 9, h: 6, dur: 11, delay: -1.5, drift: 22, opacity: 0.66, kind: "dao", mobile: false },
  { x: "65%", w: 12, h: 8, dur: 15.5, delay: -8, drift: -24, opacity: 0.76, kind: "mai", mobile: false },
  { x: "83%", w: 10, h: 7, dur: 12.5, delay: -4.5, drift: 19, opacity: 0.68, kind: "dao", mobile: false },
  { x: "96%", w: 10, h: 7, dur: 13.5, delay: -11, drift: -16, opacity: 0.7, kind: "mai", mobile: false },
  { x: "4%", w: 8, h: 6, dur: 14, delay: -6.5, drift: 16, opacity: 0.62, kind: "dao", mobile: false },
  { x: "52%", w: 10, h: 7, dur: 16, delay: -12, drift: -18, opacity: 0.68, kind: "mai", mobile: false },
];

// Mùng 1 Tết Đinh Mùi 2027: 00:00 ngày 06/02/2027 theo giờ Việt Nam (+07:00).
const TET_2027_MS = Date.parse("2027-02-06T00:00:00+07:00");
const TET_2027_END_MS = Date.parse("2027-02-12T23:59:59+07:00");

function computeTetBadge(nowMs: number): string | null {
  if (nowMs < TET_2027_MS) {
    const days = Math.ceil((TET_2027_MS - nowMs) / 86_400_000);
    return days === 1 ? "Còn 1 ngày đến Tết" : `Còn ${days} ngày đến Tết`;
  }
  if (nowMs <= TET_2027_END_MS) {
    return "Chúc Mừng Năm Mới 2027";
  }
  return null;
}

/** Đèn lồng đỏ viền vàng + hoa mai nhỏ (SVG nhẹ, không ảnh ngoài). */
function LanternOrnament({ className }: { className: string }) {
  return (
    <svg
      viewBox="0 0 64 78"
      className={className}
      aria-hidden="true"
    >
      {/* Dây treo */}
      <line x1="32" y1="0" x2="32" y2="12" stroke="#F5C542" strokeWidth="2" />
      {/* Nắp trên */}
      <rect x="23" y="11" width="18" height="4.5" rx="2" fill="#F5C542" />
      {/* Thân đèn lồng */}
      <ellipse cx="32" cy="31" rx="18" ry="17" fill="#C81D25" stroke="#F5C542" strokeWidth="1.6" />
      <ellipse cx="32" cy="31" rx="10" ry="16.5" fill="none" stroke="#F5C542" strokeWidth="1.1" strokeOpacity="0.7" />
      <line x1="32" y1="14.5" x2="32" y2="47.5" stroke="#F5C542" strokeWidth="1" strokeOpacity="0.65" />
      {/* Ô chữ Phúc/Xuân vàng kim nhỏ */}
      <rect x="26" y="25" width="12" height="12" rx="2" transform="rotate(45 32 31)" fill="#FDE047" />
      <circle cx="32" cy="31" r="2.2" fill="#9E121B" />
      {/* Đế dưới & tua rua */}
      <rect x="24" y="47" width="16" height="4" rx="1.8" fill="#F5C542" />
      <line x1="28" y1="51" x2="26" y2="66" stroke="#EF4444" strokeWidth="1.6" strokeLinecap="round" />
      <line x1="32" y1="51" x2="32" y2="70" stroke="#F5C542" strokeWidth="1.8" strokeLinecap="round" />
      <line x1="36" y1="51" x2="38" y2="66" stroke="#EF4444" strokeWidth="1.6" strokeLinecap="round" />
      {/* Bông hoa mai nhỏ cài bên nắp đèn */}
      <g transform="translate(49, 18)">
        <circle cx="0" cy="-4.5" r="3.2" fill="#FACC15" />
        <circle cx="4.3" cy="-1.4" r="3.2" fill="#FACC15" />
        <circle cx="2.6" cy="3.6" r="3.2" fill="#FACC15" />
        <circle cx="-2.6" cy="3.6" r="3.2" fill="#FACC15" />
        <circle cx="-4.3" cy="-1.4" r="3.2" fill="#FACC15" />
        <circle cx="0" cy="0" r="2" fill="#DC2626" />
      </g>
    </svg>
  );
}

/**
 * Hiệu ứng giao diện Tết Đinh Mùi 2027 ("Xuân Đinh Mùi Sang Trọng").
 * Chỉ mount khi admin bật trong /admin/cai-dat. Tự bỏ qua khu vực quản trị.
 */
export function TetOverlay() {
  const pathname = usePathname();
  const isAdmin =
    pathname?.startsWith("/admin") || pathname?.startsWith("/admin-login");
  const [tetBadge, setTetBadge] = useState<string | null>(null);

  useEffect(() => {
    const root = document.documentElement;
    if (!isAdmin) {
      root.classList.add("theme-tet");
    } else {
      root.classList.remove("theme-tet");
    }
    return () => root.classList.remove("theme-tet");
  }, [isAdmin]);

  useEffect(() => {
    setTetBadge(computeTetBadge(Date.now()));
  }, []);

  if (isAdmin) return null;

  return (
    <>
      {/* Dải banner chào Xuân Đinh Mùi 2027 phía trên cùng */}
      <div className="relative z-40 overflow-hidden border-b border-[#F5C542]/60 bg-gradient-to-r from-[#7B0D16] via-[#B41620] to-[#7B0D16] text-center text-[12.5px] font-medium text-[#FEF9C3] shadow-sm">
        <div className="mx-auto flex max-w-[1200px] flex-wrap items-center justify-center gap-x-2.5 gap-y-1 px-4 py-1.5">
          <span aria-hidden="true">🧧</span>
          <span className="font-extrabold tracking-wide text-[#FDE047]">
            XUÂN ĐINH MÙI 2027
          </span>
          <span className="text-white/40 max-[520px]:hidden">•</span>
          <span className="text-[#FFF7ED]">
            Khai Xuân Rước Lộc — Ưu đãi &amp; Lì xì Laptop đầu năm tại Laptop Chính Nguyễn
          </span>
          {tetBadge && (
            <span className="rounded-full border border-[#F5C542]/60 bg-[#5C0810]/70 px-2.5 py-0.5 text-[11px] font-bold text-[#FDE047]">
              {tetBadge}
            </span>
          )}
          <span aria-hidden="true">🌼</span>
        </div>
      </div>

      {/* Đôi đèn lồng đỏ + hoa mai vàng lắc nhẹ ở 2 góc trên (không che nội dung) */}
      <div
        aria-hidden="true"
        className="pointer-events-none relative z-40 mx-auto -mb-[58px] flex h-[58px] max-w-[1280px] items-start justify-between px-2 max-[640px]:-mb-[42px] max-[640px]:h-[42px]"
      >
        <LanternOrnament className="tet-lantern-left h-[58px] w-[48px] drop-shadow-sm max-[640px]:h-[42px] max-[640px]:w-[34px]" />
        <LanternOrnament className="tet-lantern-right h-[58px] w-[48px] drop-shadow-sm max-[640px]:h-[42px] max-[640px]:w-[34px]" />
      </div>

      {/* Cánh hoa mai vàng & hoa đào hồng rơi nhẹ */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-40 overflow-hidden"
      >
        {PETALS.map((p, i) => (
          <span
            key={i}
            className={`tet-petal ${
              p.kind === "mai" ? "tet-petal-mai" : "tet-petal-dao"
            }${p.mobile ? "" : " tet-petal-desktop"}`}
            style={
              {
                "--x": p.x,
                "--w": `${p.w}px`,
                "--h": `${p.h}px`,
                "--dur": `${p.dur}s`,
                "--delay": `${p.delay}s`,
                "--drift": `${p.drift}px`,
                "--opacity": p.opacity,
              } as React.CSSProperties
            }
          />
        ))}
      </div>
    </>
  );
}
