import { SettingToggle } from "@/components/admin/SettingToggle";
import { SettingInput } from "@/components/admin/SettingInput";
import { SettingImage } from "@/components/admin/SettingImage";
import { FlashSaleSchedule } from "@/components/admin/FlashSaleSchedule";
import { NeedsManager } from "@/components/admin/NeedsManager";
import { SettingsTabs } from "@/components/admin/SettingsTabs";
import { SeasonalThemeSelector } from "@/components/admin/SeasonalThemeSelector";
import { resolveSeasonalTheme } from "@/components/SeasonalTheme";
import { getNeeds, getSetting } from "@/lib/data";
import { SITE } from "@/lib/site";

export const metadata = { title: "Cài đặt" };
export const dynamic = "force-dynamic";

const DISPLAY_OPTIONS: { key: string; title: string; desc: string }[] = [
  {
    key: "comingSoon",
    title: 'Website đang hoàn thiện ("Coming soon")',
    desc: 'Bật để trang chủ hiện trang "Website đang hoàn thiện" thay cho nội dung. Nhớ TẮT khi đưa vào vận hành lại.',
  },
  {
    key: "flashSaleEnabled",
    title: "Khối Flash Sale",
    desc: "Bật/tắt hiển thị khối Flash Sale trên trang chủ.",
  },
];

const CERT_OPTIONS: { key: string; title: string; desc: string }[] = [
  {
    key: "bctEnabled",
    title: "Badge Bộ Công Thương (footer)",
    desc: "Bật khi đã được duyệt + đã dán link online.gov.vn ở ô bên dưới.",
  },
  {
    key: "dmcaEnabled",
    title: "Badge DMCA Protected (footer)",
    desc: "Bật khi đã có link bảo hộ DMCA ở ô bên dưới.",
  },
  {
    key: "copyrightEnabled",
    title: "Dòng bản quyền (cuối footer)",
    desc: "Bật để hiện dòng “© ... Laptop Chính Nguyễn” + Điều khoản · Bảo mật ở cuối trang.",
  },
];

const CERTS: { key: string; title: string; desc: string; placeholder: string }[] =
  [
    {
      key: "bctUrl",
      title: "Link Bộ Công Thương",
      desc: "Dán link trang xác nhận của web bạn trên online.gov.vn (lấy khi được duyệt).",
      placeholder: "https://online.gov.vn/...",
    },
    {
      key: "dmcaUrl",
      title: "Link DMCA",
      desc: "Dán link trang bảo hộ DMCA (VD https://www.dmca.com/Protection/Status.aspx?ID=...).",
      placeholder: "https://www.dmca.com/...",
    },
  ];

const CONTACTS: {
  key: string;
  title: string;
  desc: string;
  placeholder: string;
}[] = [
  {
    key: "floatPhone",
    title: "Nút gọi điện",
    desc: "Số điện thoại nút gọi (chỉ nhập số, VD 0926122144).",
    placeholder: SITE.hotlineTel,
  },
  {
    key: "floatMessenger",
    title: "Nút Messenger",
    desc: "Link Messenger đầy đủ (VD https://m.me/tenpage).",
    placeholder: SITE.messenger,
  },
  {
    key: "floatZalo",
    title: "Nút Zalo",
    desc: "Link Zalo đầy đủ (VD https://zalo.me/978295400221667062).",
    placeholder: SITE.zalo,
  },
];

const TRACKING: {
  key: string;
  title: string;
  desc: string;
  placeholder: string;
}[] = [
  {
    key: "ga4Id",
    title: "Google Analytics 4 (Measurement ID)",
    desc: "Theo dõi lưu lượng truy cập, nguồn khách từ Google và chuyển đổi (dạng G-XXXXXXXXXX). Để trống nếu chưa dùng.",
    placeholder: "G-XXXXXXXXXX",
  },
  {
    key: "gtmId",
    title: "Google Tag Manager (Container ID)",
    desc: "Quản lý tập trung các thẻ đo lường/quảng cáo (dạng GTM-XXXXXXX). Nếu đã gắn GA4 bên trên thì để trống ô này để tránh đếm trùng.",
    placeholder: "GTM-XXXXXXX",
  },
  {
    key: "fbPixelId",
    title: "Facebook Pixel ID",
    desc: "Đo lường chuyển đổi quảng cáo Facebook/Meta (chỉ nhập dãy số ID tập dữ liệu).",
    placeholder: "123456789012345",
  },
];

