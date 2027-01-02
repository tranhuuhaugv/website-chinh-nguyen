"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import type { BannerItem } from "@/lib/types";
import { ImageUpload } from "./ImageUpload";

// Quản lý banner trang chủ: 3 slide hero (hỗ trợ đổi thứ tự) + 2 banner treo bên. Lưu thật vào DB.

type Slot = { id: string; image: string; href: string; alt: string };

const emptySlots = (prefix: string, n: number, from: BannerItem[]): Slot[] =>
  Array.from({ length: n }, (_, i) => ({
    id: `${prefix}-${i}`,
    image: from[i]?.image ?? "",
    href: from[i]?.href ?? "",
    alt: from[i]?.alt ?? "",
  }));

const orderBtnClass =
  "flex h-7 w-7 items-center justify-center rounded-lg border border-line bg-white text-[13px] font-medium text-ink-2 transition hover:border-green hover:text-green-d disabled:cursor-not-allowed disabled:opacity-30 disabled:hover:border-line disabled:hover:text-ink-2";

function SlotEditor({
  label,
  ratio,
  slot,
  onChange,
  headerActions,
  draggable,
  isDragOver,
  onDragStart,
  onDragOver,
  onDrop,
  onDragEnd,
}: {
  label: string;
  ratio: string;
  slot: Slot;
  onChange: (s: Slot) => void;
  headerActions?: React.ReactNode;
  draggable?: boolean;
  isDragOver?: boolean;
  onDragStart?: () => void;
  onDragOver?: (e: React.DragEvent) => void;
  onDrop?: (e: React.DragEvent) => void;
  onDragEnd?: () => void;
}) {
  return (
    <div
      draggable={draggable}
      onDragStart={onDragStart}
      onDragOver={onDragOver}
      onDrop={onDrop}
      onDragEnd={onDragEnd}
      className={`rounded-xl border p-3 transition ${
        isDragOver
          ? "border-green bg-green-tint/40 ring-2 ring-green/20"
          : "border-line/80 bg-[#FAFBF9]"
      } ${draggable ? "cursor-grab active:cursor-grabbing" : ""}`}
    >
      <div className="mb-2 flex items-center justify-between gap-2">
        <p className="text-[13px] font-semibold text-ink">{label}</p>
        {headerActions}
      </div>
      <ImageUpload
        value={slot.image}
        ratio={ratio}
        onChange={(url) => onChange({ ...slot, image: url })}
      />
      <input
        value={slot.href}
        onChange={(e) => onChange({ ...slot, href: e.target.value })}
        placeholder="Link khi bấm vào (vd /san-pham)"
        className="mt-2 h-9 w-full rounded-lg border border-line bg-white px-3 text-[13px] text-ink outline-none focus:border-green"
      />
      <input
        value={slot.alt}
        onChange={(e) => onChange({ ...slot, alt: e.target.value })}
        placeholder="Mô tả ảnh SEO (alt, vd: Ưu đãi laptop Đà Nẵng)"
        className="mt-2 h-9 w-full rounded-lg border border-line bg-white px-3 text-[13px] text-ink outline-none focus:border-green"
      />
    </div>
  );
}

