import fs from "node:fs";
import path from "node:path";
import { google } from "googleapis";
import { config } from "../config";

export interface InventoryItem {
  nhom?: string;
  hang?: string;
  tenMay: string;
  cauHinh: string;
  giaBan: string;
  giaTrieu: number | null;
  soLuong: number;
  chiNhanh?: string;
  raw?: Record<string, string>;
}

interface CachedInventory {
  headers: string[];
  items: InventoryItem[];
  source: "service_account" | "export_csv" | "gviz_csv" | "sample" | "none";
  lastSyncedAt: number;
}

const SAMPLE_ITEMS: InventoryItem[] = [
  {
    nhom: "LAPTOP VĂN PHÒNG",
    hang: "DELL",
    tenMay: "Dell Latitude 7420",
    cauHinh: "Core i5-1145G7 / RAM 16GB / SSD 256GB / 14\" FHD",
    giaBan: "8tr9",
    giaTrieu: 8.9,
    soLuong: 3,
    chiNhanh: "ĐQ (2), TCV (1)",
  },
];

let cache: CachedInventory = {
  headers: [],
  items: [],
  source: "none",
  lastSyncedAt: 0,
};

/**
 * Chuẩn hóa chuỗi tiếng Việt: bỏ dấu, chuyển chữ thường
 */
export function normalizeText(input: string): string {
  return input
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/đ/g, "d")
    .replace(/Đ/g, "D")
    .toLowerCase()
    .trim();
}

/**
 * Chuyển chuỗi giá Việt Nam (vd: "18tr5", "20TR", "9.5tr", "14.500.000") sang số triệu (18.5, 20, 9.5, 14.5)
 */
export function parsePriceTrieu(raw: string): number | null {
  const s = normalizeText(raw).replace(/\s+/g, "");
  if (!s) return null;

  // Dạng "18tr5", "18tr50", "18tr"
  const trMatch = s.match(/^(\d+)(?:[.,](\d+))?tr(\d+)?/);
  if (trMatch) {
    const major = Number.parseInt(trMatch[1], 10);
    if (trMatch[2]) {
      return Number.parseFloat(`${major}.${trMatch[2]}`);
    }
    if (trMatch[3]) {
      return Number.parseFloat(`${major}.${trMatch[3]}`);
    }
    return major;
  }

  // Dạng số nguyên VNĐ: "14.500.000" hoặc "14500000"
  const digits = s.replace(/[^\d]/g, "");
  if (digits.length >= 7) {
    return Number.parseInt(digits, 10) / 1_000_000;
  }

  return null;
}

/**
 * Parse CSV chuẩn RFC-4180 (hỗ trợ dấu phẩy & xuống dòng bên trong dấu ngoặc kép)
 */
function parseCsv(csvText: string): string[][] {
  const rows: string[][] = [];
  let currentRow: string[] = [];
  let currentField = "";
  let inQuotes = false;

  for (let i = 0; i < csvText.length; i++) {
    const char = csvText[i];
    const next = csvText[i + 1];

    if (inQuotes) {
      if (char === '"' && next === '"') {
        currentField += '"';
        i++;
      } else if (char === '"') {
        inQuotes = false;
      } else {
        currentField += char;
      }
    } else {
      if (char === '"') {
        inQuotes = true;
      } else if (char === ",") {
        currentRow.push(currentField.trim());
        currentField = "";
      } else if (char === "\r" && next === "\n") {
        currentRow.push(currentField.trim());
        rows.push(currentRow);
        currentRow = [];
        currentField = "";
        i++;
      } else if (char === "\n") {
        currentRow.push(currentField.trim());
        rows.push(currentRow);
        currentRow = [];
        currentField = "";
      } else {
        currentField += char;
      }
    }
  }

  if (currentField.length > 0 || currentRow.length > 0) {
    currentRow.push(currentField.trim());
    rows.push(currentRow);
  }

  return rows.filter((r) => r.some((cell) => cell.length > 0));
}

