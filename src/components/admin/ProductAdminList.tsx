"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { EditIcon, PlusIcon, SearchIcon, TrashIcon } from "@/components/icons";
import { ProductImage } from "@/components/ProductImage";
import { formatPrice, shortCpu, shortSize } from "@/lib/format";
import type { ProductAccent } from "@/lib/types";

// Quản lý sản phẩm: tìm kiếm + lọc hãng/dòng máy/tình trạng/kho, sửa nhanh
// giá bán, trạng thái kho, Nổi bật, Hiển thị và STT ngay tại dòng bảng.

export interface AdminProduct {
  id: string;
  slug: string;
  name: string;
  brand: string;
  price: number;
  condition: string;
  stockStatus: string;
  cpu: string;
  ram: string;
  storage: string;
  series: string;
  updatedBy: string;
  image: string | null;
  accent?: ProductAccent;
  isFeatured: boolean;
  active: boolean;
  views: number;
  sort: number;
}

const PER_PAGE = 20;
const SCROLL_KEY = "admin-products-scroll";

const STOCK_STYLE: Record<string, string> = {
  con_hang: "border-green/30 bg-green-soft text-green-d",
  sap_ve: "border-amber/40 bg-amber/15 text-[#9A6E00]",
  het_hang: "border-sale/30 bg-sale/10 text-sale",
};

function saveScroll(url: string) {
  try {
    sessionStorage.setItem(SCROLL_KEY, JSON.stringify({ url, y: window.scrollY }));
  } catch {
    /* bỏ qua */
  }
}

