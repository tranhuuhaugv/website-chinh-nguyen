# Fanpage Messenger AI Bot (0đ với Gemini / Chuyển ChatGPT 1 dòng)

Chatbot tự động trả lời inbox Facebook Fanpage, tự động đọc kho hàng từ **Google Sheet** theo thời gian thực và tự nhường khi nhân viên vào trả lời khách.

## Tính năng chính
- **Chạy 0đ** bằng **Google Gemini API (Free Tier)** qua Google AI Studio. Sau này muốn đổi sang **ChatGPT API (OpenAI)** chỉ cần đổi đúng `AI_PROVIDER=openai` trong `.env`.
- **Đồng bộ kho Google Sheet tự động**: Hỗ trợ cả Sheet chia sẻ link chỉ xem (nhanh nhất) lẫn Sheet riêng tư (Service Account). Tự làm mới cache mỗi 3 phút.
- **Tự động nhường nhân viên (Human Handover)**: Khi admin/nhân viên vào Fanpage trả lời khách, bot tự động tạm im 60 phút cho khách đó để không nhắn đè.
- **Nhớ ngữ cảnh hội thoại**: Lưu lịch sử chat trong `data/bot-state.json`, không bị mất khi restart PM2.
- **Test trực tiếp trên terminal** (`npm run chat`) trước khi gắn vào Fanpage thật.

---

