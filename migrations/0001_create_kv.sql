-- 通用鍵值儲存表：取代原本瀏覽器 IndexedDB（kt-store.js）嘅 get/set/del/keys 語義。
-- value 一律以 JSON 字串儲存；圖片／PDF 本身唔存呢度，改存 Cloudflare R2，
-- 呢個表只存返 R2 物件嘅公開讀取網址（字串），或其他設定值／活動資料等結構化 JSON。
CREATE TABLE IF NOT EXISTS kv (
  key TEXT PRIMARY KEY,
  value TEXT NOT NULL,
  updated_at TEXT DEFAULT CURRENT_TIMESTAMP
);