export function ProductAdminList({
  products,
  seriesList = [],
}: {
  products: AdminProduct[];
  seriesList?: { slug: string; name: string }[];
}) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [rows, setRows] = useState(products);
  const [q, setQ] = useState(() => searchParams.get("q") ?? "");
  const [brand, setBrand] = useState(() => searchParams.get("brand") ?? "Tất cả");
  const [series, setSeries] = useState(() => searchParams.get("series") ?? "Tất cả");
  const [cond, setCond] = useState(() => searchParams.get("cond") ?? "Tất cả");
  const [stock, setStock] = useState(() => searchParams.get("stock") ?? "all");
  const [page, setPage] = useState(() => Number(searchParams.get("page")) || 1);
  const [busy, setBusy] = useState<string | null>(null);
  const [editingPriceId, setEditingPriceId] = useState<string | null>(null);
  const [priceDraft, setPriceDraft] = useState("");
  const [toast, setToast] = useState<string | null>(null);

  function showToast(msg: string) {
    setToast(msg);
    setTimeout(() => setToast((cur) => (cur === msg ? null : cur)), 2200);
  }

  useEffect(() => {
    const sp = new URLSearchParams();
    if (q.trim()) sp.set("q", q.trim());
    if (brand !== "Tất cả") sp.set("brand", brand);
    if (series !== "Tất cả") sp.set("series", series);
    if (cond !== "Tất cả") sp.set("cond", cond);
    if (stock !== "all") sp.set("stock", stock);
    if (page > 1) sp.set("page", String(page));
    const qs = sp.toString();
    if (qs !== searchParams.toString()) {
      router.replace(qs ? `${pathname}?${qs}` : pathname, { scroll: false });
    }
  }, [q, brand, series, cond, stock, page, pathname, router, searchParams]);

  const listUrl = searchParams.toString()
    ? `${pathname}?${searchParams.toString()}`
    : pathname;

  useEffect(() => {
    try {
      const raw = sessionStorage.getItem(SCROLL_KEY);
      if (!raw) return;
      sessionStorage.removeItem(SCROLL_KEY);
      const saved = JSON.parse(raw) as { url: string; y: number };
      if (saved.url === listUrl) window.scrollTo(0, saved.y);
    } catch {
      /* bỏ qua */
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const brands = useMemo(
    () => Array.from(new Set(rows.map((p) => p.brand))).sort(),
    [rows],
  );

  const stockCounts = useMemo(() => {
    let conHang = 0;
    let sapVe = 0;
    let hetHang = 0;
    let hidden = 0;
    for (const p of rows) {
      if (!p.active) hidden++;
      const s = p.stockStatus || "con_hang";
      if (s === "het_hang") hetHang++;
      else if (s === "sap_ve") sapVe++;
      else conHang++;
    }
    return { all: rows.length, conHang, sapVe, hetHang, hidden };
  }, [rows]);

  const brandSeries = useMemo(() => {
    if (brand === "Tất cả") return [];
    const bslug = brand.toLowerCase().replace(/[^a-z0-9]+/g, "-");
    return seriesList.filter((s) => s.slug.startsWith(`${bslug}-`));
  }, [brand, seriesList]);

  const filtered = useMemo(() => {
    const kw = q.trim().toLowerCase();
    return rows.filter((p) => {
      if (brand !== "Tất cả" && p.brand !== brand) return false;
      if (series !== "Tất cả" && p.series !== series) return false;
      if (cond !== "Tất cả") {
        const isNew = p.condition === "new";
        if (cond === "Cũ" && isNew) return false;
        if (cond === "Mới" && !isNew) return false;
      }
      if (stock === "hidden" && p.active) return false;
      if (
        (stock === "con_hang" || stock === "sap_ve" || stock === "het_hang") &&
        (p.stockStatus || "con_hang") !== stock
      ) {
        return false;
      }
      if (kw && !`${p.name} ${p.brand} ${p.cpu} ${p.ram}`.toLowerCase().includes(kw)) {
        return false;
      }
      return true;
    });
  }, [rows, q, brand, series, cond, stock]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PER_PAGE));
  const cur = Math.min(page, totalPages);
  const shown = filtered.slice((cur - 1) * PER_PAGE, cur * PER_PAGE);

  async function remove(p: AdminProduct) {
    if (!confirm(`Xoá sản phẩm "${p.name}"? Thao tác không thể hoàn tác.`)) return;
    setBusy(p.id);
    try {
      const res = await fetch(`/api/admin/products?id=${p.id}`, {
        method: "DELETE",
      });
      if (res.ok) {
        setRows((prev) => prev.filter((x) => x.id !== p.id));
        showToast("Đã xoá sản phẩm");
        router.refresh();
      } else {
        alert("Xoá thất bại, vui lòng thử lại.");
      }
    } finally {
      setBusy(null);
    }
  }

  // Sửa nhanh 1 field ngay trong danh sách (giá, kho, nổi bật, hiển thị, STT).
  async function quick(id: string, patch: Partial<AdminProduct>, label = "Đã lưu") {
    setRows((prev) => prev.map((x) => (x.id === id ? { ...x, ...patch } : x)));
    try {
      const res = await fetch("/api/admin/products", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id, ...patch }),
      });
      if (res.ok) {
        const json = (await res.json().catch(() => null)) as {
          updatedBy?: string;
        } | null;
        if (json?.updatedBy) {
          setRows((prev) =>
            prev.map((x) =>
              x.id === id ? { ...x, updatedBy: json.updatedBy! } : x,
            ),
          );
        }
        showToast(`${label} ✓`);
      } else {
        alert("Lưu thất bại, thử lại.");
        router.refresh();
      }
    } catch {
      alert("Lỗi kết nối máy chủ.");
      router.refresh();
    }
  }

  function startEditPrice(p: AdminProduct) {
    setEditingPriceId(p.id);
    setPriceDraft(String(p.price));
  }

  function commitPrice(p: AdminProduct) {
    const clean = Number(priceDraft.replace(/[.,\s]/g, ""));
    setEditingPriceId(null);
    if (!Number.isFinite(clean) || clean <= 0 || clean === p.price) return;
    quick(p.id, { price: Math.round(clean) }, "Đã cập nhật giá");
  }

  const chip = (active: boolean) =>
    `shrink-0 rounded-full px-3 py-1.5 text-[12.5px] font-semibold transition ${
      active
        ? "bg-gradient-to-r from-green-d to-green text-white shadow-sm"
        : "border border-line bg-white text-ink-2 hover:border-green/50 hover:text-green-d"
    }`;

  return (
    <div className="flex flex-col gap-4">
      {/* Tiêu đề & nút hành động */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-[19px] font-extrabold tracking-[-0.01em] text-ink">
            Kho sản phẩm ({rows.length})
          </h1>
          <p className="mt-0.5 text-[12.5px] text-muted">
            Bấm trực tiếp vào <b>Giá bán</b> hoặc <b>Kho hàng</b> để sửa nhanh
            ngay tại bảng — tự lưu tức thì.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Link
            href="/admin/san-pham/noi-bat"
            className="flex h-9 items-center gap-1.5 rounded-xl border border-line bg-white px-3.5 text-[13px] font-semibold text-ink-2 shadow-sm transition hover:border-green hover:text-green-d"
          >
            ⇅ Sắp xếp nổi bật
          </Link>
          <Link
            href={
              brand !== "Tất cả"
                ? `/admin/san-pham/them?brand=${encodeURIComponent(brand)}${
                    series !== "Tất cả"
                      ? `&series=${encodeURIComponent(series)}`
                      : ""
                  }`
                : "/admin/san-pham/them"
            }
            className="flex h-9 items-center gap-1.5 rounded-xl bg-gradient-to-r from-green-d to-green px-4 text-[13px] font-semibold text-white shadow-[0_4px_12px_rgba(11,94,44,0.22)] transition hover:brightness-105"
          >
            <PlusIcon className="h-4 w-4" />
            Thêm sản phẩm
          </Link>
        </div>
      </div>

      {/* 5 thẻ lọc nhanh theo trạng thái kho */}
      <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-5">
        {[
          { key: "all", label: "Tất cả", count: stockCounts.all, tone: "text-ink" },
          { key: "con_hang", label: "Còn hàng", count: stockCounts.conHang, tone: "text-green-d" },
          { key: "sap_ve", label: "Sắp về", count: stockCounts.sapVe, tone: "text-[#B8860B]" },
          { key: "het_hang", label: "Hết hàng", count: stockCounts.hetHang, tone: "text-sale" },
          { key: "hidden", label: "Đang ẩn", count: stockCounts.hidden, tone: "text-muted" },
        ].map((item) => {
          const active = stock === item.key;
          return (
            <button
              key={item.key}
              type="button"
              onClick={() => {
                setStock(item.key);
                setPage(1);
              }}
              className={`flex items-center justify-between rounded-xl border px-3.5 py-2.5 text-left transition ${
                active
                  ? "border-green bg-green-tint/70 shadow-sm ring-1 ring-green/20"
                  : "border-line bg-white hover:border-green/40"
              }`}
            >
              <span className="text-[12.5px] font-semibold text-ink-2">
                {item.label}
              </span>
              <span className={`text-[17px] font-extrabold tabular-nums ${item.tone}`}>
                {item.count}
              </span>
            </button>
          );
        })}
      </div>

      {/* Tìm kiếm + lọc hãng / tình trạng */}
      <div className="flex flex-col gap-2.5 rounded-2xl border border-line/90 bg-white p-3.5 shadow-card">
        <div className="relative">
          <SearchIcon className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
          <input
            value={q}
            onChange={(e) => {
              setQ(e.target.value);
              setPage(1);
            }}
            placeholder="Tìm nhanh theo tên máy, hãng, CPU, RAM..."
            className="h-10 w-full rounded-xl border border-line bg-bg/40 pl-10 pr-3 text-sm outline-none transition focus:border-green focus:bg-white"
          />
        </div>
        <div className="flex items-center gap-2 overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
          {["Tất cả", ...brands].map((b) => (
            <button
              key={b}
              type="button"
              onClick={() => {
                setBrand(b);
                setSeries("Tất cả");
                setPage(1);
              }}
              className={chip(brand === b)}
            >
              {b}
            </button>
          ))}
          <span className="mx-1 h-5 w-px shrink-0 bg-line" />
          {["Tất cả", "Cũ", "Mới"].map((c) => (
            <button
              key={c}
              type="button"
              onClick={() => {
                setCond(c);
                setPage(1);
              }}
              className={chip(cond === c)}
            >
              {c}
            </button>
          ))}
        </div>

        {brandSeries.length > 0 && (
          <div className="flex items-center gap-2 overflow-x-auto border-t border-line pt-3 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
            <span className="shrink-0 text-[11px] font-bold uppercase tracking-wider text-muted">
              Dòng máy
            </span>
            {["Tất cả", ...brandSeries.map((s) => s.slug)].map((slug) => {
              const label =
                slug === "Tất cả"
                  ? "Tất cả"
                  : (brandSeries.find((s) => s.slug === slug)?.name ?? slug);
              return (
                <button
                  key={slug}
                  type="button"
                  onClick={() => {
                    setSeries(slug);
                    setPage(1);
                  }}
                  className={chip(series === slug)}
                >
                  {label}
                </button>
              );
            })}
          </div>
        )}
      </div>

      {/* Bảng sản phẩm — ép cột tên/cấu hình co gọn để hiện đủ 9 cột không tràn ngang */}
      <div className="overflow-x-auto rounded-2xl border border-line/90 bg-white shadow-card">
        <table className="w-full min-w-[920px] table-fixed text-left text-[13px]">
          <thead>
            <tr className="border-b border-line bg-bg/70 text-[11px] uppercase tracking-wider text-muted">
              <th className="w-[62px] px-2.5 py-3 text-center font-bold">STT</th>
              <th className="w-[58px] px-2 py-3 font-bold">Hình</th>
              <th className="px-3 py-3 font-bold">Sản phẩm &amp; Cấu hình</th>
              <th className="w-[136px] px-3 py-3 font-bold">Giá bán</th>
              <th className="w-[122px] px-2.5 py-3 font-bold">Kho hàng</th>
              <th className="w-[68px] px-2 py-3 text-center font-bold">Nổi bật</th>
              <th className="w-[68px] px-2 py-3 text-center font-bold">Hiển thị</th>
              <th className="w-[66px] px-2 py-3 text-center font-bold">Xem</th>
              <th className="w-[138px] px-3 py-3 text-right font-bold">Thao tác</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-line">
            {shown.length === 0 ? (
              <tr>
                <td colSpan={9} className="px-4 py-12 text-center text-muted">
                  Không có sản phẩm phù hợp với bộ lọc hiện tại.
                </td>
              </tr>
            ) : (
              shown.map((p) => {
                const st = p.stockStatus || "con_hang";
                const cpuShort = shortCpu(p.cpu).split(",")[0].trim();
                const specs = [
                  cpuShort,
                  shortSize(p.ram),
                  shortSize(p.storage),
                ]
                  .filter(Boolean)
                  .join(" · ");
                return (
                  <tr
                    key={p.id}
                    className={`transition hover:bg-green-tint/25 ${
                      p.active ? "" : "bg-[#FAFAFA] opacity-60"
                    }`}
                  >
                    <td className="px-2.5 py-2.5 text-center">
                      <input
                        type="number"
                        defaultValue={p.sort}
                        onBlur={(e) => {
                          const v = Number(e.target.value);
                          if (Number.isFinite(v) && v !== p.sort)
                            quick(p.id, { sort: v }, "Đã đổi STT");
                        }}
                        className="h-8 w-12 rounded-lg border border-line bg-white px-1 text-center text-[12.5px] outline-none focus:border-green"
                      />
                    </td>
                    <td className="px-2 py-2">
                      <div className="relative h-11 w-11 overflow-hidden rounded-xl border border-line/70 bg-white">
                        {p.image ? (
                          <Image
                            src={p.image}
                            alt={p.name}
                            fill
                            sizes="44px"
                            loading="eager"
                            className="object-contain p-0.5"
                          />
                        ) : (
                          <ProductImage
                            accent={p.accent ?? "dark"}
                            uid={`adm-${p.slug}`}
                          />
                        )}
                      </div>
                    </td>
                    <td className="px-3 py-2.5">
                      <div className="truncate font-semibold text-ink" title={p.name}>
                        {p.name}
                      </div>
                      {specs && (
                        <p
                          className="mt-0.5 truncate text-[12px] text-muted"
                          title={specs}
                        >
                          {specs}
                        </p>
                      )}
                    </td>

                    {/* Sửa giá trực tiếp ngay tại dòng */}
                    <td className="px-3 py-2.5">
                      {editingPriceId === p.id ? (
                        <input
                          autoFocus
                          value={priceDraft}
                          onChange={(e) => setPriceDraft(e.target.value)}
                          onBlur={() => commitPrice(p)}
                          onKeyDown={(e) => {
                            if (e.key === "Enter") commitPrice(p);
                            if (e.key === "Escape") setEditingPriceId(null);
                          }}
                          className="h-8 w-full rounded-lg border border-green bg-white px-2 text-[12.5px] font-bold text-sale outline-none ring-2 ring-green/15"
                        />
                      ) : (
                        <button
                          type="button"
                          onClick={() => startEditPrice(p)}
                          title="Bấm để sửa giá nhanh"
                          className="group/p inline-flex items-center gap-1 whitespace-nowrap rounded-lg px-1.5 py-1 font-bold text-sale transition hover:bg-sale/5"
                        >
                          <span>{formatPrice(p.price)}</span>
                          <span className="text-[11px] text-muted opacity-0 transition group-hover/p:opacity-100">
                            ✎
                          </span>
                        </button>
                      )}
                    </td>

                    {/* Đổi nhanh trạng thái kho */}
                    <td className="px-2.5 py-2.5">
                      <select
                        value={st}
                        aria-label={`Trạng thái kho của ${p.name}`}
                        onChange={(e) =>
                          quick(
                            p.id,
                            { stockStatus: e.target.value },
                            "Đã đổi trạng thái kho",
                          )
                        }
                        className={`h-8 w-full cursor-pointer rounded-full border px-2 text-[11.5px] font-semibold outline-none transition ${
                          STOCK_STYLE[st] ?? STOCK_STYLE.con_hang
                        }`}
                      >
                        <option value="con_hang" className="bg-white text-ink">
                          Còn hàng
                        </option>
                        <option value="sap_ve" className="bg-white text-ink">
                          Sắp về
                        </option>
                        <option value="het_hang" className="bg-white text-ink">
                          Hết hàng
                        </option>
                      </select>
                    </td>

                    <td className="px-2 py-2.5 text-center">
                      <input
                        type="checkbox"
                        checked={p.isFeatured}
                        onChange={(e) =>
                          quick(
                            p.id,
                            { isFeatured: e.target.checked },
                            e.target.checked ? "Đã ghim nổi bật" : "Đã bỏ nổi bật",
                          )
                        }
                        aria-label="Nổi bật"
                        className="h-[17px] w-[17px] cursor-pointer accent-green"
                      />
                    </td>
                    <td className="px-2 py-2.5 text-center">
                      <input
                        type="checkbox"
                        checked={p.active}
                        onChange={(e) =>
                          quick(
                            p.id,
                            { active: e.target.checked },
                            e.target.checked ? "Đã bật hiển thị" : "Đã ẩn sản phẩm",
                          )
                        }
                        aria-label="Hiển thị"
                        className="h-[17px] w-[17px] cursor-pointer accent-green"
                      />
                    </td>
                    <td className="px-2 py-2.5 text-center tabular-nums text-ink-2">
                      {p.views.toLocaleString("vi-VN")}
                    </td>
                    <td className="px-3 py-2.5">
                      <div className="flex items-center justify-end gap-1">
                        <Link
                          href={`/${p.slug}`}
                          target="_blank"
                          rel="noreferrer"
                          title="Xem trang sản phẩm"
                          className="flex h-8 items-center rounded-lg border border-line bg-white px-2 text-[11.5px] font-medium text-ink-2 transition hover:border-green hover:text-green-d"
                        >
                          Xem
                        </Link>
                        <Link
                          href={`/admin/san-pham/${p.id}?back=${encodeURIComponent(listUrl)}`}
                          onClick={() => saveScroll(listUrl)}
                          aria-label="Sửa"
                          className="flex h-8 w-8 items-center justify-center rounded-lg border border-line bg-white text-ink-2 transition hover:border-green hover:text-green-d"
                        >
                          <EditIcon className="h-3.5 w-3.5" />
                        </Link>
                        <button
                          type="button"
                          aria-label="Xoá"
                          disabled={busy === p.id}
                          onClick={() => remove(p)}
                          className="flex h-8 w-8 items-center justify-center rounded-lg border border-line bg-white text-ink-2 transition hover:border-sale hover:text-sale disabled:opacity-40"
                        >
                          <TrashIcon className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      {totalPages > 1 && (
        <div className="flex items-center justify-center gap-2">
          <button
            type="button"
            onClick={() => setPage((p) => Math.max(1, p - 1))}
            disabled={cur === 1}
            className="rounded-xl border border-line bg-white px-3.5 py-1.5 text-[13px] font-medium disabled:opacity-40"
          >
            ← Trước
          </button>
          <span className="text-[13px] text-muted">
            Trang {cur}/{totalPages} · {filtered.length} sản phẩm
          </span>
          <button
            type="button"
            onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
            disabled={cur === totalPages}
            className="rounded-xl border border-line bg-white px-3.5 py-1.5 text-[13px] font-medium disabled:opacity-40"
          >
            Sau →
          </button>
        </div>
      )}

      {/* Toast thông báo lưu nhanh */}
      {toast && (
        <div className="fixed bottom-5 right-5 z-50 rounded-xl bg-ink px-4 py-2.5 text-[13px] font-semibold text-white shadow-xl">
          {toast}
        </div>
      )}
    </div>
  );
}