## Bước 1: Lấy Gemini API Key miễn phí (0đ)
1. Vào [Google AI Studio - API Keys](https://aistudio.google.com/apikey) và đăng nhập bằng Gmail.
2. Bấm **Create API key** → copy mã key.
3. Tạo file `.env` từ file mẫu:
   ```bash
   cp .env.example .env
   ```
4. Dán key vào dòng `GEMINI_API_KEY=...` trong file `.env`.

---

## Bước 2: Gắn Google Sheet kho hàng
1. Mở file Google Sheet kho hàng của bạn, nhìn lên thanh địa chỉ trình duyệt:
   ```
   https://docs.google.com/spreadsheets/d/1AbCdEfGhIjKlMnOpQrStUvWxYz/edit#gid=0
   ```
   Phần ở giữa `/d/` và `/edit` chính là `GOOGLE_SHEET_ID`.
2. Điền vào `.env`:
   - `GOOGLE_SHEET_ID=...`
   - `GOOGLE_SHEET_NAME=TenTabKhoHang` (tên tab ở góc dưới bên trái của Google Sheet, ví dụ `Sheet1` hoặc `KhoHang`).
3. **Chọn 1 trong 2 chế độ quyền truy cập**:
   - **Cách A (Nhanh nhất - 30 giây)**: Bấm nút **Chia sẻ (Share)** trên Google Sheet → chọn **"Bất kỳ ai có đường liên kết đều có thể xem (Viewer)"**. Không cần cấu hình gì thêm.
   - **Cách B (Sheet riêng tư tuyệt đối)**: Tạo Service Account trên Google Cloud Console (bật Google Sheets API) → tải file JSON lưu vào `messenger-bot/google-service-account.json` → điền `GOOGLE_SERVICE_ACCOUNT_PATH=./google-service-account.json` trong `.env` → Share Google Sheet (quyền Người xem) cho email `client_email` nằm trong file JSON đó.

> **Mẹo trình bày Google Sheet để bot hiểu chuẩn nhất**: Dòng 1 là tiêu đề cột rõ ràng (ví dụ: `Mã SP`, `Tên sản phẩm`, `Cấu hình`, `Giá bán`, `Tồn kho`, `Ghi chú`). Từ dòng 2 trở đi là danh sách sản phẩm.

---

## Bước 3: Test chat ngay trên máy (chưa cần Facebook)
```bash
npm install
npm run chat
```
Bạn có thể gõ thử như khách thật: *"Shop có Dell i5 nào không?"*, *"Tầm 10 triệu có máy nào?"*, *"Cho mình gặp nhân viên"*...
- Gõ `/sync` để ép bot tải lại Google Sheet ngay lập tức.
- Gõ `/reset` để xóa lịch sử hội thoại test.

---

## Bước 4: Cấu hình Facebook Fanpage (Meta for Developers)
1. Vào [developers.facebook.com](https://developers.facebook.com/) → **My Apps** → **Create App** → chọn **Other** → loại **Business**.
2. Trong mục **Add products to your app**, bấm **Set up** ở mục **Messenger**.
3. Vào **Messenger → API Setup (hoặc Settings)**:
   - Mục **Generate access tokens**: bấm **Add or remove Pages** → chọn Fanpage của bạn → bấm **Generate token** → copy dán vào `META_PAGE_ACCESS_TOKEN` trong `.env`.
   - Vào **App Settings → Basic** → copy **App Secret** dán vào `META_APP_SECRET` trong `.env`.
4. Mục **Configure webhooks** (làm sau khi đã chạy server HTTPS ở Bước 5):
   - **Callback URL**: `https://bot.tenmiencuaban.com/webhook` (hoặc `https://tenmiencuaban.com/messenger-bot/webhook`)
   - **Verify Token**: điền y hệt giá trị `META_VERIFY_TOKEN` trong `.env`.
   - Bấm **Verify and save**.
5. Ở ngay dòng Fanpage đã kết nối, bấm **Add Subscriptions** và tick chọn 3 quyền:
   - `messages`
   - `messaging_postbacks`
   - `message_echoes` *(quan trọng để bot tự tắt khi nhân viên vào rep tay)*

> Lưu ý: Khi App đang ở chế độ **Development**, chỉ tài khoản Admin/Tester của App nhắn vào Fanpage mới nhận được phản hồi từ bot. Khi test xong và muốn mọi khách hàng đều dùng được, chuyển App sang **Live** (và hoàn tất App Review quyền `pages_messaging` nếu Meta yêu cầu).

---

## Bước 5: Deploy lên VPS (PM2 + Nginx)
1. Copy thư mục `messenger-bot/` lên VPS (ví dụ `/var/www/messenger-bot`).
2. Trên VPS, chạy:
   ```bash
   cd /var/www/messenger-bot
   npm install
   npm run build
   pm2 start ecosystem.config.cjs
   pm2 save
   ```
3. Thêm cấu hình Nginx (ví dụ trỏ subdomain `bot.tenmiencuaban.com` vào cổng `4000`):
   ```nginx
   server {
       listen 80;
       server_name bot.tenmiencuaban.com;

       location / {
           proxy_pass http://127.0.0.1:4000;
           proxy_http_version 1.1;
           proxy_set_header Host $host;
           proxy_set_header X-Real-IP $remote_addr;
           proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
           proxy_set_header X-Forwarded-Proto $scheme;
       }
   }
   ```
   Sau đó cài SSL miễn phí bằng Certbot:
   ```bash
   sudo certbot --nginx -d bot.tenmiencuaban.com
   ```
4. Kiểm tra bot sống chưa: mở `https://bot.tenmiencuaban.com/health`.

---

## Bước 6: Chuyển sang ChatGPT API (OpenAI) bất cứ lúc nào
Khi đã nạp credit trên `platform.openai.com`, mở `.env` và sửa đúng 2 dòng:
```env
AI_PROVIDER=openai
OPENAI_API_KEY=sk-...
```
Sau đó chạy `pm2 restart fanpage-messenger-bot` là xong!

---

## Các API quản trị nhanh (dùng header `x-admin-key`)
- `GET /health` — kiểm tra trạng thái bot & số dòng Google Sheet đang cache.
- `POST /api/refresh-sheet` — ép cập nhật lại dữ liệu kho từ Google Sheet ngay lập tức.
- `GET /api/conversations` — xem danh sách khách đang chat & khách nào đang tạm dừng bot.
- `POST /api/pause/:psid` — tạm dừng bot cho 1 khách cụ thể.
- `POST /api/resume/:psid` — bật lại bot cho 1 khách cụ thể.
- `POST /api/test-chat` — gửi JSON `{"message": "..."}` để test bot qua HTTP.
