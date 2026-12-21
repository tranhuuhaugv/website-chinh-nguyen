#!/usr/bin/env bash
# Deploy nhanh trên VPS. Dùng: bash deploy.sh (thêm --clean để xoá sạch .next)
set -e
cd /var/www/website-chinh-nguyen

PREV_SHA=$(git rev-parse HEAD 2>/dev/null || echo "")

echo "→ Lấy code mới..."
git fetch origin master
git reset --hard origin/master
CHANGED=$([ -n "$PREV_SHA" ] && git diff --name-only "$PREV_SHA" HEAD || echo "")

if [ ! -d node_modules ] || echo "$CHANGED" | grep -Eq '^(package\.json|package-lock\.json)$'; then
  echo "→ Cài package..."
  npm install
else
  echo "→ Bỏ qua npm install (dependencies không đổi)"
fi

if echo "$CHANGED" | grep -q '^prisma/schema\.prisma$'; then
  echo "→ Đồng bộ schema DB..."
  npx prisma generate
  npx prisma db push
else
  echo "→ Bỏ qua prisma db push (schema không đổi)"
fi

if [ "$1" = "--clean" ]; then
  echo "→ Xoá sạch .next..."
  rm -rf .next 2>/dev/null || rm -rf .next || true
fi

echo "→ Build Next.js (giữ cache)..."
npm run build

echo "→ Khởi động lại app..."
pm2 restart chinhnguyen

echo "✅ Deploy xong!"
