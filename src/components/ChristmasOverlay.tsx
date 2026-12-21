"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";

// 18 bông tuyết trên desktop; mobile (< 768px) chỉ hiển thị 8 bông đầu tiên.
const SNOWFLAKES = [
  { x: "5%", size: 7, dur: 12, delay: -2, drift: 15, opacity: 0.75, mobile: true },
  { x: "16%", size: 9, dur: 14.5, delay: -7, drift: -18, opacity: 0.82, mobile: true },
  { x: "28%", size: 6, dur: 10.5, delay: -4, drift: 14, opacity: 0.68, mobile: true },
  { x: "41%", size: 8, dur: 13.5, delay: -9, drift: -16, opacity: 0.76, mobile: true },
  { x: "55%", size: 7, dur: 11.5, delay: -1.5, drift: 16, opacity: 0.72, mobile: true },
  { x: "69%", size: 9, dur: 15, delay: -6, drift: -18, opacity: 0.8, mobile: true },
  { x: "82%", size: 6, dur: 11, delay: -3.5, drift: 14, opacity: 0.68, mobile: true },
  { x: "93%", size: 8, dur: 13, delay: -8, drift: -14, opacity: 0.74, mobile: true },
  // Các bông bổ sung chỉ hiện trên desktop (>= 768px)
  { x: "11%", size: 5, dur: 10, delay: -5, drift: 12, opacity: 0.6, mobile: false },
  { x: "22%", size: 8, dur: 14, delay: -10, drift: -16, opacity: 0.75, mobile: false },
  { x: "34%", size: 6, dur: 12.5, delay: -2.5, drift: 18, opacity: 0.65, mobile: false },
  { x: "48%", size: 9, dur: 15.5, delay: -6.5, drift: -20, opacity: 0.8, mobile: false },
  { x: "62%", size: 5, dur: 9.5, delay: -3, drift: 14, opacity: 0.6, mobile: false },
  { x: "75%", size: 8, dur: 13.5, delay: -8.5, drift: -15, opacity: 0.75, mobile: false },
  { x: "88%", size: 6, dur: 11.5, delay: -4.5, drift: 16, opacity: 0.68, mobile: false },
  { x: "97%", size: 7, dur: 12.5, delay: -7.5, drift: -12, opacity: 0.7, mobile: false },
];

const BULB_COLORS = [
  "#FACC15",
  "#EF4444",
  "#22C55E",
  "#FFFBEB",
  "#F59E0B",
  "#EF4444",
];

/**
 * Hiệu ứng giao diện Giáng Sinh phía client (chỉ mount khi admin bật công tắc
 * "Giao diện Giáng Sinh" trong /admin/cai-dat). Tự bỏ qua trang quản trị.
 */
export function ChristmasOverlay() {
  const pathname = usePathname();
  const isAdmin =
    pathname?.startsWith("/admin") || pathname?.startsWith("/admin-login");

  useEffect(() => {
    const root = document.documentElement;
    if (!isAdmin) {
      root.classList.add("theme-christmas");
    } else {
      root.classList.remove("theme-christmas");
    }
    return () => root.classList.remove("theme-christmas");
  }, [isAdmin]);

  if (isAdmin) return null;

  return (
    <>
      {/* Dải banner chào Giáng Sinh phía trên cùng */}
      <div className="relative z-40 overflow-hidden bg-gradient-to-r from-[#073B1E] via-[#0B5E2C] to-[#073B1E] text-center text-[12.5px] font-medium text-[#FEF9C3] shadow-sm">
        <div className="mx-auto flex max-w-[1200px] flex-wrap items-center justify-center gap-x-2.5 gap-y-0.5 px-4 py-1.5">
          <span aria-hidden="true">🎄</span>
          <span className="font-bold tracking-wide text-white">
            MERRY CHRISTMAS
          </span>
          <span className="text-white/40 max-[520px]:hidden">•</span>
          <span className="text-[#FEF08A]">
            Giáng Sinh An Lành — Ưu đãi &amp; quà tặng mùa lễ hội tại Laptop Chính Nguyễn
          </span>
          <span aria-hidden="true">🎁</span>
        </div>
      </div>

      {/* Dây đèn nhấp nháy nhẹ (vòng sáng tĩnh SVG + chỉ animate opacity) */}
      <div
        aria-hidden="true"
        className="pointer-events-none relative z-40 -mb-6 h-6 w-full overflow-hidden"
      >
        <svg
          viewBox="0 0 1200 32"
          preserveAspectRatio="none"
          className="h-full w-full"
        >
          <path
            d="M0,4 Q75,20 150,4 T300,4 T450,4 T600,4 T750,4 T900,4 T1050,4 T1200,4"
            fill="none"
            stroke="rgba(22, 60, 36, 0.55)"
            strokeWidth="1.6"
          />
          {Array.from({ length: 24 }, (_, i) => {
            const cx = 25 + i * 50;
            const cy = i % 3 === 1 ? 15 : 10;
            const color = BULB_COLORS[i % BULB_COLORS.length];
            const cls = i % 2 === 0 ? "xmas-bulb-a" : "xmas-bulb-b";
            return (
              <g key={i}>
                <rect
                  x={cx - 2}
                  y={cy - 4}
                  width="4"
                  height="3.5"
                  rx="1"
                  fill="#1F2937"
                />
                <circle
                  cx={cx}
                  cy={cy + 3}
                  r="9"
                  fill={color}
                  fillOpacity="0.22"
                  className={cls}
                />
                <ellipse
                  cx={cx}
                  cy={cy + 2.5}
                  rx="4"
                  ry="5.5"
                  fill={color}
                  className={cls}
                />
              </g>
            );
          })}
        </svg>
      </div>

      {/* Tuyết rơi nhẹ */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-40 overflow-hidden"
      >
        {SNOWFLAKES.map((f, i) => (
          <span
            key={i}
            className={f.mobile ? "xmas-flake" : "xmas-flake xmas-flake-desktop"}
            style={
              {
                "--x": f.x,
                "--size": `${f.size}px`,
                "--dur": `${f.dur}s`,
                "--delay": `${f.delay}s`,
                "--drift": `${f.drift}px`,
                "--opacity": f.opacity,
              } as React.CSSProperties
            }
          />
        ))}
      </div>
    </>
  );
}
