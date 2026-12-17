"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import type { Product } from "@/lib/types";
import { Container } from "./Container";
import { ProductCard } from "./ProductCard";
import { SectionHead } from "./SectionHead";

// Khối "Sản phẩm nổi bật": tab lọc theo hãng. Hiển thị tối đa PAGE_SIZE máy;
// nút "Xem thêm" dẫn sang trang tất cả sản phẩm (không tải thêm tại chỗ).
// Client Component vì cần state cho tab đang chọn.

const PAGE_SIZE = 15;

export function FeaturedProducts({
  products,
  tabs,
}: {
  products: Product[];
  tabs: readonly string[];
}) {
  const [activeTab, setActiveTab] = useState<string>(tabs[0]);

  // Chỉ hiện những tab hãng thực sự có máy trong danh sách nổi bật (luôn giữ tab "Tất cả").
  const visibleTabs = useMemo(() => {
    const present = new Set(products.map((p) => p.brand));
    return tabs.filter((tab, idx) => idx === 0 || present.has(tab as Product["brand"]));
  }, [products, tabs]);

  const currentTab = visibleTabs.includes(activeTab) ? activeTab : visibleTabs[0];

  const filtered = useMemo(
    () =>
      currentTab === visibleTabs[0]
        ? products
        : products.filter((p) => p.brand === currentTab),
    [currentTab, products, visibleTabs],
  );

  const shown = filtered.slice(0, PAGE_SIZE);

  const isAll = currentTab === visibleTabs[0];
  const moreHref = isAll ? "/san-pham" : `/${currentTab.toLowerCase()}`;
  const moreLabel = isAll
    ? "Xem thêm sản phẩm"
    : currentTab === "MacBook"
      ? "Xem thêm MacBook"
      : `Xem thêm laptop ${currentTab}`;

  function selectTab(tab: string) {
    setActiveTab(tab);
  }

  return (
    <section className="py-[18px]">
      <Container>
        <SectionHead
          title="Sản phẩm nổi bật"
          subtitle="Laptop chính hãng, giá tốt được chọn lọc mỗi ngày"
          moreHref="/san-pham"
        />

        <div className="mb-4 flex flex-wrap gap-2 max-[460px]:gap-1.5">
          {visibleTabs.map((tab) => {
            const active = tab === currentTab;
            return (
              <button
                key={tab}
                type="button"
                onClick={() => selectTab(tab)}
                className={`rounded-full px-3.5 py-1.5 text-[13px] transition sm:px-4 sm:py-[7px] sm:text-[13.5px] ${
                  active
                    ? "bg-gradient-to-r from-green-d to-green font-semibold text-white shadow-[0_4px_12px_rgba(11,94,44,.30)]"
                    : "border border-line bg-white font-medium text-ink-2 hover:border-green hover:text-green-d"
                }`}
              >
                {tab}
              </button>
            );
          })}
        </div>

        <div className="grid grid-cols-5 gap-4 max-[1100px]:grid-cols-4 max-[900px]:grid-cols-2 max-[460px]:gap-2.5">
          {shown.map((product) => (
            <ProductCard key={product.id} product={product} showBuy={false} />
          ))}
        </div>

        <div className="mt-5 flex justify-center">
          <Link
            href={moreHref}
            className="rounded-lg border border-green bg-white px-8 py-[11px] text-sm font-semibold text-green-d transition hover:bg-green hover:text-white"
          >
            {moreLabel}
          </Link>
        </div>
      </Container>
    </section>
  );
}
