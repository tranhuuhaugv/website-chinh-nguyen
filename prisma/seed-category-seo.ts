import { PrismaClient } from "@prisma/client";
import {
  CATEGORY_SEO_DEFAULTS,
  formatFaqForDb,
} from "../src/lib/category-seo-content";

// Nạp sẵn bộ bài viết SEO + FAQ chuẩn từ khóa "laptop đà nẵng" cho các danh mục
// trọng điểm trong DB.
// AN TOÀN: mặc định CHỈ điền các ô đang trống (KHÔNG ghi đè bài admin đã viết).
// Muốn ghi đè toàn bộ -> chạy kèm cờ: `npx tsx prisma/seed-category-seo.ts --force`

const prisma = new PrismaClient();
const force = process.argv.includes("--force");

async function main() {
  const slugs = Object.keys(CATEGORY_SEO_DEFAULTS);
  const existing = await prisma.category.findMany({
    where: { slug: { in: slugs } },
    select: {
      id: true,
      slug: true,
      metaTitle: true,
      metaDescription: true,
      seoContent: true,
      faq: true,
    },
  });

  const bySlug = new Map(existing.map((c) => [c.slug, c]));
  let updated = 0;
  let skipped = 0;

  for (const slug of slugs) {
    const row = bySlug.get(slug);
    if (!row) {
      console.log(`- Bỏ qua /${slug} (chưa có trong bảng Category)`);
      skipped++;
      continue;
    }
    const pack = CATEGORY_SEO_DEFAULTS[slug];
    const data: {
      metaTitle?: string;
      metaDescription?: string;
      seoContent?: string;
      faq?: string;
    } = {};

    if (force || !row.metaTitle?.trim()) data.metaTitle = pack.metaTitle;
    if (force || !row.metaDescription?.trim())
      data.metaDescription = pack.metaDescription;
    if (force || !row.seoContent?.trim())
      data.seoContent = pack.seoContent.trim();
    if (force || !row.faq?.trim()) data.faq = formatFaqForDb(pack.faq);

    if (Object.keys(data).length === 0) {
      console.log(`✓ Giữ nguyên /${slug} (admin đã điền đủ SEO)`);
      skipped++;
      continue;
    }

    await prisma.category.update({
      where: { id: row.id },
      data,
    });
    console.log(
      `✓ Cập nhật /${slug}: ${Object.keys(data).join(", ")}`,
    );
    updated++;
  }

  console.log(
    `\nHoàn tất: đã cập nhật ${updated} danh mục, bỏ qua ${skipped} danh mục.`,
  );
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
