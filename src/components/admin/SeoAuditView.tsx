"use client";

import { useState } from "react";
import Link from "next/link";
import type { SeoAuditData } from "@/lib/data";
import { CheckIcon } from "@/components/icons";

type TabKey = "checklist" | "categories" | "products" | "posts";

export function SeoAuditView({ data }: { data: SeoAuditData }) {
  const [tab, setTab] = useState<TabKey>("checklist");
  const [onlyIssues, setOnlyIssues] = useState(true);
  const [search, setSearch] = useState("");

  const q = search.trim().toLowerCase();

  const filteredProducts = data.products.filter((p) => {
    if (onlyIssues && p.imageCount >= 3 && p.hasOwnDesc) return false;
    if (q && !p.name.toLowerCase().includes(q) && !p.brand.toLowerCase().includes(q)) {
      return false;
    }
    return true;
  });

  const filteredCategories = data.categories.filter((c) => {
    if (onlyIssues && c.hasSeoContent && c.hasFaq) return false;
    if (q && !c.name.toLowerCase().includes(q) && !c.slug.toLowerCase().includes(q)) {
      return false;
    }
    return true;
  });

  const filteredPosts = data.posts.filter((p) => {
    if (onlyIssues && p.issues.length === 0) return false;
    if (q && !p.title.toLowerCase().includes(q)) return false;
    return true;
  });

  const scoreColor =
    data.score >= 80
      ? "text-green-d bg-green-soft"
      : data.score >= 55
        ? "text-[#B8860B] bg-amber/15"
        : "text-sale bg-sale/10";

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-[20px] font-bold text-ink">
            Kiểm tra sức khỏe SEO — Từ khóa “laptop đà nẵng”
          </h1>
          <p className="mt-1 text-[13px] text-muted">
            Tự động rà soát sản phẩm thiếu ảnh/mô tả, danh mục trống bài SEO/FAQ,
            blog thiếu ảnh bìa và cấu hình Local SEO / Tracking.
          </p>
        </div>
        <div
          className={`flex items-center gap-3 rounded-2xl px-5 py-3 ${scoreColor}`}
        >
          <span className="text-[12px] font-bold uppercase tracking-wide">
            Điểm SEO nội dung
          </span>
          <span className="text-[28px] font-extrabold leading-none">
            {data.score}/100
          </span>
        </div>
      </div>

      {/* 4 thẻ thống kê nhanh */}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <div className="rounded-2xl border border-line bg-white p-4">
          <p className="text-[12px] font-semibold uppercase tracking-wide text-muted">
            SP chưa có ảnh thật
          </p>
          <p className="mt-1 text-[24px] font-extrabold text-sale">
            {data.totals.productsNoImage}
            <span className="ml-1 text-[13px] font-medium text-muted">
              / {data.totals.products}
            </span>
          </p>
        </div>
        <div className="rounded-2xl border border-line bg-white p-4">
          <p className="text-[12px] font-semibold uppercase tracking-wide text-muted">
            SP chưa có mô tả riêng
          </p>
          <p className="mt-1 text-[24px] font-extrabold text-[#B8860B]">
            {data.totals.productsNoDesc}
            <span className="ml-1 text-[13px] font-medium text-muted">
              / {data.totals.products}
            </span>
          </p>
        </div>
        <div className="rounded-2xl border border-line bg-white p-4">
          <p className="text-[12px] font-semibold uppercase tracking-wide text-muted">
            Danh mục thiếu SEO/FAQ
          </p>
          <p className="mt-1 text-[24px] font-extrabold text-ink">
            {data.totals.categoriesMissingSeo}
            <span className="ml-1 text-[13px] font-medium text-muted">
              / {data.totals.categories}
            </span>
          </p>
        </div>
        <div className="rounded-2xl border border-line bg-white p-4">
          <p className="text-[12px] font-semibold uppercase tracking-wide text-muted">
            Blog cần bổ sung
          </p>
          <p className="mt-1 text-[24px] font-extrabold text-green-d">
            {data.totals.postsWithIssues}
            <span className="ml-1 text-[13px] font-medium text-muted">
              / {data.totals.posts}
            </span>
          </p>
        </div>
      </div>

      {/* Thanh chuyển tab */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line pb-3">
        <div className="flex flex-wrap gap-2">
          {[
            {
              key: "checklist" as const,
              label: `Local & Tracking (${data.checklist.filter((c) => !c.ok).length})`,
            },
            {
              key: "categories" as const,
              label: `Danh mục (${data.totals.categoriesMissingSeo})`,
            },
            {
              key: "products" as const,
              label: `Sản phẩm (${data.totals.productsWithIssues})`,
            },
            {
              key: "posts" as const,
              label: `Blog (${data.totals.postsWithIssues})`,
            },
          ].map((t) => (
            <button
              key={t.key}
              type="button"
              onClick={() => setTab(t.key)}
              className={`rounded-full px-4 py-2 text-[13px] font-semibold transition ${
                tab === t.key
                  ? "bg-gradient-to-r from-green-d to-green text-white shadow-sm"
                  : "border border-line bg-white text-ink-2 hover:border-green hover:text-green-d"
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        {tab !== "checklist" && (
          <div className="flex flex-wrap items-center gap-3">
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Lọc nhanh theo tên..."
              className="h-9 rounded-lg border border-line bg-white px-3 text-[13px] text-ink outline-none focus:border-green"
            />
            <label className="flex cursor-pointer items-center gap-2 text-[13px] text-ink-2">
              <input
                type="checkbox"
                checked={onlyIssues}
                onChange={(e) => setOnlyIssues(e.target.checked)}
                className="accent-green"
              />
              Chỉ hiện mục cần tối ưu
            </label>
          </div>
        )}
      </div>

      {/* Tab 1: Checklist Local SEO & Tracking */}
      {tab === "checklist" && (
        <div className="divide-y divide-line rounded-2xl border border-line bg-white">
          {data.checklist.map((item) => (
            <div
              key={item.label}
              className="flex flex-wrap items-center justify-between gap-4 p-5"
            >
              <div className="flex items-start gap-3">
                <span
                  className={`mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-[12px] font-bold ${
                    item.ok
                      ? "bg-green-soft text-green-d"
                      : "bg-amber/20 text-[#B8860B]"
                  }`}
                >
                  {item.ok ? <CheckIcon className="h-3.5 w-3.5" /> : "!"}
                </span>
                <div>
                  <b className="text-[14.5px] text-ink">{item.label}</b>
                  <p className="mt-0.5 text-[13px] text-muted">{item.detail}</p>
                </div>
              </div>
              <Link
                href={item.href}
                className="rounded-xl border border-line px-3.5 py-2 text-[13px] font-semibold text-green-d transition hover:border-green hover:bg-green-tint/50"
              >
                {item.ok ? "Xem lại" : "Cấu hình ngay →"}
              </Link>
            </div>
          ))}
        </div>
      )}

      {/* Tab 2: Danh mục */}
      {tab === "categories" && (
        <div className="overflow-x-auto rounded-2xl border border-line bg-white">
          <div className="border-b border-line bg-green-tint/40 px-4 py-3 text-[12.5px] text-green-d">
            Mẹo: Chạy lệnh <code className="font-mono font-semibold">npm run db:seed-category-seo</code> trên máy chủ để tự động nạp sẵn bài viết SEO + FAQ chuẩn Đà Nẵng cho các danh mục đang trống (không ghi đè bài bạn đã tự soạn).
          </div>
          <table className="w-full text-left text-[13.5px]">
            <thead className="border-b border-line bg-bg/60 text-[12px] uppercase tracking-wide text-muted">
              <tr>
                <th className="px-4 py-3">Danh mục</th>
                <th className="px-4 py-3">Tình trạng SEO</th>
                <th className="px-4 py-3 text-right">Thao tác</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {filteredCategories.length === 0 ? (
                <tr>
                  <td colSpan={3} className="px-4 py-8 text-center text-muted">
                    Tất cả danh mục đều ổn!
                  </td>
                </tr>
              ) : (
                filteredCategories.map((c) => (
                  <tr key={c.slug} className="hover:bg-bg/40">
                    <td className="px-4 py-3">
                      <b className="text-ink">{c.name}</b>
                      <span className="ml-2 text-[12px] text-muted">/{c.slug}</span>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex flex-wrap gap-1.5">
                        {c.issues.length === 0 ? (
                          <span className="rounded-full bg-green-soft px-2.5 py-0.5 text-[12px] font-semibold text-green-d">
                            Đầy đủ SEO
                          </span>
                        ) : (
                          c.issues.map((iss) => (
                            <span
                              key={iss}
                              className="rounded-full bg-amber/15 px-2.5 py-0.5 text-[12px] font-medium text-[#9A6E00]"
                            >
                              {iss}
                            </span>
                          ))
                        )}
                      </div>
                    </td>
                    <td className="px-4 py-3 text-right">
                      <Link
                        href={`/admin/danh-muc/${c.slug}`}
                        className="font-semibold text-green-d hover:underline"
                      >
                        Sửa SEO →
                      </Link>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      )}

      {/* Tab 3: Sản phẩm */}
      {tab === "products" && (
        <div className="overflow-x-auto rounded-2xl border border-line bg-white">
          <table className="w-full text-left text-[13.5px]">
            <thead className="border-b border-line bg-bg/60 text-[12px] uppercase tracking-wide text-muted">
              <tr>
                <th className="px-4 py-3">Sản phẩm</th>
                <th className="px-4 py-3">Ảnh</th>
                <th className="px-4 py-3">Cần bổ sung</th>
                <th className="px-4 py-3 text-right">Thao tác</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {filteredProducts.length === 0 ? (
                <tr>
                  <td colSpan={4} className="px-4 py-8 text-center text-muted">
                    Không có sản phẩm nào cần xử lý theo bộ lọc hiện tại.
                  </td>
                </tr>
              ) : (
                filteredProducts.slice(0, 100).map((p) => (
                  <tr key={p.id} className="hover:bg-bg/40">
                    <td className="px-4 py-3">
                      <b className="text-ink">{p.name}</b>
                      <span className="ml-2 text-[12px] text-muted">{p.brand}</span>
                    </td>
                    <td className="px-4 py-3 font-semibold text-ink-2">
                      {p.imageCount} ảnh
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex flex-wrap gap-1.5">
                        {p.issues.length === 0 ? (
                          <span className="rounded-full bg-green-soft px-2.5 py-0.5 text-[12px] font-semibold text-green-d">
                            Tốt
                          </span>
                        ) : (
                          p.issues.map((iss) => (
                            <span
                              key={iss}
                              className={`rounded-full px-2.5 py-0.5 text-[12px] font-medium ${
                                iss.includes("Chưa có ảnh")
                                  ? "bg-sale/10 text-sale"
                                  : "bg-amber/15 text-[#9A6E00]"
                              }`}
                            >
                              {iss}
                            </span>
                          ))
                        )}
                      </div>
                    </td>
                    <td className="px-4 py-3 text-right">
                      <Link
                        href={`/admin/san-pham/${p.id}`}
                        className="font-semibold text-green-d hover:underline"
                      >
                        Sửa ngay →
                      </Link>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
          {filteredProducts.length > 100 && (
            <p className="border-t border-line px-4 py-3 text-[12.5px] text-muted">
              Đang hiển thị 100/{filteredProducts.length} sản phẩm — dùng ô tìm kiếm ở trên để lọc theo tên/hãng.
            </p>
          )}
        </div>
      )}

      {/* Tab 4: Blog */}
      {tab === "posts" && (
        <div className="overflow-x-auto rounded-2xl border border-line bg-white">
          <table className="w-full text-left text-[13.5px]">
            <thead className="border-b border-line bg-bg/60 text-[12px] uppercase tracking-wide text-muted">
              <tr>
                <th className="px-4 py-3">Bài viết</th>
                <th className="px-4 py-3">Cần bổ sung</th>
                <th className="px-4 py-3 text-right">Thao tác</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {filteredPosts.length === 0 ? (
                <tr>
                  <td colSpan={3} className="px-4 py-8 text-center text-muted">
                    Tất cả bài viết blog đều đầy đủ ảnh bìa &amp; tóm tắt!
                  </td>
                </tr>
              ) : (
                filteredPosts.map((b) => (
                  <tr key={b.slug} className="hover:bg-bg/40">
                    <td className="px-4 py-3 font-medium text-ink">{b.title}</td>
                    <td className="px-4 py-3">
                      <div className="flex flex-wrap gap-1.5">
                        {b.issues.length === 0 ? (
                          <span className="rounded-full bg-green-soft px-2.5 py-0.5 text-[12px] font-semibold text-green-d">
                            Tốt
                          </span>
                        ) : (
                          b.issues.map((iss) => (
                            <span
                              key={iss}
                              className="rounded-full bg-amber/15 px-2.5 py-0.5 text-[12px] font-medium text-[#9A6E00]"
                            >
                              {iss}
                            </span>
                          ))
                        )}
                      </div>
                    </td>
                    <td className="px-4 py-3 text-right">
                      <Link
                        href={`/admin/blog/${b.slug}`}
                        className="font-semibold text-green-d hover:underline"
                      >
                        Sửa ngay →
                      </Link>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
