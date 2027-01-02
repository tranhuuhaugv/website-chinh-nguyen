"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { CategoryIcon, EditIcon } from "@/components/icons";
import type { Category } from "@/lib/types";
import { normGroup } from "@/lib/category-groups";

const GROUP_LABEL: Record<string, string> = {
  "thuong-hieu": "Thương hiệu",
  "loai-may": "Loại máy",
  "nhu-cau": "Nhu cầu",
  khac: "Khác",
};

const orderBtnClass =
  "flex h-7 w-7 items-center justify-center rounded-lg border border-line bg-white text-[13px] font-medium text-ink-2 transition hover:border-green hover:text-green-d disabled:cursor-not-allowed disabled:opacity-30 disabled:hover:border-line disabled:hover:text-ink-2";

/**
 * Sắp xếp thứ tự toàn bộ "Danh mục nổi bật" trên trang chủ trong 1 danh sách duy nhất.
 * Hỗ trợ kéo thả + nút ← →. Lưu qua PATCH /api/admin/categories.
 */
export function HomeCategoryOrder({
  categories,
  onSaved,
}: {
  categories: Category[];
  onSaved?: (orderedSlugs: string[]) => void;
}) {
  const router = useRouter();
  const [items, setItems] = useState<Category[]>(categories);
  const [dragIndex, setDragIndex] = useState<number | null>(null);
  const [dragOverIndex, setDragOverIndex] = useState<number | null>(null);
  const [dirty, setDirty] = useState(false);
  const [status, setStatus] = useState<"idle" | "saving" | "done" | "error">(
    "idle",
  );

  function move(from: number, to: number) {
    if (to < 0 || to >= items.length || from === to) return;
    setItems((prev) => {
      const next = [...prev];
      const [moved] = next.splice(from, 1);
      next.splice(to, 0, moved);
      return next;
    });
    setDirty(true);
    setStatus("idle");
  }

  async function save() {
    setStatus("saving");
    try {
      const order = items.map((c) => c.slug);
      const res = await fetch("/api/admin/categories", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ order }),
      });
      if (res.ok) {
        setDirty(false);
        setStatus("done");
        onSaved?.(order);
        router.refresh();
      } else {
        setStatus("error");
      }
    } catch {
      setStatus("error");
    }
  }

  if (items.length === 0) {
    return (
      <div className="p-8 text-center text-[13.5px] text-muted">
        Chưa có danh mục nào hiển thị trên trang chủ.
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-4 p-4">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-line bg-[#FAFBF9] px-4 py-3">
        <p className="text-[13px] text-ink-2">
          Kéo thả thẻ hoặc bấm <b>← →</b> để đổi thứ tự khối{" "}
          <b>Danh mục nổi bật</b> trên trang chủ (máy tính hiển thị <b>8 mục / hàng</b>).
        </p>
        <div className="flex flex-wrap items-center gap-2.5">
          {dirty && status === "idle" && (
            <span className="text-[12.5px] font-medium text-[#B45309]">
              Có thay đổi chưa lưu
            </span>
          )}
          {status === "done" && (
            <span className="text-[12.5px] font-medium text-green-d">
              Đã lưu! Trang chủ đã cập nhật.
            </span>
          )}
          {status === "error" && (
            <span className="text-[12.5px] font-medium text-sale">
              Lưu thất bại, thử lại.
            </span>
          )}
          <button
            type="button"
            onClick={save}
            disabled={!dirty || status === "saving"}
            className="h-9 rounded-xl bg-gradient-to-r from-green-d to-green px-4 text-[13px] font-semibold text-white shadow-[0_3px_10px_rgba(11,94,44,.22)] transition hover:shadow-[0_5px_14px_rgba(11,94,44,.32)] disabled:cursor-not-allowed disabled:opacity-50"
          >
            {status === "saving" ? "Đang lưu…" : "Lưu thứ tự"}
          </button>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4 2xl:grid-cols-8">
        {items.map((cat, i) => {
          const gKey = normGroup(cat.group);
          const gLabel = GROUP_LABEL[gKey] ?? "Khác";
          const isOver = dragOverIndex === i && dragIndex !== i;

          return (
            <div
              key={cat.slug}
              draggable
              onDragStart={() => setDragIndex(i)}
              onDragOver={(e) => {
                e.preventDefault();
                if (dragOverIndex !== i) setDragOverIndex(i);
              }}
              onDrop={(e) => {
                e.preventDefault();
                if (dragIndex !== null && dragIndex !== i) {
                  move(dragIndex, i);
                }
                setDragIndex(null);
                setDragOverIndex(null);
              }}
              onDragEnd={() => {
                setDragIndex(null);
                setDragOverIndex(null);
              }}
              className={`group flex cursor-grab flex-col items-center rounded-xl border p-3 text-center transition active:cursor-grabbing ${
                isOver
                  ? "border-green bg-green-tint/50 ring-2 ring-green/20"
                  : "border-line bg-white hover:border-green/50 hover:shadow-sm"
              }`}
            >
              {/* Hàng trên: số thứ tự + nút sửa nhanh */}
              <div className="mb-2 flex w-full items-center justify-between gap-1">
                <span
                  className={`inline-flex h-5 min-w-[22px] items-center justify-center rounded-full px-1.5 text-[11px] font-bold tabular-nums ${
                    i < 8
                      ? "bg-green-tint text-green-d"
                      : "bg-bg text-ink-2"
                  }`}
                  title={i < 8 ? "Hàng 1 trên máy tính" : "Hàng 2 trở đi trên máy tính"}
                >
                  #{i + 1}
                </span>
                <Link
                  href={`/admin/danh-muc/${cat.slug}`}
                  title="Sửa danh mục"
                  aria-label={`Sửa ${cat.name}`}
                  className="flex h-6 w-6 items-center justify-center rounded-md text-muted transition hover:bg-green-tint hover:text-green-d"
                >
                  <EditIcon className="h-3.5 w-3.5" />
                </Link>
              </div>

              {/* Ảnh / icon đại diện */}
              <div className="relative mb-2">
                {cat.tag && (
                  <span className="absolute -top-2 left-1/2 z-[2] -translate-x-1/2 whitespace-nowrap rounded-full bg-sale px-1.5 py-0.5 text-[9.5px] font-semibold text-white">
                    {cat.tag}
                  </span>
                )}
                {cat.image ? (
                  <span className="relative block h-14 w-14 overflow-hidden rounded-xl border border-line/60 bg-white">
                    <Image
                      src={cat.image}
                      alt={cat.name}
                      fill
                      sizes="56px"
                      className="object-cover"
                    />
                  </span>
                ) : (
                  <span className="flex h-14 w-14 items-center justify-center rounded-xl bg-green-soft text-green-d">
                    <CategoryIcon name={cat.icon} className="h-7 w-7" />
                  </span>
                )}
              </div>

              {/* Tên + nhóm */}
              <b className="line-clamp-2 text-[13px] font-semibold leading-snug text-ink">
                {cat.name}
              </b>
              <span className="mt-0.5 text-[11px] text-muted">{gLabel}</span>

              {/* Nút đổi vị trí */}
              <div className="mt-2.5 flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => move(i, i - 1)}
                  disabled={i === 0}
                  title="Đưa lên trước"
                  aria-label={`Đưa ${cat.name} lên trước`}
                  className={orderBtnClass}
                >
                  ←
                </button>
                <button
                  type="button"
                  onClick={() => move(i, i + 1)}
                  disabled={i === items.length - 1}
                  title="Đưa ra sau"
                  aria-label={`Đưa ${cat.name} ra sau`}
                  className={orderBtnClass}
                >
                  →
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
