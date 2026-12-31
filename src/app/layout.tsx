import type { Metadata } from "next";
import localFont from "next/font/local";
import "./globals.css";
import "./christmas-theme.css";
import "./tet-theme.css";
import { SeasonalTheme } from "@/components/SeasonalTheme";
import { CartProvider } from "@/components/cart/CartContext";
import { SiteSettingsProvider } from "@/components/SiteSettingsContext";
import { VisitorTracker } from "@/components/VisitorTracker";
import { MobileBottomNav } from "@/components/MobileBottomNav";
import { AnalyticsScripts } from "@/components/AnalyticsScripts";

import { SITE_URL } from "@/lib/seo";

// Font Inter TỰ HOST (không tải từ Google lúc build) -> deploy không phụ thuộc
// mạng Google Fonts. Dùng font variable (1 file, đủ weight + subset vietnamese).
const inter = localFont({
  src: "./fonts/InterVariable.woff2",
  variable: "--font-inter",
  display: "swap",
  weight: "100 900",
});

const SITE_NAME = "Laptop Chính Nguyễn";
const DEFAULT_TITLE =
  "Laptop Đà Nẵng Chính Hãng, Laptop Cũ Giá Tốt | Laptop Chính Nguyễn";
const DEFAULT_DESCRIPTION =
  "Cửa hàng laptop Đà Nẵng uy tín — Laptop Chính Nguyễn chuyên laptop cũ Like New & mới chính hãng. Bảo hành CHIP-RAM-SSD 12 tháng, phần cứng lỗi 1 đổi 1 trong 03 tháng, 15–20 ngày đầu không ưng ý đổi mẫu mới không mất phí, vệ sinh & phần mềm trọn đời.";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: DEFAULT_TITLE,
    template: `%s | ${SITE_NAME}`,
  },
  description: DEFAULT_DESCRIPTION,
  keywords: [
    "laptop Đà Nẵng",
    "mua laptop Đà Nẵng",
    "laptop cũ Đà Nẵng",
    "laptop chính hãng Đà Nẵng",
    "cửa hàng laptop Đà Nẵng",
    "laptop gaming Đà Nẵng",
    "laptop văn phòng Đà Nẵng",
    "MacBook Đà Nẵng",
    "Laptop Chính Nguyễn",
  ],
  openGraph: {
    type: "website",
    locale: "vi_VN",
    url: SITE_URL,
    siteName: SITE_NAME,
    title: DEFAULT_TITLE,
    description: DEFAULT_DESCRIPTION,
  },
  twitter: {
    card: "summary_large_image",
    title: DEFAULT_TITLE,
    description: DEFAULT_DESCRIPTION,
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="vi" className={inter.variable}>
      <body className="font-sans antialiased pb-[54px] lg:pb-0">
        <SeasonalTheme />
        <SiteSettingsProvider>
          <CartProvider>
            {children}
            <MobileBottomNav />
          </CartProvider>
        </SiteSettingsProvider>
        <VisitorTracker />
        <AnalyticsScripts />
      </body>
    </html>
  );
}
