import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { revalidatePath, revalidateTag } from "next/cache";
import { prisma } from "@/lib/prisma";
import { ADMIN_COOKIE, verifyAdminToken } from "@/lib/admin-auth";

// Lưu banner hero + treo bên vào Setting ("heroBanners" / "sideBanners").
// Mỗi banner = { image, href }. Chỉ admin.

async function requireAdmin(): Promise<boolean> {
  const token = cookies().get(ADMIN_COOKIE)?.value;
  return token ? verifyAdminToken(token) : false;
}

/** Chuẩn hoá link admin gõ: thiếu "/" đầu thì tự thêm (vd "blog/abc" -> "/blog/abc"). */
function normalizeHref(href: string): string {
  if (!href || /^https?:\/\//i.test(href) || href.startsWith("/")) return href;
  return `/${href}`;
}

function clean(raw: unknown): { image: string; href: string; alt?: string }[] {
  if (!Array.isArray(raw)) return [];
  return raw
    .map((x) => {
      const o = (x ?? {}) as { image?: unknown; href?: unknown; alt?: unknown };
      const alt = typeof o.alt === "string" ? o.alt.trim() : "";
      return {
        image: typeof o.image === "string" ? o.image.trim() : "",
        href: normalizeHref(typeof o.href === "string" ? o.href.trim() : ""),
        ...(alt ? { alt } : {}),
      };
    })
    .filter((b) => b.image !== ""); // chỉ giữ slot có ảnh
}

async function saveSetting(key: string, value: unknown) {
  const v = JSON.stringify(value);
  await prisma.setting.upsert({
    where: { key },
    update: { value: v },
    create: { key, value: v },
  });
}

export async function POST(req: Request) {
  if (!(await requireAdmin())) {
    return NextResponse.json({ ok: false }, { status: 401 });
  }
  const body = (await req.json().catch(() => null)) as {
    hero?: unknown;
    side?: unknown;
  } | null;

  const hero = clean(body?.hero).map((b) => ({
    image: b.image,
    href: b.href || "/san-pham",
    ...(b.alt ? { alt: b.alt } : {}),
  }));
  const side = clean(body?.side).map((b) => ({
    image: b.image,
    href: b.href || "/san-pham",
    ...(b.alt ? { alt: b.alt } : {}),
  }));

  await saveSetting("heroBanners", hero);
  await saveSetting("sideBanners", side);

  revalidateTag("site-data");
  revalidatePath("/"); // trang chủ hiện banner mới ngay, không chờ hết hạn ISR

  return NextResponse.json({ ok: true, hero: hero.length, side: side.length });
}
