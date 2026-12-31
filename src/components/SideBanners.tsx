"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import type { BannerAccent, BannerItem, SideBanner } from "@/lib/types";
import type { SeasonalThemeId } from "./SeasonalTheme";
import { CloseIcon } from "./icons";

// Banner treo dọc 2 bên trang. Chỉ hiện khi màn hình đủ rộng (>=1560px) để không
// đè lên nội dung (khung giữa 1200px). Có nút đóng + TỰ MỜ ẨN khi cuộn tới footer
// (không đè dải ảnh/footer). Client Component vì cần state đóng + theo dõi cuộn.

const GRADIENT: Record<BannerAccent, string> = {
  green: "bg-[linear-gradient(160deg,#0B5E2C,#063619)]",
  blue: "bg-[linear-gradient(160deg,#1E5FA8,#123E70)]",
  purple: "bg-[linear-gradient(160deg,#6D3FB0,#3F2470)]",
};

function SideFrame({
  side,
  href,
  onClose,
  dim,
  children,
}: {
  side: "left" | "right";
  href: string;
  onClose: () => void;
  /** Mờ + tắt tương tác khi cuộn tới footer (tránh đè nội dung). */
  dim: boolean;
  children: React.ReactNode;
}) {
  return (
    <aside
      className={`fixed top-[130px] z-40 hidden w-[150px] transition-opacity duration-300 min-[1560px]:block ${
        // Đặt ngay sát cột nội dung (rộng 1200px, canh giữa): 600 + 150 + 16 = 766.
        side === "left"
          ? "left-[calc(50%-766px)]"
          : "right-[calc(50%-766px)]"
      } ${dim ? "pointer-events-none opacity-0" : "opacity-100"}`}
    >
      <div className="relative">
        <button
          type="button"
          onClick={onClose}
          aria-label="Đóng banner"
          className="absolute -right-2 -top-2 z-10 flex h-6 w-6 items-center justify-center rounded-full border border-line bg-white text-ink-2 shadow transition hover:text-ink"
        >
          <CloseIcon className="h-3.5 w-3.5" />
        </button>
        <Link href={href} className="block">
          {children}
        </Link>
      </div>
    </aside>
  );
}

function ArtBody({ banner, isTet }: { banner: SideBanner; isTet?: boolean }) {
  return (
    <span
      className={`flex h-[430px] flex-col justify-end rounded-xl p-4 text-white shadow-lg transition hover:brightness-105 ${
        isTet
          ? "bg-[linear-gradient(160deg,#9E121B_0%,#640710_100%)] ring-2 ring-[#F5C542]/75"
          : GRADIENT[banner.accent]
      }`}
    >
      <span
        className={`text-[11px] font-bold uppercase tracking-wide ${
          isTet ? "text-[#FDE047]" : "text-white/80"
        }`}
      >
        {isTet ? "🧧 Ưu đãi Tết 2027" : "Ưu đãi"}
      </span>
      <b className="mt-1 block text-lg font-bold leading-tight">
        {banner.title}
      </b>
      {banner.subtitle && (
        <p className="mt-1 text-[12.5px] text-white/85">{banner.subtitle}</p>
      )}
      <span
        className={`mt-3 inline-flex w-fit items-center gap-1 rounded-full px-3 py-1 text-[12px] font-semibold ${
          isTet
            ? "bg-gradient-to-r from-[#FEF08A] to-[#F59E0B] text-[#640710]"
            : "bg-white/15"
        }`}
      >
        Xem ngay →
      </span>
    </span>
  );
}

export function SideBanners({
  left,
  right,
  images = [],
  seasonalTheme = "none",
}: {
  left: SideBanner;
  right: SideBanner;
  /** Ảnh admin tải lên (tối đa 2): [0]=trái, [1]=phải. Có ảnh -> thay art mặc định. */
  images?: BannerItem[];
  seasonalTheme?: SeasonalThemeId;
}) {
  const isTet = seasonalTheme === "tet2027";
  const [hidden, setHidden] = useState({ left: false, right: false });
  // Tự ẩn khi footer chạm tới vùng banner (banner cao ~560px tính từ đỉnh).
  const [nearFooter, setNearFooter] = useState(false);

  useEffect(() => {
    const footer = document.querySelector("footer");
    if (!footer) return;
    // Ẩn khi đỉnh footer lên tới vùng banner (banner cao ~560px tính từ đỉnh).
    const onScroll = () => {
      setNearFooter(footer.getBoundingClientRect().top < 580);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, []);

  const sides: {
    key: "left" | "right";
    href: string;
    body: React.ReactNode;
  }[] = [
    {
      key: "left",
      href: images[0]?.image ? images[0].href : left.href,
      body: images[0]?.image ? (
        <span
          className={`relative block h-[430px] overflow-hidden rounded-xl shadow-lg ${
            isTet ? "ring-2 ring-[#F5C542]/80" : ""
          }`}
        >
          <Image
            src={images[0].image}
            alt={images[0].alt || `${left.title} — Laptop Chính Nguyễn Đà Nẵng`}
            fill
            sizes="150px"
            className="object-cover"
          />
          {isTet && (
            <span className="absolute left-2 top-2 rounded-full border border-[#F5C542]/70 bg-[#7B0D16]/90 px-2 py-0.5 text-[10px] font-extrabold text-[#FDE047] shadow">
              🧧 Xuân 2027
            </span>
          )}
        </span>
      ) : (
        <ArtBody banner={left} isTet={isTet} />
      ),
    },
    {
      key: "right",
      href: images[1]?.image ? images[1].href : right.href,
      body: images[1]?.image ? (
        <span
          className={`relative block h-[430px] overflow-hidden rounded-xl shadow-lg ${
            isTet ? "ring-2 ring-[#F5C542]/80" : ""
          }`}
        >
          <Image
            src={images[1].image}
            alt={images[1].alt || `${right.title} — Laptop Chính Nguyễn Đà Nẵng`}
            fill
            sizes="150px"
            className="object-cover"
          />
          {isTet && (
            <span className="absolute left-2 top-2 rounded-full border border-[#F5C542]/70 bg-[#7B0D16]/90 px-2 py-0.5 text-[10px] font-extrabold text-[#FDE047] shadow">
              🌼 Lì Xì Tết
            </span>
          )}
        </span>
      ) : (
        <ArtBody banner={right} isTet={isTet} />
      ),
    },
  ];

  return (
    <>
      {sides.map((s) =>
        hidden[s.key] ? null : (
          <SideFrame
            key={s.key}
            side={s.key}
            href={s.href}
            dim={nearFooter}
            onClose={() => setHidden((h) => ({ ...h, [s.key]: true }))}
          >
            {s.body}
          </SideFrame>
        ),
      )}
    </>
  );
}
