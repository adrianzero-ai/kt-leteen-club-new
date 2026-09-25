(function(){
const $=id=>document.getElementById(id);
const S=KTStore;
// 原型示範用：密碼不以明文存放於原始碼，改為比對 SHA-256 雜湊值，避免公眾直接喺原始碼／檢視原始碼睇到密碼。
// 正式上線前仍必須改為伺服器端登入驗證（見 README「尚未實作」清單），呢個做法只可減低原型階段嘅密碼外洩風險，並非正式安全機制。
const PASS_HASH='2449b7bcf55fa57fc9064c79c0fe67959c93c9763c7439a9013c56e50faa1bb7';
async function sha256Hex(s){
  const buf=await crypto.subtle.digest('SHA-256', new TextEncoder().encode(s));
  return [...new Uint8Array(buf)].map(b=>b.toString(16).padStart(2,'0')).join('');
}
let tt; const toast=m=>{const t=$('toast');t.textContent=m;t.classList.add('show');clearTimeout(tt);tt=setTimeout(()=>t.classList.remove('show'),2200);};
const MAX=5*1024*1024;

/* ---------- 登入 ---------- */
function enter(){ $('login').hidden=true; $('shell').hidden=false; init(); }
$('loginForm').addEventListener('submit',async e=>{e.preventDefault();
  const hash=await sha256Hex($('pw').value);
  if(hash===PASS_HASH){sessionStorage.setItem('kt-admin','1');enter();} else $('pwErr').hidden=false;});
$('logout').addEventListener('click',()=>{sessionStorage.removeItem('kt-admin');location.reload();});

/* ---------- 分頁 ---------- */
document.querySelectorAll('.side nav button').forEach(b=>b.addEventListener('click',()=>{
  document.querySelectorAll('.side nav button').forEach(x=>x.classList.toggle('on',x===b));
  document.querySelectorAll('.tab').forEach(t=>t.hidden=t.id!=='tab-'+b.dataset.tab);
  localStorage.setItem('kt-admin-tab',b.dataset.tab);
}));

let inited=false;
function init(){
  if(inited) return; inited=true;
  const tab=localStorage.getItem('kt-admin-tab'); if(tab) document.querySelector(`.side nav button[data-tab="${tab}"]`)?.click();
  renderImages(); renderNews(); renderActs(); renderGallery(); renderTopics(); renderKidsPeriod(); renderFormUrl(); renderHero(); renderMap();
}

function setPh(el,blob,{contain}={}){
  if(blob instanceof Blob){ el.classList.add('has-img'); if(contain) el.classList.add('contain'); el.style.backgroundImage=`url("${URL.createObjectURL(blob)}")`; }
  else { el.classList.remove('has-img','contain'); el.style.backgroundImage=''; }
}
function okImg(f){ if(!f) return false; if(!f.type.startsWith('image/')){toast('請選擇圖片檔');return false;} if(f.size>MAX){toast('檔案超過 5MB，請先壓縮');return false;} return true; }
function dropzone(el,cb){
  el.addEventListener('dragover',e=>{e.preventDefault();el.classList.add('drag');});
  el.addEventListener('dragleave',()=>el.classList.remove('drag'));
  el.addEventListener('drop',e=>{e.preventDefault();el.classList.remove('drag');const f=e.dataTransfer.files[0];if(f)cb(f);});
}

/* ---------- 圖片 ---------- */
const SLOTS=[
  {k:'img.doorKids', name:'分流卡插畫 · 兒童及家庭', where:'分流入口頁 › 左卡', ratio:'16:9', cool:false},
  {k:'img.doorYouth', name:'分流卡插畫 · 青年', where:'分流入口頁 › 右卡', ratio:'16:9', cool:true},
  {k:'img.kidsHero', name:'童心童玩主視覺相片', where:'童心童玩頁 › 頂部大圖', ratio:'16:9', cool:false},
  {k:'img.youthHero', name:'青嵐紙活動相片（青少年）', where:'分流入口頁 › 輪播第③張', ratio:'4:3', cool:true},
  {k:'img.kidsSlide1', name:'童心童玩活動相片 1（親子，大圖）', where:'分流入口頁 › 輪播第②張 › 左大圖', ratio:'1:1', cool:false},
  {k:'img.kidsSlide2', name:'童心童玩活動相片 2', where:'分流入口頁 › 輪播第②張 › 右上圖', ratio:'1:1', cool:false},
  {k:'img.kidsSlide3', name:'童心童玩活動相片 3', where:'分流入口頁 › 輪播第②張 › 右下圖', ratio:'1:1', cool:false},
];
/* ---------- 童心童玩活動期間 ---------- */
async function renderKidsPeriod(){
  $('kidsPeriod').value = await S.getKidsPeriod();
}
$('kidsPeriodSave').addEventListener('click',async()=>{
  const v=$('kidsPeriod').value.trim();
  if(!v){toast('請輸入活動期間文字');return;}
  await S.set('kids.period',v); toast('已更新活動期間'); renderKidsPeriod();
});
$('kidsPeriodReset').addEventListener('click',async()=>{
  if(!confirm('還原為預設期間？')) return;
  await S.del('kids.period'); toast('已還原預設期間'); renderKidsPeriod();
});

/* ---------- 點樣報名／立即報名 · Microsoft Forms 連結（全部活動共用） ---------- */
async function renderFormUrl(){
  $('kidsFormUrl').value = await S.getFormUrl();
}
$('kidsFormUrlSave').addEventListener('click',async()=>{
  const v=$('kidsFormUrl').value.trim();
  if(v && !/^https?:\/\//.test(v)){toast('Microsoft Forms 連結須以 http:// 或 https:// 開頭');return;}
  if(v) await S.set('kids.formUrl',v); else await S.del('kids.formUrl');
  toast('已更新報名表連結'); renderFormUrl();
});
$('kidsFormUrlReset').addEventListener('click',async()=>{
  if(!confirm('清除報名表連結？前台會顯示「報名表暫未上載」。')) return;
  await S.del('kids.formUrl'); toast('已清除'); renderFormUrl();
});

/* ---------- 首頁輪播主題文字 ---------- */
async function renderHero(){
  $('heroSeason').value = await S.getHeroSeason();
  $('heroHeadline').value = await S.getHeroHeadline();
}
$('heroSave').addEventListener('click',async()=>{
  const season=$('heroSeason').value.trim(), headline=$('heroHeadline').value.trim();
  if(season) await S.set('hero.season',season); else await S.del('hero.season');
  if(headline) await S.set('hero.headline',headline); else await S.del('hero.headline');
  toast('已更新首頁輪播文字'); renderHero();
});
$('heroReset').addEventListener('click',async()=>{
  if(!confirm('還原為頁面預設文字？')) return;
  await S.del('hero.season'); await S.del('hero.headline'); toast('已還原預設文字'); renderHero();
});

/* ---------- 中心位置地圖 ---------- */
async function renderMap(){
  const m = await S.get('map.config')||{};
  const addr = m.address || window.KT_MAP_DEFAULT_ADDR || '';
  $('mapAddr').value = m.address || '';
  $('mapAddr').placeholder = window.KT_MAP_DEFAULT_ADDR || '例：九龍觀塘安達邨孝達樓地下';
  $('mapUrl').value = m.embedUrl || '';
  updMapPreview(m.embedUrl || ('https://www.google.com/maps?q='+encodeURIComponent(addr)+'&output=embed'));
}
function updMapPreview(src){ $('mapPreviewFrame').src = src; }
$('mapAddr').addEventListener('input',()=>{ if(!$('mapUrl').value.trim()) updMapPreview('https://www.google.com/maps?q='+encodeURIComponent($('mapAddr').value.trim()||window.KT_MAP_DEFAULT_ADDR)+'&output=embed'); });
$('mapUrl').addEventListener('input',()=>{ const v=$('mapUrl').value.trim(); if(v) updMapPreview(v); });
$('mapSave').addEventListener('click',async()=>{
  const address=$('mapAddr').value.trim(), embedUrl=$('mapUrl').value.trim();
  if(embedUrl && !/^https?:\/\//.test(embedUrl)){toast('地圖嵌入網址須以 http:// 或 https:// 開頭');return;}
  await S.set('map.config',{address,embedUrl}); toast('已更新中心位置地圖'); renderMap();
});
$('mapReset').addEventListener('click',async()=>{
  if(!confirm('還原為預設地址？')) return;
  await S.del('map.config'); toast('已還原預設地址'); renderMap();
});

async function renderImages(){
  const g=$('imgGrid'); g.innerHTML='';
  for(const s of SLOTS){
    const b=await S.get(s.k);
    const el=document.createElement('div'); el.className='slot';
    el.innerHTML=`<div class="ph ${s.cool?'cool':''}">拖放圖片到此，或按下方上載<br>建議比例 ${s.ratio}</div>
      <div class="sb"><div style="display:flex;justify-content:space-between;gap:8px;align-items:center"><h3>${s.name}</h3>${b?'<span class="tag-ok">已上載</span>':'<span class="tag-no">使用佔位</span>'}</div>
      <span class="where">顯示位置：${s.where}</span>
      <div class="acts-row"><label class="btn btn-ghost sm"><i class="fa-solid fa-upload"></i> ${b?'更換':'上載'}圖片<input type="file" accept="image/*" hidden></label>
      ${b?'<button class="linkbtn">移除</button>':''}</div></div>`;
    const ph=el.querySelector('.ph'); setPh(ph,b);
    const save=async f=>{ if(!okImg(f)) return; await S.set(s.k,f); toast('已更新：'+s.name); renderImages(); };
    el.querySelector('input').addEventListener('change',e=>save(e.target.files[0]));
    dropzone(ph,save);
    el.querySelector('.linkbtn')?.addEventListener('click',async()=>{await S.del(s.k);toast('已移除');renderImages();});
    g.appendChild(el);
  }
}

/* ---------- 會訊 ---------- */
const NL=[{w:'kids',label:'兒童及家庭',def:'《童心童玩》'},{w:'youth',label:'青年',def:'《青嵐紙》YouTHINK'}];
async function renderNews(){
  const g=$('nlGrid'); g.innerHTML='';
  for(const n of NL){
    const d=Object.assign({title:n.def,period:'2026年10月至2027年1月號'}, await S.get('nl.'+n.w)||{});
    const el=document.createElement('div'); el.className='nlc';
    el.innerHTML=`<div class="cov"><div class="ph">封面</div>
        <label class="btn btn-ghost sm"><i class="fa-regular fa-image"></i> 封面<input type="file" accept="image/*" data-k="cover" hidden></label>
        ${d.cover?'<button class="linkbtn" data-rm="cover">移除封面</button>':''}</div>
      <div class="f"><h3>${n.label}會訊 ${d.pdf||d.link?'<span class="tag-ok">已有 PDF</span>':'<span class="tag-no">未有 PDF</span>'}</h3>
        <label>會訊名稱<input data-f="title" value="${d.title}"></label>
        <label>期數<input data-f="period" value="${d.period}"></label>
        <div class="pdfbox"><div>${d.pdf?`<i class="fa-solid fa-file-pdf" style="color:#dc2626"></i> <span class="fn">${d.pdfName}</span> · ${(d.pdf.size/1024/1024).toFixed(1)}MB`:'拖放 PDF 到此'}</div>
          <div class="acts-row"><label class="btn btn-ghost sm"><i class="fa-solid fa-upload"></i> ${d.pdf?'更換':'上載'} PDF<input type="file" accept="application/pdf" data-k="pdf" hidden></label>${d.pdf?'<button class="linkbtn" data-rm="pdf">移除</button>':''}</div></div>
        <div class="or">或填寫外部連結（例如 Google Drive、機構網站）</div>
        <input data-f="link" placeholder="https://…" value="${d.link||''}">
        <div><button class="btn btn-ink sm" data-save><i class="fa-solid fa-check"></i> 儲存文字</button></div>
      </div>`;
    setPh(el.querySelector('.ph'),d.cover);
    const key='nl.'+n.w;
    const put=async patch=>{const cur=await S.get(key)||{};await S.set(key,Object.assign(cur,patch));renderNews();};
    el.querySelectorAll('input[type=file]').forEach(i=>i.addEventListener('change',async e=>{
      const f=e.target.files[0]; if(!f) return;
      if(i.dataset.k==='cover'){ if(!okImg(f)) return; await put({cover:f}); toast('封面已更新'); }
      else { if(f.type!=='application/pdf'){toast('請選擇 PDF 檔');return;} if(f.size>30*1024*1024){toast('PDF 超過 30MB');return;} await put({pdf:f,pdfName:f.name}); toast('會訊 PDF 已上載'); }
    }));
    dropzone(el.querySelector('.pdfbox'),async f=>{ if(f.type!=='application/pdf'){toast('請選擇 PDF 檔');return;} await put({pdf:f,pdfName:f.name}); toast('會訊 PDF 已上載'); });
    el.querySelectorAll('[data-rm]').forEach(b=>b.addEventListener('click',async()=>{const cur=await S.get(key)||{};delete cur[b.dataset.rm];if(b.dataset.rm==='pdf')delete cur.pdfName;await S.set(key,cur);toast('已移除');renderNews();}));
    el.querySelector('[data-save]').addEventListener('click',async()=>{
      const p={}; el.querySelectorAll('[data-f]').forEach(i=>p[i.dataset.f]=i.value.trim());
      if(p.link && !/^https?:\/\//.test(p.link)){toast('連結須以 http:// 或 https:// 開頭');return;}
      await put(p); toast('已儲存');
    });
    g.appendChild(el);
  }
}

/* ---------- 活動 ---------- */
const ST={open:'接受報名',few:'名額緊張',wait:'額滿 · 可候補',full:'已額滿',soon:'即將開放'};
async function loadActs(){ let l=await S.get('activities'); if(!Array.isArray(l)){ l=JSON.parse(JSON.stringify(window.KIDS_ACTIVITIES)); } return l; }
const saveActs=l=>S.set('activities',l);
async function renderActs(){
  const l=await loadActs(); const tb=$('actTable').querySelector('tbody');
  tb.innerHTML=l.map((a,i)=>`<tr>
    <td><div class="ph thumb" data-i="${i}"></div></td>
    <td class="t"><b>${a.title}</b><small>${a.id} · ${a.date||''}</small></td>
    <td>${a.cat}</td><td>${a.month}</td><td>${a.status==='soon'?'—':(a.left+' / '+a.quota)}</td>
    <td><select data-st="${i}" aria-label="狀態">${Object.entries(ST).map(([k,v])=>`<option value="${k}" ${k===a.status?'selected':''}>${v}</option>`).join('')}</select></td>
    <td class="ops"><button class="icon-btn" data-ed="${i}" aria-label="編輯"><i class="fa-solid fa-pen"></i></button><button class="icon-btn del" data-del="${i}" aria-label="刪除"><i class="fa-regular fa-trash-can"></i></button></td>
  </tr>`).join('');
  tb.querySelectorAll('.thumb').forEach(t=>setPh(t,l[t.dataset.i].photo));
  tb.querySelectorAll('[data-st]').forEach(s=>s.addEventListener('change',async()=>{const l=await loadActs();l[s.dataset.st].status=s.value;await saveActs(l);toast('狀態已更新');}));
  tb.querySelectorAll('[data-ed]').forEach(b=>b.addEventListener('click',()=>openForm(+b.dataset.ed)));
  tb.querySelectorAll('[data-del]').forEach(b=>b.addEventListener('click',async()=>{const l=await loadActs();if(!confirm('刪除「'+l[b.dataset.del].title+'」？'))return;l.splice(b.dataset.del,1);await saveActs(l);toast('已刪除');renderActs();}));
}
let editing=null, pendingPhoto;
const F=$('actForm');
async function openForm(i){
  const l=await loadActs();
  const blank={id:'K'+String(l.length+1).padStart(2,'0'),title:'',cat:'興趣班',month:'10月',age:'',who:'',ages:[],date:'',time:'',place:'觀塘樂Teen會',fee:'',quota:10,left:10,status:'soon',desc:''};
  const a = i==null ? blank : l[i];
  editing=i; pendingPhoto=a.photo;
  $('mTitle').textContent = i==null?'新增活動':'編輯活動 · '+a.id;
  for(const el of F.elements){
    if(!el.name) continue;
    if(el.name==='ages') el.checked=(a.ages||[]).includes(el.value);
    else el.value = a[el.name] ?? '';
  }
  updPhoto();
  F.hidden=false; $('mBg').hidden=false; F.elements.title.focus();
}
function updPhoto(){ setPh($('fPhoto'),pendingPhoto); $('fPhotoDel').hidden=!(pendingPhoto instanceof Blob); }
$('fPhotoIn').addEventListener('change',e=>{const f=e.target.files[0]; if(okImg(f)){pendingPhoto=f;updPhoto();} e.target.value='';});
dropzone($('fPhoto'),f=>{if(okImg(f)){pendingPhoto=f;updPhoto();}});
$('fPhotoDel').addEventListener('click',()=>{pendingPhoto=undefined;updPhoto();});
const closeForm=()=>{F.hidden=true;$('mBg').hidden=true;};
F.querySelectorAll('[data-close]').forEach(b=>b.addEventListener('click',closeForm));
$('mBg').addEventListener('click',closeForm);
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!F.hidden)closeForm();});
F.addEventListener('submit',async e=>{
  e.preventDefault();
  const l=await loadActs();
  const base = editing==null ? {id:'K'+Date.now().toString().slice(-4)} : l[editing];
  const a=Object.assign({},base);
  for(const el of F.elements){ if(!el.name||el.name==='ages') continue; a[el.name]=el.type==='number'?+el.value:el.value.trim(); }
  a.ages=[...F.querySelectorAll('input[name=ages]:checked')].map(x=>x.value);
  if(!a.ages.length){toast('請最少選一個篩選用參加者');return;}
  if(a.left>a.quota){toast('尚餘名額不可多於總名額');return;}
  if(pendingPhoto instanceof Blob) a.photo=pendingPhoto; else delete a.photo;
  delete a.photoUrl;
  if(editing==null) l.push(a); else l[editing]=a;
  await saveActs(l); closeForm(); toast('已儲存「'+a.title+'」'); renderActs();
});
$('addAct').addEventListener('click',()=>openForm(null));

/* ---------- 活動回顧 ---------- */
async function loadGallery(){ let l=await S.get('gallery'); if(!Array.isArray(l)){ l=JSON.parse(JSON.stringify(window.KIDS_GALLERY||[])); } return l; }
const saveGallery=l=>S.set('gallery',l);
async function renderGallery(){
  const l=await loadGallery(); const g=$('galGrid'); g.innerHTML='';
  l.forEach((item,i)=>{
    const el=document.createElement('div'); el.className='gal-admin-card';
    el.innerHTML=`<div class="ph" data-i="${i}">未有相片</div>
      <div class="acts-row"><label class="btn btn-ghost sm"><i class="fa-solid fa-camera"></i> ${item.photo?'更換':'上載'}相片<input type="file" accept="image/*" hidden></label>${item.photo?'<button class="linkbtn" data-rmph>移除相片</button>':''}</div>
      <label>活動名稱<input data-f="title" value="${item.title||''}"></label>
      <label>日期／期數<input data-f="date" value="${item.date||''}" placeholder="例：2026年10月"></label>
      <label>簡短說明<textarea data-f="caption" rows="2">${item.caption||''}</textarea></label>
      <div class="acts-row"><button class="btn btn-ink sm" data-save><i class="fa-solid fa-check"></i> 儲存</button><button class="linkbtn" data-del>刪除</button></div>`;
    setPh(el.querySelector('.ph'),item.photo);
    el.querySelector('input[type=file]').addEventListener('change',async e=>{
      const f=e.target.files[0]; if(!okImg(f)) return;
      const cur=await loadGallery(); cur[i].photo=f; await saveGallery(cur); toast('相片已上載'); renderGallery();
    });
    el.querySelector('[data-rmph]')?.addEventListener('click',async()=>{
      const cur=await loadGallery(); delete cur[i].photo; await saveGallery(cur); toast('相片已移除'); renderGallery();
    });
    el.querySelector('[data-save]').addEventListener('click',async()=>{
      const cur=await loadGallery();
      el.querySelectorAll('[data-f]').forEach(inp=>cur[i][inp.dataset.f]=inp.value.trim());
      await saveGallery(cur); toast('已儲存');
    });
    el.querySelector('[data-del]').addEventListener('click',async()=>{
      if(!confirm('刪除「'+(item.title||'此相片')+'」？')) return;
      const cur=await loadGallery(); cur.splice(i,1); await saveGallery(cur); toast('已刪除'); renderGallery();
    });
    g.appendChild(el);
  });
}
$('addGal').addEventListener('click',async()=>{
  const l=await loadGallery(); l.push({id:'G'+Date.now().toString().slice(-4),title:'',date:'',caption:''});
  await saveGallery(l); toast('已新增，請填寫內容'); renderGallery();
});

/* ---------- 主題內容 ---------- */
async function loadTopics(){ let l=await S.get('topics'); if(!Array.isArray(l)){ l=JSON.parse(JSON.stringify(window.KIDS_TOPICS||[])); } return l; }
const saveTopics=l=>S.set('topics',l);
async function renderTopics(){
  const l=await loadTopics(); const g=$('topicGrid'); g.innerHTML='';
  l.forEach((item,i)=>{
    const el=document.createElement('div'); el.className='topic-admin-card';
    el.innerHTML=`<div class="ph" data-i="${i}">未有相片（可留空）</div>
      <div class="acts-row"><label class="btn btn-ghost sm"><i class="fa-solid fa-camera"></i> ${item.photo?'更換':'上載'}相片<input type="file" accept="image/*" hidden></label>${item.photo?'<button class="linkbtn" data-rmph>移除相片</button>':''}</div>
      <label>主題標題<input data-f="title" value="${item.title||''}"></label>
      <label>內容文字<textarea data-f="body" rows="5" placeholder="可貼上文字內容，支援換行">${item.body||''}</textarea></label>
      <div class="acts-row"><button class="btn btn-ink sm" data-save><i class="fa-solid fa-check"></i> 儲存</button><button class="linkbtn" data-del>刪除</button></div>`;
    setPh(el.querySelector('.ph'),item.photo);
    el.querySelector('input[type=file]').addEventListener('change',async e=>{
      const f=e.target.files[0]; if(!okImg(f)) return;
      const cur=await loadTopics(); cur[i].photo=f; await saveTopics(cur); toast('相片已上載'); renderTopics();
    });
    el.querySelector('[data-rmph]')?.addEventListener('click',async()=>{
      const cur=await loadTopics(); delete cur[i].photo; await saveTopics(cur); toast('相片已移除'); renderTopics();
    });
    el.querySelector('[data-save]').addEventListener('click',async()=>{
      const cur=await loadTopics();
      el.querySelectorAll('[data-f]').forEach(inp=>cur[i][inp.dataset.f]=inp.value.trim());
      await saveTopics(cur); toast('已儲存');
    });
    el.querySelector('[data-del]').addEventListener('click',async()=>{
      if(!confirm('刪除「'+(item.title||'此主題')+'」？')) return;
      const cur=await loadTopics(); cur.splice(i,1); await saveTopics(cur); toast('已刪除'); renderTopics();
    });
    g.appendChild(el);
  });
}
$('addTopic').addEventListener('click',async()=>{
  const l=await loadTopics(); l.push({id:'T'+Date.now().toString().slice(-4),title:'',body:''});
  await saveTopics(l); toast('已新增，請填寫內容'); renderTopics();
});

/* ---------- 備份 ---------- */
const b64=blob=>new Promise(r=>{const fr=new FileReader();fr.onload=()=>r(fr.result);fr.readAsDataURL(blob);});
const unb64=async s=>(await fetch(s)).blob();
async function pack(v){ if(v instanceof Blob) return {__blob:await b64(v)}; if(Array.isArray(v)) return Promise.all(v.map(pack)); if(v&&typeof v==='object'){const o={};for(const k in v)o[k]=await pack(v[k]);return o;} return v; }
async function unpack(v){ if(v&&v.__blob) return unb64(v.__blob); if(Array.isArray(v)) return Promise.all(v.map(unpack)); if(v&&typeof v==='object'){const o={};for(const k in v)o[k]=await unpack(v[k]);return o;} return v; }
$('exportBtn').addEventListener('click',async()=>{
  const out={};for(const k of await S.keys()) out[k]=await pack(await S.get(k));
  const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify({kt:1,data:out})],{type:'application/json'}));
  a.download='觀塘樂Teen會-網站內容備份.json';a.click();toast('已匯出');
});
$('importFile').addEventListener('change',async e=>{
  const f=e.target.files[0]; if(!f) return;
  try{ const j=JSON.parse(await f.text()); if(!j.kt) throw 0;
    if(!confirm('匯入會覆蓋現有內容，確定？')) return;
    for(const k of await S.keys()) await S.del(k);
    for(const k in j.data) await S.set(k,await unpack(j.data[k]));
    toast('已匯入'); renderImages(); renderNews(); renderActs();
  }catch{ toast('檔案格式不正確'); }
  e.target.value='';
});
$('resetAll').addEventListener('click',async()=>{
  if(!confirm('清除所有上載內容，回復示範資料？')) return;
  for(const k of await S.keys()) await S.del(k);
  toast('已還原預設'); renderImages(); renderNews(); renderActs();
});

if(sessionStorage.getItem('kt-admin')==='1') enter();
})();
