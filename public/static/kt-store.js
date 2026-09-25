// 觀塘樂Teen會 — 內容資料儲存（原型後台用）
// 以瀏覽器 IndexedDB 儲存上載的圖片、會訊 PDF 及活動資料。
// 正式上線時，把 get/set 換成伺服器 API 即可，前台頁面不用改。
(function(){
  const DB='kt-cms', ST='kv';
  let dbp;
  function db(){
    if(!dbp) dbp = new Promise((res,rej)=>{
      const r=indexedDB.open(DB,1);
      r.onupgradeneeded=()=>r.result.createObjectStore(ST);
      r.onsuccess=()=>res(r.result); r.onerror=()=>rej(r.error);
    });
    return dbp;
  }
  function tx(mode,fn){
    return db().then(d=>new Promise((res,rej)=>{
      const t=d.transaction(ST,mode), s=t.objectStore(ST); const q=fn(s);
      t.oncomplete=()=>res(q&&q.result); t.onerror=()=>rej(t.error);
    }));
  }
  const get=k=>tx('readonly',s=>s.get(k)).catch(()=>undefined);
  const set=(k,v)=>tx('readwrite',s=>s.put(v,k));
  const del=k=>tx('readwrite',s=>s.delete(k));
  const keys=()=>tx('readonly',s=>s.getAllKeys());

  const urls={};
  function url(blob,k){ if(!blob) return null; if(urls[k]) URL.revokeObjectURL(urls[k]); return urls[k]=URL.createObjectURL(blob); }

  // 前台：把 [data-cms-img="key"] 佔位換成已上載圖片
  async function applyImages(root=document){
    const els=[...root.querySelectorAll('[data-cms-img]')];
    for(const el of els){
      const k=el.dataset.cmsImg, b=await get(k);
      if(b instanceof Blob){
        const u=url(b,k);
        el.classList.add('has-img');
        el.style.backgroundImage=`url("${u}")`;
        el.setAttribute('role','img');
        if(!el.getAttribute('aria-label')) el.setAttribute('aria-label',el.textContent.trim());
      }
    }
  }
  // 會訊資料 {title, period, cover:Blob, pdf:Blob, pdfName, link}
  async function getNewsletter(which){
    const n=await get('nl.'+which)||{};
    return {
      title: n.title || (which==='kids'?'《童心童玩》':'《青嵐紙》YouTHINK'),
      period: n.period || '2026年10月至2027年1月號',
      coverUrl: n.cover instanceof Blob ? url(n.cover,'nlc.'+which) : null,
      pdfUrl: n.pdf instanceof Blob ? url(n.pdf,'nlp.'+which) : (n.link||null),
      pdfName: n.pdfName||''
    };
  }
  async function getActivities(){
    const list=await get('activities');
    if(!Array.isArray(list)) return null;
    for(const a of list){ if(a.photo instanceof Blob) a.photoUrl=url(a.photo,'act.'+a.id); }
    return list;
  }
  // 活動回顧相片 {id, title, date, caption, photo:Blob}
  async function getGallery(){
    const list=await get('gallery');
    if(!Array.isArray(list)) return null;
    for(const g of list){ if(g.photo instanceof Blob) g.photoUrl=url(g.photo,'gal.'+g.id); }
    return list;
  }
  // 主題專欄 {id, title, body, photo:Blob}
  async function getTopics(){
    const list=await get('topics');
    if(!Array.isArray(list)) return null;
    for(const t of list){ if(t.photo instanceof Blob) t.photoUrl=url(t.photo,'top.'+t.id); }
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
  window.KTStore={get,set,del,keys,applyImages,getNewsletter,getActivities,getGallery,getTopics,getMapEmbedUrl,getKidsPeriod};
  window.KT_MAP_DEFAULT_ADDR = MAP_DEFAULT_ADDR;
  window.KT_KIDS_PERIOD_DEFAULT = KIDS_PERIOD_DEFAULT;
})();
