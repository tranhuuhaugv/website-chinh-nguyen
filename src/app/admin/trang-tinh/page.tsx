import Link from "next/link";
import { EditIcon, PlusIcon } from "@/components/icons";
import { DeletePageButton } from "@/components/admin/DeletePageButton";
import { INFO_PAGES, POLICIES } from "@/lib/policies";
import { getCustomPages, getPolicyPublicSlug } from "@/lib/data";

export const metadata = { title: "Trang nội dung" };
export const dynamic = "force-dynamic";

interface PageRow {
  slug: string;
  title: string;
  path: string;
  custom: boolean;
}

function PageGroup({
  title,
  subtitle,
  rows,
}: {
  title: string;
  subtitle: string;
  rows: PageRow[];
}) {
  return (
    <section className="overflow-hidden rounded-2xl border border-line/90 bg-white shadow-card">
      <div className="border-b border-line bg-bg/50 px-5 py-3.5">
        <h2 className="text-[14.5px] font-bold text-ink">{title}</h2>
        <p className="text-[12.5px] text-muted">{subtitle}</p>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full min-w-[560px] text-left text-[13.5px]">
          <tbody className="divide-y divide-line">
            {rows.map((p) => (
              <tr key={p.slug} className="transition hover:bg-green-tint/25">
                <td className="px-5 py-3.5 font-semibold text-ink">
                  {p.title}
                  {p.custom && (
                    <span className="ml-2 rounded-full bg-green-soft px-2 py-0.5 text-[10.5px] font-semibold text-green-d">
                      Tự tạo
                    </span>
                  )}
                </td>
                <td className="px-4 py-3.5">
                  <code className="rounded-md bg-bg px-2 py-0.5 text-[12.5px] text-ink-2">
                    {p.path}
                  </code>
                </td>
                <td className="px-5 py-3.5">
                  <div className="flex items-center justify-end gap-1.5">
                    <Link
                      href={p.path}
                      target="_blank"
                      rel="noreferrer"
                      className="flex h-8 items-center rounded-lg border border-line bg-white px-2.5 text-[12.5px] font-medium text-ink-2 transition hover:border-green hover:text-green-d"
                    >
                      Xem ↗
                    </Link>
                    <Link
                      href={`/admin/trang-tinh/${p.slug}`}
                      aria-label={`Sửa ${p.title}`}
                      className="flex h-8 items-center gap-1.5 rounded-lg border border-line bg-white px-3 text-[12.5px] font-semibold text-ink-2 transition hover:border-green hover:bg-green-tint/40 hover:text-green-d"
                    >
                      <EditIcon className="h-3.5 w-3.5" />
                      Sửa
                    </Link>
                    {p.custom && (
                      <DeletePageButton slug={p.slug} title={p.title} />
                    )}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}

export default async function AdminStaticPagesPage() {
  const custom = await getCustomPages();

  const infoRows: PageRow[] = Object.entries(INFO_PAGES).map(([slug, p]) => ({
    slug,
    title: p.title,
    path: `/${slug}`,
    custom: false,
  }));

  const policyRows: PageRow[] = await Promise.all(
    Object.entries(POLICIES).map(async ([slug, p]) => ({
      slug,
      title: p.title,
      path: `/chinh-sach/${await getPolicyPublicSlug(slug)}`,
      custom: false,
    })),
  );

  const customRows: PageRow[] = custom.map((p) => ({
    slug: p.slug,
    title: p.title,
    path: `/chinh-sach/${p.slug}`,
    custom: true,
  }));

  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-[20px] font-extrabold tracking-[-0.01em] text-ink">
            Trang nội dung &amp; Chính sách
          </h1>
          <p className="mt-0.5 text-[13px] text-muted">
            Chỉnh sửa trang Giới thiệu, Liên hệ, 6 trang Chính sách hoặc tự tạo
            trang mới. Bấm “Xem ↗” để mở trang thật ngay lập tức.
          </p>
        </div>
        <Link
          href="/admin/trang-tinh/them"
          className="flex h-9 items-center gap-1.5 rounded-xl bg-gradient-to-r from-green-d to-green px-4 text-[13px] font-semibold text-white shadow-[0_4px_12px_rgba(11,94,44,0.22)] transition hover:brightness-105"
        >
          <PlusIcon className="h-4 w-4" />
          Thêm trang mới
        </Link>
      </div>

      <PageGroup
        title="Trang giới thiệu & liên hệ"
        subtitle="Hiển thị trên thanh điều hướng đầu trang và chân trang"
        rows={infoRows}
      />

      <PageGroup
        title="Chính sách cửa hàng"
        subtitle="Bảo hành, Đổi trả, Giao hàng, Trả góp, Điều khoản và Bảo mật"
        rows={policyRows}
      />

      {customRows.length > 0 && (
        <PageGroup
          title="Trang tự tạo"
          subtitle="Các trang thông tin/chính sách bạn tự tạo thêm"
          rows={customRows}
        />
      )}
    </div>
  );
}