export default async function AdminSettingsPage() {
  const [
    displayValues,
    certToggleValues,
    contactValues,
    certValues,
    trackingValues,
    bctImg,
    needs,
    flashStart,
    flashEnd,
    seasonalTheme,
  ] = await Promise.all([
    Promise.all(DISPLAY_OPTIONS.map((o) => getSetting(o.key))),
    Promise.all(CERT_OPTIONS.map((o) => getSetting(o.key))),
    Promise.all(CONTACTS.map((c) => getSetting(c.key))),
    Promise.all(CERTS.map((c) => getSetting(c.key))),
    Promise.all(TRACKING.map((t) => getSetting(t.key))),
    getSetting("bctImage"),
    getNeeds(),
    getSetting("flashSaleStart"),
    getSetting("flashSaleEnd"),
    resolveSeasonalTheme(),
  ]);

  const hasTracking = trackingValues.some((v) => Boolean(v?.trim()));

  return (
    <div className="flex flex-col gap-5">
      <div>
        <h1 className="text-[20px] font-extrabold tracking-[-0.01em] text-ink">
          Cài đặt hệ thống
        </h1>
        <p className="mt-0.5 text-[13px] text-muted">
          Mọi thay đổi lưu vào database và áp dụng ngay lập tức cho toàn bộ khách
          truy cập.
        </p>
      </div>

      <SettingsTabs
        hasTracking={hasTracking}
        panels={{
          display: (
            <div className="flex flex-col gap-5">
              <section className="divide-y divide-line rounded-2xl border border-line/90 bg-white shadow-card">
                {DISPLAY_OPTIONS.map((opt, i) => (
                  <div
                    key={opt.key}
                    className="flex items-center justify-between gap-4 p-5"
                  >
                    <div>
                      <b className="text-[14.5px] text-ink">{opt.title}</b>
                      <p className="mt-0.5 text-[13px] text-muted">{opt.desc}</p>
                    </div>
                    <SettingToggle
                      settingKey={opt.key}
                      initial={displayValues[i] === "true"}
                    />
                  </div>
                ))}
              </section>

              <section className="rounded-2xl border border-line/90 bg-white p-5 shadow-card">
                <h2 className="text-[15px] font-bold text-ink">
                  Giao diện mùa lễ hội
                </h2>
                <p className="mb-4 mt-0.5 text-[13px] text-muted">
                  Chọn giao diện lễ hội hiển thị trên toàn website (tự động bỏ
                  qua khu vực quản trị).
                </p>
                <SeasonalThemeSelector initial={seasonalTheme} />
              </section>

              <section className="rounded-2xl border border-line/90 bg-white p-5 shadow-card">
                <h2 className="text-[15px] font-bold text-ink">
                  Lịch Flash Sale (ngày &amp; giờ)
                </h2>
                <p className="mb-4 mt-0.5 text-[13px] text-muted">
                  Đặt khung giờ chạy Flash Sale. Khối chỉ hiện trong khoảng này
                  (khi công tắc “Khối Flash Sale” đang bật) và đồng hồ đếm ngược
                  tới giờ kết thúc.
                </p>
                <FlashSaleSchedule
                  start={flashStart ?? ""}
                  end={flashEnd ?? ""}
                />
              </section>
            </div>
          ),

          contact: (
            <div className="flex flex-col gap-5">
              <section className="flex flex-col gap-5 rounded-2xl border border-line/90 bg-white p-5 shadow-card">
                <div>
                  <h2 className="text-[15px] font-bold text-ink">
                    Nút liên hệ nổi (góc phải dưới)
                  </h2>
                  <p className="mt-0.5 text-[13px] text-muted">
                    Đổi số điện thoại / link cho 3 nút Gọi · Messenger · Zalo. Để
                    trống sẽ dùng giá trị mặc định.
                  </p>
                </div>
                {CONTACTS.map((c, i) => (
                  <div key={c.key}>
                    <b className="text-[14px] text-ink">{c.title}</b>
                    <p className="mb-2 mt-0.5 text-[12.5px] text-muted">
                      {c.desc}
                    </p>
                    <SettingInput
                      settingKey={c.key}
                      initial={contactValues[i] ?? ""}
                      placeholder={c.placeholder}
                    />
                  </div>
                ))}
              </section>

              <section className="divide-y divide-line rounded-2xl border border-line/90 bg-white shadow-card">
                {CERT_OPTIONS.map((opt, i) => (
                  <div
                    key={opt.key}
                    className="flex items-center justify-between gap-4 p-5"
                  >
                    <div>
                      <b className="text-[14.5px] text-ink">{opt.title}</b>
                      <p className="mt-0.5 text-[13px] text-muted">{opt.desc}</p>
                    </div>
                    <SettingToggle
                      settingKey={opt.key}
                      initial={certToggleValues[i] === "true"}
                    />
                  </div>
                ))}
              </section>

              <section className="flex flex-col gap-5 rounded-2xl border border-line/90 bg-white p-5 shadow-card">
                <div>
                  <h2 className="text-[15px] font-bold text-ink">
                    Logo &amp; Link chứng nhận (Bộ Công Thương / DMCA)
                  </h2>
                  <p className="mt-0.5 text-[13px] text-muted">
                    Dán link + tải ảnh logo BCT gửi về, sau đó bật công tắc tương
                    ứng phía trên.
                  </p>
                </div>
                <div>
                  <b className="text-[14px] text-ink">
                    Ảnh logo Bộ Công Thương (họ gửi về khi duyệt)
                  </b>
                  <p className="mb-2 mt-0.5 text-[12.5px] text-muted">
                    Tải ảnh logo BCT gửi về để hiện ở footer (thay badge mặc định).
                  </p>
                  <SettingImage settingKey="bctImage" initial={bctImg ?? ""} />
                </div>
                {CERTS.map((c, i) => (
                  <div key={c.key}>
                    <b className="text-[14px] text-ink">{c.title}</b>
                    <p className="mb-2 mt-0.5 text-[12.5px] text-muted">
                      {c.desc}
                    </p>
                    <SettingInput
                      settingKey={c.key}
                      initial={certValues[i] ?? ""}
                      placeholder={c.placeholder}
                    />
                  </div>
                ))}
              </section>
            </div>
          ),

          tracking: (
            <section className="flex flex-col gap-5 rounded-2xl border border-line/90 bg-white p-5 shadow-card">
              <div>
                <h2 className="text-[15px] font-bold text-ink">
                  Đo lường &amp; Marketing (GA4 / GTM / Facebook Pixel)
                </h2>
                <p className="mt-0.5 text-[13px] text-muted">
                  Dán mã đo lường vào đây, script sẽ tự nạp sau khi trang hiển thị
                  xong (không ảnh hưởng tốc độ tải trang).
                </p>
              </div>
              {TRACKING.map((t, i) => (
                <div key={t.key}>
                  <b className="text-[14px] text-ink">{t.title}</b>
                  <p className="mb-2 mt-0.5 text-[12.5px] text-muted">
                    {t.desc}
                  </p>
                  <SettingInput
                    settingKey={t.key}
                    initial={trackingValues[i] ?? ""}
                    placeholder={t.placeholder}
                  />
                </div>
              ))}
            </section>
          ),

          needs: (
            <section className="rounded-2xl border border-line/90 bg-white p-5 shadow-card">
              <h2 className="text-[15px] font-bold text-ink">Nhu cầu sử dụng</h2>
              <p className="mb-4 mt-0.5 text-[13px] text-muted">
                Danh sách nhu cầu để tick khi thêm sản phẩm và làm bộ lọc ngoài
                web (Gaming, Văn phòng…). Đổi tên / thêm / xoá rồi bấm “Lưu danh
                sách”.
              </p>
              <NeedsManager initial={needs} />
            </section>
          ),
        }}
      />
    </div>
  );
}
