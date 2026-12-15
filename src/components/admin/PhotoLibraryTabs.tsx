"use client";

import { useState, type ReactNode } from "react";

type TabId = "customer" | "store";

export function PhotoLibraryTabs({
  initialTab = "customer",
  customerCount,
  storeCount,
  customerPanel,
  storePanel,
}: {
  initialTab?: TabId;
  customerCount: number;
  storeCount: number;
  customerPanel: ReactNode;
  storePanel: ReactNode;
}) {
  const [tab, setTab] = useState<TabId>(initialTab);

  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-wrap gap-2 rounded-2xl border border-line/90 bg-white p-2 shadow-card">
        <button
          type="button"
          onClick={() => setTab("customer")}
          className={`flex items-center gap-2 rounded-xl px-4 py-2.5 text-[13.5px] font-semibold transition ${
            tab === "customer"
              ? "bg-gradient-to-r from-green-d to-green text-white shadow-[0_4px_12px_rgba(11,94,44,0.22)]"
              : "text-ink-2 hover:bg-green-tint/50 hover:text-green-d"
          }`}
        >
          <span>Ảnh khách hàng (Trang chủ)</span>
          <span
            className={`rounded-full px-2 py-0.5 text-[11px] font-bold ${
              tab === "customer"
                ? "bg-white/20 text-white"
                : "bg-bg text-ink-2"
            }`}
          >
            {customerCount}
          </span>
        </button>

        <button
          type="button"
          onClick={() => setTab("store")}
          className={`flex items-center gap-2 rounded-xl px-4 py-2.5 text-[13.5px] font-semibold transition ${
            tab === "store"
              ? "bg-gradient-to-r from-green-d to-green text-white shadow-[0_4px_12px_rgba(11,94,44,0.22)]"
              : "text-ink-2 hover:bg-green-tint/50 hover:text-green-d"
          }`}
        >
          <span>Ảnh không gian cửa hàng (Giới thiệu &amp; SEO)</span>
          <span
            className={`rounded-full px-2 py-0.5 text-[11px] font-bold ${
              tab === "store" ? "bg-white/20 text-white" : "bg-bg text-ink-2"
            }`}
          >
            {storeCount}
          </span>
        </button>
      </div>

      <div>{tab === "customer" ? customerPanel : storePanel}</div>
    </div>
  );
}