function findHeaderIndex(headers: string[], candidates: string[]): number {
  const normHeaders = headers.map((h) => normalizeText(h));
  for (const cand of candidates) {
    const idx = normHeaders.findIndex((h) => h === cand || h.includes(cand));
    if (idx !== -1) return idx;
  }
  return -1;
}

/**
 * Chuyển bảng dữ liệu kho thành danh sách sản phẩm sạch (loại bỏ các cột nội bộ như "máy lỗi", nhật ký nhập xuất...)
 */
function matrixToInventory(matrix: string[][]): { headers: string[]; items: InventoryItem[] } {
  if (matrix.length === 0) return { headers: [], items: [] };

  const headers = matrix[0].map((h, idx) => (h.trim() ? h.trim() : `Cot_${idx + 1}`));

  const colHang = findHeaderIndex(headers, ["ten sp", "hang"]);
  const colMaSp = findHeaderIndex(headers, ["ma sp", "ten san pham", "san pham", "model"]);
  const colSl = findHeaderIndex(headers, ["sl", "so luong", "ton kho"]);
  const colCauHinh = findHeaderIndex(headers, ["cau hinh", "thong so"]);
  const colGia = findHeaderIndex(headers, ["gia ra", "gia ban", "gia"]);

  // Các cột chi nhánh (nếu có trong file kho)
  const branchCols = ["ĐQ", "TCV", "HA", "PKH"]
    .map((label) => ({
      label,
      idx: headers.findIndex((h) => normalizeText(h) === normalizeText(label)),
    }))
    .filter((b) => b.idx !== -1);

  const isKnownShopSheet = colMaSp !== -1 && colCauHinh !== -1 && colGia !== -1;

  const items: InventoryItem[] = [];
  let currentGroup = "";

  for (let i = 1; i < matrix.length; i++) {
    const line = matrix[i];

    if (isKnownShopSheet) {
      const maSp = (line[colMaSp] || "").replace(/\s+/g, " ").trim();
      const cauHinh = (line[colCauHinh] || "").replace(/\s+/g, " ").trim();
      const giaBan = (line[colGia] || "").replace(/\s+/g, " ").trim();
      const hang = colHang !== -1 ? (line[colHang] || "").replace(/[-_]+$/, "").trim() : "";
      const slRaw = colSl !== -1 ? (line[colSl] || "").trim() : "1";
      const soLuong = Number.parseFloat(slRaw);

      // Dòng tiêu đề nhóm (VD: "MÁY TRẠM", "LAPTOP GAMING" nằm ở cột cấu hình, không có mã SP & giá)
      if (!maSp && !giaBan && cauHinh && cauHinh.length <= 60) {
        currentGroup = cauHinh;
        continue;
      }

      // Bỏ qua dòng tổng hợp hoặc dòng trống không có tên máy
      if (!maSp) continue;

      const branchParts: string[] = [];
      for (const b of branchCols) {
        const qty = Number.parseFloat((line[b.idx] || "").trim());
        if (Number.isFinite(qty) && qty > 0) {
          branchParts.push(`${b.label} (${qty})`);
        }
      }

      items.push({
        nhom: currentGroup || undefined,
        hang: hang || undefined,
        tenMay: maSp,
        cauHinh,
        giaBan: giaBan || "Liên hệ",
        giaTrieu: parsePriceTrieu(giaBan),
        soLuong: Number.isFinite(soLuong) ? soLuong : 0,
        chiNhanh: branchParts.length > 0 ? branchParts.join(", ") : undefined,
      });
    } else {
      // Fallback tổng quát cho các file Sheet cấu trúc khác (tự lọc bỏ cột nhạy cảm)
      const cleanObj: Record<string, string> = {};
      headers.forEach((h, idx) => {
        const normH = normalizeText(h);
        if (normH.includes("loi") || normH.includes("gia nhap") || normH.includes("gia von")) {
          return;
        }
        const val = (line[idx] || "").trim();
        if (val) cleanObj[h] = val;
      });
      if (Object.keys(cleanObj).length === 0) continue;

      const firstVal = Object.values(cleanObj)[0] || "";
      items.push({
        tenMay: firstVal,
        cauHinh: Object.entries(cleanObj)
          .map(([k, v]) => `${k}: ${v}`)
          .join(" | "),
        giaBan: "",
        giaTrieu: null,
        soLuong: 1,
        raw: cleanObj,
      });
    }
  }

  return { headers, items };
}

