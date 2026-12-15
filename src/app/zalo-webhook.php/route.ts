// Webhook nhận sự kiện từ Zalo (OA / Bot). Zalo yêu cầu URL trả về HTTP 200 OK.
// URL: https://laptopchinhnguyen.com.vn/zalo-webhook.php
export const dynamic = "force-dynamic";

export async function POST(req: Request) {
  try {
    const body = await req.text();
    // TODO: xử lý sự kiện (tin nhắn, follow...) khi tích hợp bot
    console.log("[zalo-webhook]", body.slice(0, 2000));
  } catch (err) {
    console.error("[zalo-webhook] lỗi đọc body:", err);
  }
  // Luôn trả 200 để Zalo xác nhận webhook hợp lệ
  return new Response("OK", { status: 200 });
}

// Một số bước xác minh của Zalo gọi GET
export async function GET() {
  return new Response("OK", { status: 200 });
}
