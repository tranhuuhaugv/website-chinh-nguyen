import { AboutPhotosManager } from "@/components/admin/AboutPhotosManager";
import { CustomerPhotosManager } from "@/components/admin/CustomerPhotosManager";
import { PhotoLibraryTabs } from "@/components/admin/PhotoLibraryTabs";
import { getAboutPhotos, getCustomerPhotoUrls } from "@/lib/data";

export const metadata = { title: "Thư viện ảnh" };
export const dynamic = "force-dynamic";

export default async function AdminPhotoLibraryPage({
  searchParams,
}: {
  searchParams: { tab?: string };
}) {
  const [customerPhotos, storePhotos] = await Promise.all([
    getCustomerPhotoUrls(),
    getAboutPhotos(),
  ]);
  const initialTab = searchParams.tab === "store" ? "store" : "customer";

  return (
    <div className="flex flex-col gap-5">
      <div>
        <h1 className="text-[20px] font-extrabold tracking-[-0.01em] text-ink">
          Thư viện hình ảnh
        </h1>
        <p className="mt-0.5 text-[13px] text-muted">
          Quản lý tập trung ảnh khách hàng thực tế (hiển thị ở Trang chủ) và ảnh
          không gian cửa hàng (hiển thị ở Giới thiệu &amp; Schema Local SEO).
        </p>
      </div>

      <PhotoLibraryTabs
        initialTab={initialTab}
        customerCount={customerPhotos.length}
        storeCount={storePhotos.length}
        customerPanel={<CustomerPhotosManager initial={customerPhotos} />}
        storePanel={<AboutPhotosManager initial={storePhotos} />}
      />
    </div>
  );
}
