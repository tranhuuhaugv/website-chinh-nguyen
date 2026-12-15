"use client";

import { useState, type ReactNode } from "react";

type TabId = "display" | "contact" | "tracking" | "needs";

export function SettingsTabs({
  hasTracking,
  panels,
}: {
  hasTracking: boolean;
  panels: Record<TabId, ReactNode>;
}) {
  const [tab, setTab] = useState<TabId>("display");

  const tabs: { id: TabId; label: string; dot?: boolean }[] = [
    { id: "display", label: "Hiển thị & Flash Sale" },
    { id: "contact", label: "Liên hệ & Chứng nhận" },
    { id: "tracking", label: "Đo lường & Marketing", dot: hasTracking },
    { id: "needs", label: "Nhu cầu sử dụng" },
  ];

  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-wrap gap-2 rounded-2xl border border-line/90 bg-white p-2 shadow-card">
        {tabs.map((t) => {
          const active = tab === t.id;
          return (
            <button
              key={t.id}
              type="button"
              onClick={() => setTab(t.id)}
              className={`flex items-center gap-2 rounded-xl px-4 py-2.5 text-[13.5px] font-semibold transition ${
                active
                  ? "bg-gradient-to-r from-green-d to-green text-white shadow-[0_4px_12px_rgba(11,94,44,0.22)]"
                  : "text-ink-2 hover:bg-green-tint/50 hover:text-green-d"
              }`}
            >
              <span>{t.label}</span>
              {t.dot && (
                <span
                  className={`h-2 w-2 rounded-full ${
                    active ? "bg-[#7EE0A0]" : "bg-green"
                  }`}
                  title="Đã cấu hình mã đo lường"
                />
              )}
            </button>
          );
        })}
      </div>

      <div>{panels[tab]}</div>
    </div>
  );
}