async function fetchViaServiceAccount(): Promise<{ headers: string[]; items: InventoryItem[] }> {
  const keyPath = path.resolve(process.cwd(), config.googleServiceAccountPath);
  if (!fs.existsSync(keyPath)) {
    throw new Error(`Không tìm thấy file Service Account tại: ${keyPath}`);
  }

  const auth = new google.auth.GoogleAuth({
    keyFile: keyPath,
    scopes: ["https://www.googleapis.com/auth/spreadsheets.readonly"],
  });

  const sheets = google.sheets({ version: "v4", auth });
  const range = config.googleSheetName ? `'${config.googleSheetName}'` : "A:Z";
  const res = await sheets.spreadsheets.values.get({
    spreadsheetId: config.googleSheetId,
    range,
  });

  const values = (res.data.values || []).map((row) => row.map((cell) => String(cell ?? "").trim()));
  return matrixToInventory(values);
}

async function fetchViaCsvExport(): Promise<{
  headers: string[];
  items: InventoryItem[];
  source: "export_csv" | "gviz_csv";
}> {
  // Ưu tiên endpoint /export?format=csv&gid=... vì hỗ trợ cả file .xlsx upload lên Google Drive lẫn Google Sheet gốc
  const url = config.googleSheetGid
    ? `https://docs.google.com/spreadsheets/d/${encodeURIComponent(
        config.googleSheetId
      )}/export?format=csv&gid=${encodeURIComponent(config.googleSheetGid)}`
    : `https://docs.google.com/spreadsheets/d/${encodeURIComponent(
        config.googleSheetId
      )}/gviz/tq?tqx=out:csv&sheet=${encodeURIComponent(config.googleSheetName)}`;

  const res = await fetch(url, { redirect: "follow" });
  if (!res.ok) {
    throw new Error(
      `Không tải được Google Sheet (HTTP ${res.status}). Kiểm tra lại GOOGLE_SHEET_ID, GOOGLE_SHEET_GID và quyền chia sẻ "Bất kỳ ai có đường liên kết đều có thể xem".`
    );
  }

  const csvText = await res.text();
  if (csvText.trim().startsWith("<!DOCTYPE html") || csvText.trim().startsWith("<html")) {
    throw new Error(
      "File kho đang để chế độ riêng tư (Google trả về trang đăng nhập). Hãy bật Chia sẻ -> Bất kỳ ai có đường liên kết đều có thể xem."
    );
  }

  const matrix = parseCsv(csvText);
  const parsed = matrixToInventory(matrix);
  return {
    ...parsed,
    source: config.googleSheetGid ? "export_csv" : "gviz_csv",
  };
}

export async function syncInventory(force = false): Promise<CachedInventory> {
  const ttlMs = config.sheetCacheMinutes * 60 * 1000;
  if (!force && cache.lastSyncedAt > 0 && Date.now() - cache.lastSyncedAt < ttlMs) {
    return cache;
  }

  if (!config.googleSheetId) {
    cache = {
      headers: ["Mã SP", "Cấu hình", "Giá bán", "SL"],
      items: SAMPLE_ITEMS,
      source: "sample",
      lastSyncedAt: Date.now(),
    };
    return cache;
  }

  try {
    if (config.googleServiceAccountPath) {
      const result = await fetchViaServiceAccount();
      cache = {
        headers: result.headers,
        items: result.items,
        source: "service_account",
        lastSyncedAt: Date.now(),
      };
    } else {
      const result = await fetchViaCsvExport();
      cache = {
        headers: result.headers,
        items: result.items,
        source: result.source,
        lastSyncedAt: Date.now(),
      };
    }

    const inStockCount = cache.items.filter((x) => x.soLuong > 0).length;
    console.log(
      `[Sheet] Đã đồng bộ ${cache.items.length} mẫu máy (${inStockCount} mẫu còn hàng) từ ${cache.source}.`
    );
    return cache;
  } catch (err) {
    console.error("[Sheet] Lỗi đồng bộ Google Sheet:", err);
    if (cache.items.length > 0) {
      return cache;
    }
    throw err;
  }
}

