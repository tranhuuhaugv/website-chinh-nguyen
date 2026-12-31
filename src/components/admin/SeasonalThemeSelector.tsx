"use client";

import { useState } from "react";
import type { SeasonalThemeId } from "../SeasonalTheme";

const OPTIONS: {
  id: SeasonalThemeId;
  label: string;
  badge: string;
  desc: string;
}[] = [
  {
    id: "none",
    label: "Mặc định",
    badge: "Xanh lá Chính Nguyễn",
    desc: "Giao diện chuẩn quanh năm, không hiệu ứng mùa lễ hội.",
  },
  {
    id: "tet2027",
    label: "Tết Đinh Mùi 2027",
    badge: "Đỏ son · Vàng kim · Hoa mai",
    desc: "Xuân Đinh Mùi Sang Trọng: banner chúc Tết + đếm ngược, đèn lồng đỏ và cánh hoa mai/đào rơi nhẹ.",
  },
  {
    id: "christmas",
    label: "Giáng Sinh",
    badge: "Đỏ Noel · Dây đèn · Tuyết rơi",
    desc: "Tông màu lễ hội Giáng Sinh, dây đèn nhấp nháy và tuyết rơi nhẹ.",
  },
];

/**
 * Bộ chọn giao diện mùa lễ hội lưu vào bảng Setting (`seasonalTheme`).
 * Chọn 1 chế độ duy nhất để tránh bật trùng nhiều theme cùng lúc.
 */
export function SeasonalThemeSelector({
  initial,
}: {
  initial: SeasonalThemeId;
}) {
  const [selected, setSelected] = useState<SeasonalThemeId>(initial);
  const [busy, setBusy] = useState(false);
  const [savedMsg, setSavedMsg] = useState<string | null>(null);

  async function choose(next: SeasonalThemeId) {
    if (next === selected || busy) return;
    const prev = selected;
    setSelected(next);
    setBusy(true);
    setSavedMsg(null);
    try {
      const res = await fetch("/api/admin/settings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ key: "seasonalTheme", value: next }),
      });
      if (!res.ok) {
        setSelected(prev);
        setSavedMsg("Lưu thất bại, vui lòng thử lại.");
      } else {
        setSavedMsg("Đã áp dụng ngay cho toàn website.");
      }
    } catch {
      setSelected(prev);
      setSavedMsg("Lỗi kết nối, vui lòng thử lại.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="flex flex-col gap-3">
      <div className="grid gap-3 sm:grid-cols-3">
        {OPTIONS.map((opt) => {
          const active = selected === opt.id;
          return (
            <button
              key={opt.id}
              type="button"
              disabled={busy}
              onClick={() => choose(opt.id)}
              aria-pressed={active}
              className={`flex flex-col items-start rounded-xl border p-3.5 text-left transition disabled:opacity-60 ${
                active
                  ? opt.id === "tet2027"
                    ? "border-[#C81D25] bg-[#FFF8F4] ring-2 ring-[#F5C542]/60"
                    : "border-green bg-green-tint ring-2 ring-green/20"
                  : "border-line bg-white hover:border-muted/60 hover:bg-bg/50"
              }`}
            >
              <div className="flex w-full items-center justify-between gap-2">
                <span className="text-[14px] font-bold text-ink">{opt.label}</span>
                <span
                  className={`h-4 w-4 shrink-0 rounded-full border-2 ${
                    active
                      ? opt.id === "tet2027"
                        ? "border-[#C81D25] bg-[#C81D25]"
                        : "border-green bg-green"
                      : "border-muted/50 bg-white"
                  }`}
                />
              </div>
              <span
                className={`mt-1 inline-block rounded-full px-2 py-0.5 text-[11px] font-semibold ${
                  opt.id === "tet2027"
                    ? "bg-[#FEE2E2] text-[#9E121B]"
                    : opt.id === "christmas"
                      ? "bg-[#FEF3C7] text-[#92400E]"
                      : "bg-green-soft text-green-d"
                }`}
              >
                {opt.badge}
              </span>
              <p className="mt-2 text-[12px] leading-relaxed text-muted">
                {opt.desc}
              </p>
            </button>
          );
        })}
      </div>
      {savedMsg && (
        <p className="text-[12.5px] font-medium text-green-d">{savedMsg}</p>
      )}
    </div>
  );
}
