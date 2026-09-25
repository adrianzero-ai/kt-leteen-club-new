import { Hono } from 'hono'
import entryHtml from './pages/entry.raw.html?raw'
import kidsHtml from './pages/kids.raw.html?raw'
import adminHtml from './pages/admin.raw.html?raw'

const app = new Hono()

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
