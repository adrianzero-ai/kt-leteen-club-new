// 觀塘樂Teen會 — 內容資料儲存（伺服器版）
// 由 Cloudflare D1（結構化 JSON 資料）+ R2（圖片／PDF 檔案）提供，
// 所有裝置、任何瀏覽器打開網站都會讀到同一份資料。
// 對外介面（get/set/del/keys/applyImages/getXxx）維持同舊版 IndexedDB 版本一致，
// 前台頁面（entry / kids）不需要改動。
(function(){
  // ---- 底層：D1 key-value（經 /api/kv/:key） ----
  async function get(k){
    try{
      const r = await fetch('/api/kv/'+encodeURIComponent(k));
      if(!r.ok) return undefined;
      const j = await r.json();
      return j.value===null||j.value===undefined ? undefined : j.value;
    }catch(e){ console.error('KTStore.get failed',k,e); return undefined; }
  }
  async function set(k,v){
    const r = await fetch('/api/kv/'+encodeURIComponent(k), {
      method:'PUT', headers:{'Content-Type':'application/json'}, body: JSON.stringify({value:v})
    });
    if(!r.ok) throw new Error('KTStore.set failed: '+k);
    return true;
  }
  async function del(k){
    const r = await fetch('/api/kv/'+encodeURIComponent(k), { method:'DELETE' });
    if(!r.ok) throw new Error('KTStore.del failed: '+k);
    return true;
  }
  async function keys(){
    try{
      const r = await fetch('/api/kv-keys');
      if(!r.ok) return [];
      const j = await r.json();
      return j.keys||[];
    }catch(e){ return []; }
  }

  // ---- 檔案上傳（圖片／PDF）：送去 R2，回傳 {url,name,size,type} 物件，
  //      呢個物件會存入 D1 嘅 JSON 值入面（取代舊版直接存 Blob）。
  //      為方便判斷「呢個欄位係唔係已上載嘅檔案」，物件必帶 __file:true 標記。
  async function uploadFile(file){
    const fd = new FormData(); fd.append('file', file, file.name);
    const r = await fetch('/api/upload', { method:'POST', body: fd });
    if(!r.ok){ const j = await r.json().catch(()=>({})); throw new Error(j.error||'upload failed'); }
    const j = await r.json();
    return { __file:true, url:j.url, name:j.name, size:j.size, type:j.type };
  }
  function isFileRef(v){ return v && typeof v==='object' && v.__file===true && typeof v.url==='string'; }
  // 刪除已上載檔案對應嘅 R2 物件（非必要，但保持整潔；失敗不影響流程）
  function deleteFile(v){
    if(!isFileRef(v)) return;
    fetch(v.url, { method:'DELETE' }).catch(()=>{});
  }

  // 前台：把 [data-cms-img="key"] 佔位換成已上載圖片
  async function applyImages(root=document){
    const els=[...root.querySelectorAll('[data-cms-img]')];
    for(const el of els){
      const k=el.dataset.cmsImg, v=await get(k);
      if(isFileRef(v)){
        el.classList.add('has-img');
        el.style.backgroundImage=`url("${v.url}")`;
        el.setAttribute('role','img');
        if(!el.getAttribute('aria-label')) el.setAttribute('aria-label',el.textContent.trim());
      }
    }
  }
  // 會訊資料 {title, period, cover:{__file,url}, pdf:{__file,url,name}, link}
  async function getNewsletter(which){
    const n=await get('nl.'+which)||{};
    return {
      title: n.title || (which==='kids'?'《童心童玩》':'《青嵐紙》YouTHINK'),
      period: n.period || '2026年10月至2027年1月號',
      coverUrl: isFileRef(n.cover) ? n.cover.url : null,
      pdfUrl: isFileRef(n.pdf) ? n.pdf.url : (n.link||null),
      pdfName: (isFileRef(n.pdf) ? n.pdf.name : n.pdfName) || ''
    };
  }
  async function getActivities(){
    const list=await get('activities');
    if(!Array.isArray(list)) return null;
    for(const a of list){ if(isFileRef(a.photo)) a.photoUrl=a.photo.url; }
    return list;
  }
  // 活動回顧相片 {id, title, date, caption, photo:{__file,url}}
  async function getGallery(){
    const list=await get('gallery');
    if(!Array.isArray(list)) return null;
    for(const g of list){ if(isFileRef(g.photo)) g.photoUrl=g.photo.url; }
    return list;
  }
  // 主題專欄 {id, title, body, photo:{__file,url}}
  async function getTopics(){
    const list=await get('topics');
    if(!Array.isArray(list)) return null;
    for(const t of list){ if(isFileRef(t.photo)) t.photoUrl=t.photo.url; }
    return list;
  }
  // 中心位置地圖（Google Maps 嵌入，免 API 金鑰）
  const MAP_DEFAULT_ADDR = '香港基督教服務處 觀塘樂Teen會 九龍觀塘安達邨孝達樓地下';
  function mapEmbedFromAddr(addr){ return 'https://www.google.com/maps?q='+encodeURIComponent(addr)+'&output=embed'; }
  async function getMapEmbedUrl(){
    const m = await get('map.config')||{};
    if(m.embedUrl) return m.embedUrl;
    return mapEmbedFromAddr(m.address || MAP_DEFAULT_ADDR);
  }
  // 童心童玩頁頂部顯示嘅活動期間文字（例：「2026年10月至2027年1月」），由職員後台自訂
  const KIDS_PERIOD_DEFAULT = '2026年10月至2027年1月';
  async function getKidsPeriod(){
    const v = await get('kids.period');
    return (v && String(v).trim()) || KIDS_PERIOD_DEFAULT;
  }
  // 首頁輪播 slide①（秋冬活動季）主題文字／大字標語，由職員後台自訂；留空時回傳空字串，
  // 前台頁面會保留原本預設文字及強調樣式（年份放大／關鍵字上色），只有職員設定咗先會覆蓋
  const HERO_SEASON_DEFAULT = '觀塘樂Teen會 2026 秋冬活動季';
  const HERO_HEADLINE_DEFAULT = '今個秋冬、\n一齊玩啲乜好？';
  async function getHeroSeason(){
    const v = await get('hero.season');
    return (v && String(v).trim()) || '';
  }
  async function getHeroHeadline(){
    const v = await get('hero.headline');
    return (v && String(v).trim()) || '';
  }
  // 童心童玩「點樣報名／立即報名」區塊用嘅 Microsoft Forms 報名表連結。
  // 全部活動共用同一個連結，唔再需要為每個活動個別上載；留空時前台顯示「報名表尚未上載」。
  async function getFormUrl(){
    const v = await get('kids.formUrl');
    return (v && String(v).trim()) || '';
  }
  window.KTStore={get,set,del,keys,applyImages,getNewsletter,getActivities,getGallery,getTopics,getMapEmbedUrl,getKidsPeriod,getHeroSeason,getHeroHeadline,getFormUrl,uploadFile,isFileRef,deleteFile};
  window.KT_MAP_DEFAULT_ADDR = MAP_DEFAULT_ADDR;
  window.KT_KIDS_PERIOD_DEFAULT = KIDS_PERIOD_DEFAULT;
  window.KT_HERO_SEASON_DEFAULT = HERO_SEASON_DEFAULT;
  window.KT_HERO_HEADLINE_DEFAULT = HERO_HEADLINE_DEFAULT;
})();