export function BannerManager({
  initialHero,
  initialSide,
}: {
  initialHero: BannerItem[];
  initialSide: BannerItem[];
}) {
  const router = useRouter();
  const [hero, setHero] = useState<Slot[]>(
    emptySlots("hero", Math.max(3, initialHero.length), initialHero),
  );
  const [side, setSide] = useState<Slot[]>(
    emptySlots("side", 2, initialSide),
  );
  const [dragIndex, setDragIndex] = useState<number | null>(null);
  const [dragOverIndex, setDragOverIndex] = useState<number | null>(null);
  const [dirty, setDirty] = useState(false);
  const [status, setStatus] = useState<"idle" | "saving" | "done" | "error">(
    "idle",
  );

  function markDirty() {
    setDirty(true);
    setStatus("idle");
  }

  function setHeroAt(i: number, s: Slot) {
    setHero((prev) => prev.map((x, idx) => (idx === i ? s : x)));
    markDirty();
  }

  function moveHero(from: number, to: number) {
    if (to < 0 || to >= hero.length || from === to) return;
    setHero((prev) => {
      const next = [...prev];
      const [moved] = next.splice(from, 1);
      next.splice(to, 0, moved);
      return next;
    });
    markDirty();
  }

  function setSideAt(i: number, s: Slot) {
    setSide((prev) => prev.map((x, idx) => (idx === i ? s : x)));
    markDirty();
  }

  function swapSide() {
    setSide((prev) => [prev[1], prev[0]]);
    markDirty();
  }

  async function save() {
    setStatus("saving");
    try {
      const strip = (list: Slot[]) =>
        list.map(({ image, href, alt }) => ({ image, href, alt }));
      const res = await fetch("/api/admin/banners", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ hero: strip(hero), side: strip(side) }),
      });
      if (res.ok) {
        setDirty(false);
        setStatus("done");
        router.refresh();
      } else {
        setStatus("error");
      }
    } catch {
      setStatus("error");
    }
  }

  return (
    <div className="flex flex-col gap-6">
      <section className="rounded-2xl border border-line bg-white p-6 shadow-sm">
        <h2 className="mb-1 text-[15px] font-bold text-ink">
          Banner chính (slide trang chủ)
        </h2>
        <p className="mb-5 text-[13px] text-muted">
          Tỉ lệ khuyến nghị: ngang ~1200×380. Đặt chữ/logo quan trọng vào GIỮA
          ảnh — trên điện thoại 2 mép sẽ bị cắt nhẹ. Dùng nút ← → hoặc kéo thả
          để đổi thứ tự hiển thị, sau đó bấm “Lưu banner”.
        </p>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {hero.map((slot, i) => (
            <SlotEditor
              key={slot.id}
              label={`Slide ${i + 1}`}
              ratio="aspect-[1200/380]"
              slot={slot}
              onChange={(s) => setHeroAt(i, s)}
              draggable
              isDragOver={dragOverIndex === i && dragIndex !== i}
              onDragStart={() => setDragIndex(i)}
              onDragOver={(e) => {
                e.preventDefault();
                if (dragOverIndex !== i) setDragOverIndex(i);
              }}
              onDrop={(e) => {
                e.preventDefault();
                if (dragIndex !== null && dragIndex !== i) {
                  moveHero(dragIndex, i);
                }
                setDragIndex(null);
                setDragOverIndex(null);
              }}
              onDragEnd={() => {
                setDragIndex(null);
                setDragOverIndex(null);
              }}
              headerActions={
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={() => moveHero(i, i - 1)}
                    disabled={i === 0}
                    title="Đưa lên trước"
                    aria-label={`Đưa Slide ${i + 1} lên trước`}
                    className={orderBtnClass}
                  >
                    ←
                  </button>
                  <button
                    type="button"
                    onClick={() => moveHero(i, i + 1)}
                    disabled={i === hero.length - 1}
                    title="Đưa ra sau"
                    aria-label={`Đưa Slide ${i + 1} ra sau`}
                    className={orderBtnClass}
                  >
                    →
                  </button>
                </div>
              }
            />
          ))}
        </div>
      </section>

      <section className="rounded-2xl border border-line bg-white p-6 shadow-sm">
        <div className="mb-1 flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-[15px] font-bold text-ink">Banner treo 2 bên</h2>
          <button
            type="button"
            onClick={swapSide}
            className="rounded-lg border border-line bg-white px-3 py-1.5 text-[12.5px] font-medium text-ink-2 transition hover:border-green hover:text-green-d"
          >
            ⇄ Đổi vị trí Trái ↔ Phải
          </button>
        </div>
        <p className="mb-5 text-[13px] text-muted">
          Tỉ lệ khuyến nghị: dọc ~150×430. Chỉ hiện trên màn hình rất rộng.
        </p>
        <div className="grid grid-cols-1 gap-4 sm:max-w-lg sm:grid-cols-2">
          <SlotEditor
            key={side[0].id}
            label="Bên trái"
            ratio="aspect-[150/430]"
            slot={side[0]}
            onChange={(s) => setSideAt(0, s)}
          />
          <SlotEditor
            key={side[1].id}
            label="Bên phải"
            ratio="aspect-[150/430]"
            slot={side[1]}
            onChange={(s) => setSideAt(1, s)}
          />
        </div>
      </section>

      <div className="flex flex-wrap items-center gap-3">
        <button
          type="button"
          onClick={save}
          disabled={status === "saving"}
          className="h-11 rounded-xl bg-gradient-to-r from-green-d to-green px-6 text-sm font-semibold text-white shadow-[0_4px_12px_rgba(11,94,44,.25)] transition hover:shadow-[0_6px_16px_rgba(11,94,44,.38)] disabled:opacity-60"
        >
          {status === "saving" ? "Đang lưu…" : "Lưu banner"}
        </button>
        {dirty && status === "idle" && (
          <span className="text-[13px] font-medium text-[#B45309]">
            Có thay đổi chưa lưu.
          </span>
        )}
        {status === "done" && (
          <span className="text-[13px] font-medium text-green-d">
            Đã lưu! Trang chủ đã được cập nhật.
          </span>
        )}
        {status === "error" && (
          <span className="text-[13px] font-medium text-sale">
            Lưu thất bại, thử lại.
          </span>
        )}
      </div>
    </div>
  );
}
