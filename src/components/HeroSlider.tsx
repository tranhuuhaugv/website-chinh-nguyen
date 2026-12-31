"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import type { BannerItem, HeroSlide } from "@/lib/types";
import type { SeasonalThemeId } from "./SeasonalTheme";
import { Container } from "./Container";
import { HeroSlideArt } from "./HeroSlideArt";
import { TET_2027_SLIDES, TetHeroBanner } from "./TetHeroBanner";
import { ChevronLeftIcon, ChevronRightIcon } from "./icons";

const AUTOPLAY_MS = 5000;

// Banner chính dạng slide (carousel). Client Component vì cần tự chạy + điều khiển.
// Có ảnh banner admin tải lên (imageSlides) -> hiện ảnh thật; không thì dùng art mặc định.

export function HeroSlider({
  slides,
  imageSlides = [],
  seasonalTheme = "none",
}: {
  slides: HeroSlide[];
  imageSlides?: BannerItem[];
  seasonalTheme?: SeasonalThemeId;
}) {
  const [index, setIndex] = useState(0);
  const touchStartX = useRef<number | null>(null);
  const isTet = seasonalTheme === "tet2027";
  const useImages = !isTet && imageSlides.length > 0;
  const count = isTet
    ? TET_2027_SLIDES.length
    : useImages
      ? imageSlides.length
      : slides.length;

  const goTo = (i: number) => setIndex(((i % count) + count) % count);

  useEffect(() => {
    if (count <= 1) return;
    const id = setInterval(() => setIndex((p) => (p + 1) % count), AUTOPLAY_MS);
    return () => clearInterval(id);
  }, [count]);

  function handleTouchStart(e: React.TouchEvent) {
    touchStartX.current = e.touches[0]?.clientX ?? null;
  }

  function handleTouchEnd(e: React.TouchEvent) {
    if (touchStartX.current === null || count <= 1) return;
    const endX = e.changedTouches[0]?.clientX ?? touchStartX.current;
    const delta = endX - touchStartX.current;
    touchStartX.current = null;
    if (Math.abs(delta) < 40) return;
    goTo(delta < 0 ? index + 1 : index - 1);
  }

  return (
    <section className="py-3 sm:py-4">
      <Container>
        {/* H1 của trang chủ nằm ở khối HomeIntro (hiển thị thật, không ẩn). */}

        <div
          onTouchStart={handleTouchStart}
          onTouchEnd={handleTouchEnd}
          className={`group relative w-full overflow-hidden rounded-2xl ring-1 ring-black/5 ${
            isTet
              ? "min-h-[248px] sm:min-h-[272px] md:min-h-0 md:aspect-[1200/380] shadow-[0_18px_42px_rgba(124,15,22,0.22)]"
              : "aspect-[1200/380] max-[900px]:aspect-[16/7] shadow-[0_16px_40px_rgba(11,94,44,0.18)]"
          }`}
        >
          {/* Track trượt ngang */}
          <div
            className="flex h-full w-full transition-transform duration-500 ease-out"
            style={{ transform: `translateX(-${index * 100}%)` }}
          >
            {isTet
              ? TET_2027_SLIDES.map((slide) => (
                  <Link
                    key={slide.id}
                    href={slide.href}
                    aria-label={`${slide.title1} ${slide.title2}`}
                    className="block h-full w-full shrink-0"
                  >
                    <TetHeroBanner slide={slide} />
                  </Link>
                ))
              : useImages
                ? imageSlides.map((b, i) => {
                    const altText =
                      b.alt ||
                      `Laptop Đà Nẵng chính hãng giá tốt tại Laptop Chính Nguyễn — Ưu đãi ${i + 1}`;
                    return (
                      <Link
                        key={i}
                        href={b.href}
                        aria-label={altText}
                        className="relative block h-full w-full shrink-0"
                      >
                        <Image
                          src={b.image}
                          alt={altText}
                          fill
                          sizes="(max-width: 900px) 100vw, 1200px"
                          className="object-cover"
                          priority={i === 0}
                        />
                      </Link>
                    );
                  })
                : slides.map((slide) => (
                    <Link
                      key={slide.id}
                      href={slide.href}
                      aria-label={`${slide.title1} ${slide.title2 ?? ""}`.trim()}
                      className="block h-full w-full shrink-0"
                    >
                      <HeroSlideArt slide={slide} />
                    </Link>
                  ))}
          </div>

          {count > 1 && (
            <>
              <button
                type="button"
                onClick={() => goTo(index - 1)}
                aria-label="Banner trước"
                className={`absolute left-3 top-1/2 z-10 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full bg-white/20 text-white opacity-0 backdrop-blur-md ring-1 ring-white/30 transition hover:bg-white hover:text-ink group-hover:opacity-100 sm:left-4 sm:h-11 sm:w-11 ${
                  isTet ? "max-[639px]:hidden" : "max-[900px]:opacity-100"
                }`}
              >
                <ChevronLeftIcon className="h-5 w-5" />
              </button>
              <button
                type="button"
                onClick={() => goTo(index + 1)}
                aria-label="Banner sau"
                className={`absolute right-3 top-1/2 z-10 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full bg-white/20 text-white opacity-0 backdrop-blur-md ring-1 ring-white/30 transition hover:bg-white hover:text-ink group-hover:opacity-100 sm:right-4 sm:h-11 sm:w-11 ${
                  isTet ? "max-[639px]:hidden" : "max-[900px]:opacity-100"
                }`}
              >
                <ChevronRightIcon className="h-5 w-5" />
              </button>

              <div className="absolute bottom-3 left-1/2 z-10 flex -translate-x-1/2 gap-2 sm:bottom-4">
                {Array.from({ length: count }, (_, i) => (
                  <button
                    key={i}
                    type="button"
                    onClick={() => goTo(i)}
                    aria-label={`Tới banner ${i + 1}`}
                    aria-current={i === index}
                    className={`h-2 rounded-full transition-all ${
                      i === index
                        ? isTet
                          ? "w-7 bg-[#FDE047]"
                          : "w-7 bg-white"
                        : "w-2 bg-white/55 hover:bg-white/80"
                    }`}
                  />
                ))}
              </div>
            </>
          )}
        </div>
      </Container>
    </section>
  );
}