export interface SearchInventoryOptions {
  query?: string;
  minPriceTrieu?: number;
  maxPriceTrieu?: number;
  onlyInStock?: boolean;
  limit?: number;
}

/**
 * Tìm kiếm thông minh trong bảng kho hàng theo từ khóa & tầm giá (đơn vị: triệu VNĐ)
 */
export async function searchInventory(opts: SearchInventoryOptions): Promise<{
  totalMatched: number;
  source: string;
  items: InventoryItem[];
}> {
  const inv = await syncInventory();
  const onlyInStock = opts.onlyInStock !== false; // mặc định ưu tiên máy còn hàng
  const limit = Math.min(opts.limit || 10, 20);

  const normalizedQuery = normalizeText(opts.query || "");
  const tokens = normalizedQuery.split(/\s+/).filter((t) => t.length >= 1);

  const filtered = inv.items.filter((item) => {
    if (onlyInStock && item.soLuong <= 0) return false;
    if (typeof opts.minPriceTrieu === "number" && item.giaTrieu !== null) {
      if (item.giaTrieu < opts.minPriceTrieu) return false;
    }
    if (typeof opts.maxPriceTrieu === "number" && item.giaTrieu !== null) {
      if (item.giaTrieu > opts.maxPriceTrieu) return false;
    }
    return true;
  });

  if (tokens.length === 0) {
    // Sắp xếp theo giá tăng dần nếu lọc theo khoảng giá
    const sorted = [...filtered].sort((a, b) => (a.giaTrieu ?? 999) - (b.giaTrieu ?? 999));
    return {
      totalMatched: sorted.length,
      source: inv.source,
      items: sorted.slice(0, limit),
    };
  }

  const scored = filtered
    .map((item) => {
      const fullText = normalizeText(
        [item.nhom, item.hang, item.tenMay, item.cauHinh, item.giaBan, item.chiNhanh]
          .filter(Boolean)
          .join(" ")
      );

      let score = 0;
      if (fullText.includes(normalizedQuery)) {
        score += 12;
      }
      for (const token of tokens) {
        if (fullText.includes(token)) {
          score += 3;
        }
      }
      return { item, score };
    })
    .filter((entry) => entry.score > 0)
    .sort((a, b) => b.score - a.score || (a.item.giaTrieu ?? 999) - (b.item.giaTrieu ?? 999));

  return {
    totalMatched: scored.length,
    source: inv.source,
    items: scored.slice(0, limit).map((s) => s.item),
  };
}

export async function getInventoryOverview(limit = 20): Promise<{
  source: string;
  totalRows: number;
  inStockCount: number;
  groups: string[];
  headers: string[];
  lastSyncedAt: string;
  sampleItems: InventoryItem[];
}> {
  const inv = await syncInventory();
  const inStock = inv.items.filter((i) => i.soLuong > 0);
  const groups = Array.from(new Set(inStock.map((i) => i.nhom).filter(Boolean) as string[]));

  return {
    source: inv.source,
    totalRows: inv.items.length,
    inStockCount: inStock.length,
    groups,
    headers: inv.headers,
    lastSyncedAt: new Date(inv.lastSyncedAt).toISOString(),
    sampleItems: inStock.slice(0, limit),
  };
}
