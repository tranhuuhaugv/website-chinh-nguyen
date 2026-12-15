import { getSeoAuditData } from "@/lib/data";
import { SeoAuditView } from "@/components/admin/SeoAuditView";

export const metadata = { title: "Kiểm tra SEO" };
export const dynamic = "force-dynamic";

export default async function AdminSeoPage() {
  const data = await getSeoAuditData();
  return <SeoAuditView data={data} />;
}
