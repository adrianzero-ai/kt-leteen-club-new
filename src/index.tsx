import { Hono } from 'hono'
import entryHtml from './pages/entry.raw.html?raw'
import kidsHtml from './pages/kids.raw.html?raw'
import adminHtml from './pages/admin.raw.html?raw'

type Bindings = {
  DB: D1Database
  R2: R2Bucket
}

const app = new Hono<{ Bindings: Bindings }>()

/* ============================================================
 * API：取代原本瀏覽器 IndexedDB（kt-store.js）嘅資料層
 * - /api/kv/:key       通用鍵值 JSON 儲存（設定、活動列表、回顧、主題等）
 * - /api/kv-keys       列出所有已存在嘅 key（對應原 S.keys()）
 * - /api/upload        上傳圖片／PDF 到 R2，回傳可公開讀取嘅網址
 * - /api/file/:key     讀取已上載嘅 R2 檔案（圖片／PDF 直接顯示／下載）
 * 所有人（任何裝置、任何瀏覽器）打開網站都會讀到同一份 D1／R2 資料。
 * ============================================================ */

// 取單一 key 嘅 JSON 值
app.get('/api/kv/:key', async (c) => {
  const key = c.req.param('key')
  const row = await c.env.DB.prepare('SELECT value FROM kv WHERE key = ?').bind(key).first<{ value: string }>()
  if (!row) return c.json({ ok: true, value: null })
  try {
    return c.json({ ok: true, value: JSON.parse(row.value) })
  } catch {
    return c.json({ ok: true, value: null })
  }
})

// 寫入單一 key 嘅 JSON 值
app.put('/api/kv/:key', async (c) => {
  const key = c.req.param('key')
  const body = await c.req.json().catch(() => null)
  if (body === null || !('value' in body)) return c.json({ ok: false, error: 'missing value' }, 400)
  const json = JSON.stringify(body.value)
  await c.env.DB.prepare(
    'INSERT INTO kv (key, value, updated_at) VALUES (?, ?, CURRENT_TIMESTAMP) ON CONFLICT(key) DO UPDATE SET value=excluded.value, updated_at=CURRENT_TIMESTAMP'
  ).bind(key, json).run()
  return c.json({ ok: true })
})

// 刪除單一 key
app.delete('/api/kv/:key', async (c) => {
  const key = c.req.param('key')
  await c.env.DB.prepare('DELETE FROM kv WHERE key = ?').bind(key).run()
  return c.json({ ok: true })
})

// 列出全部 key（備份匯出用）
app.get('/api/kv-keys', async (c) => {
  const rows = await c.env.DB.prepare('SELECT key FROM kv').all<{ key: string }>()
  return c.json({ ok: true, keys: (rows.results || []).map((r) => r.key) })
})

// 清空全部 kv（「還原預設」用）
app.delete('/api/kv-all', async (c) => {
  await c.env.DB.prepare('DELETE FROM kv').run()
  return c.json({ ok: true })
})

// 上傳檔案到 R2，回傳可直接存入 kv 嘅公開讀取網址（/api/file/:key）
app.post('/api/upload', async (c) => {
  const body = await c.req.parseBody()
  const file = body['file']
  if (!(file instanceof File)) return c.json({ ok: false, error: 'no file' }, 400)
  const MAX = 30 * 1024 * 1024
  if (file.size > MAX) return c.json({ ok: false, error: 'file too large' }, 400)
  const ext = (file.name.split('.').pop() || 'bin').toLowerCase().replace(/[^a-z0-9]/g, '') || 'bin'
  const key = `up/${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`
  const buf = await file.arrayBuffer()
  await c.env.R2.put(key, buf, { httpMetadata: { contentType: file.type || 'application/octet-stream' } })
  return c.json({ ok: true, key, url: `/api/file/${key}`, name: file.name, size: file.size, type: file.type })
})

// 讀取已上載嘅 R2 檔案
app.get('/api/file/*', async (c) => {
  const key = c.req.path.replace(/^\/api\/file\//, '')
  const obj = await c.env.R2.get(key)
  if (!obj) return c.notFound()
  return new Response(obj.body, {
    headers: {
      'Content-Type': obj.httpMetadata?.contentType || 'application/octet-stream',
      'Cache-Control': 'public, max-age=31536000, immutable',
    },
  })
})

// 刪除已上載嘅 R2 檔案（更換／移除相片時釋放空間，非必要但保持整潔）
app.delete('/api/file/*', async (c) => {
  const key = c.req.path.replace(/^\/api\/file\//, '')
  await c.env.R2.delete(key)
  return c.json({ ok: true })
})

/* ============================================================
 * 頁面路由
 * ============================================================ */

// 01 會員分流入口頁
app.get('/', (c) => c.html(entryHtml))

// 02 童心童玩 · 兒童及家庭活動頁
app.get('/kids', (c) => c.html(kidsHtml))
// 保留舊檔名路徑相容（設計原型使用中文檔名連結）
app.get('/童心童玩.html', (c) => c.redirect('/kids', 301))

// 03 職員後台（原型：密碼寫死於前端 admin.js，僅供示範）
app.get('/admin', (c) => c.html(adminHtml))
app.get('/admin.html', (c) => c.redirect('/admin', 301))

export default app
