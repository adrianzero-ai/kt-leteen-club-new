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

// 顯示相片佔位方塊：val 可以係「本機尚未上載嘅 File／Blob」（即時預覽用）
// 或者「已上載去 R2 嘅檔案參照物件」（{__file:true,url,...}，由 S.uploadFile() 產生）。
function setPh(el,val,{contain}={}){
  let src=null;
  if(val instanceof Blob) src=URL.createObjectURL(val);
  else if(S.isFileRef(val)) src=val.url;
  if(src){ el.classList.add('has-img'); if(contain) el.classList.add('contain'); el.style.backgroundImage=`url("${src}")`; }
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
    const save=async f=>{
      if(!okImg(f)) return;
      try{
        const ref=await S.uploadFile(f); const old=await S.get(s.k);
        await S.set(s.k,ref); if(S.isFileRef(old)) S.deleteFile(old);
        toast('已更新：'+s.name); renderImages();
      }catch(err){ console.error(err); toast('上載失敗，請重試'); }
    };
    el.querySelector('input').addEventListener('change',e=>save(e.target.files[0]));
    dropzone(ph,save);
    el.querySelector('.linkbtn')?.addEventListener('click',async()=>{
      const old=await S.get(s.k); await S.del(s.k); if(S.isFileRef(old)) S.deleteFile(old);
      toast('已移除');renderImages();
    });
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
      if(i.dataset.k==='cover'){
        if(!okImg(f)) return;
        try{ const ref=await S.uploadFile(f); await put({cover:ref}); toast('封面已更新'); }
        catch(err){ console.error(err); toast('上載失敗，請重試'); }
      } else {
        if(f.type!=='application/pdf'){toast('請選擇 PDF 檔');return;} if(f.size>30*1024*1024){toast('PDF 超過 30MB');return;}
        try{ const ref=await S.uploadFile(f); await put({pdf:ref,pdfName:f.name}); toast('會訊 PDF 已上載'); }
        catch(err){ console.error(err); toast('上載失敗，請重試'); }
      }
    }));
    dropzone(el.querySelector('.pdfbox'),async f=>{
      if(f.type!=='application/pdf'){toast('請選擇 PDF 檔');return;}
      try{ const ref=await S.uploadFile(f); await put({pdf:ref,pdfName:f.name}); toast('會訊 PDF 已上載'); }
      catch(err){ console.error(err); toast('上載失敗，請重試'); }
    });
    el.querySelectorAll('[data-rm]').forEach(b=>b.addEventListener('click',async()=>{
      const cur=await S.get(key)||{}; const old=cur[b.dataset.rm]; delete cur[b.dataset.rm]; if(b.dataset.rm==='pdf')delete cur.pdfName;
      await S.set(key,cur); if(S.isFileRef(old)) S.deleteFile(old); toast('已移除');renderNews();
    }));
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
let actSel=new Set(), actSelInited=false;
async function renderActs(){
  const l=await loadActs(); const tb=$('actTable').querySelector('tbody');
  actSel = new Set([...actSel].filter(id=>l.some(a=>a.id===id)));
  if(!actSelInited){ l.forEach(a=>actSel.add(a.id)); actSelInited=true; } // 首次載入預設全選，方便直接匯出全部活動
  tb.innerHTML=l.map((a,i)=>`<tr>
    <td><input type="checkbox" data-sel="${a.id}" ${actSel.has(a.id)?'checked':''} aria-label="選取「${a.title}」作匯出"></td>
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
  tb.querySelectorAll('[data-sel]').forEach(cb=>cb.addEventListener('change',()=>{
    if(cb.checked) actSel.add(cb.dataset.sel); else actSel.delete(cb.dataset.sel);
    updSelCount();
  }));
  $('actSelAll').checked = l.length>0 && actSel.size===l.length;
  updSelCount();
}
function updSelCount(){ $('actSelCount').textContent = `已選 ${actSel.size} 個活動`; }
$('actSelAll').addEventListener('change',async e=>{
  const l=await loadActs();
  if(e.target.checked) l.forEach(a=>actSel.add(a.id)); else actSel.clear();
  renderActs();
});
let editing=null, pendingPhoto;
const F=$('actForm');
async function openForm(i){
  const l=await loadActs();
  const blank={id:'K'+String(l.length+1).padStart(2,'0'),actNo:'',title:'',titleEn:'',cat:'興趣班',month:'10月',age:'',who:'',ages:[],date:'',time:'',place:'觀塘樂Teen會',meetPlace:'',content:'',fee:'',feeMember:'',feeNonMember:'',feeDiscountLabel:'',feeDiscount:'',feeNote:'',staff:'',note:'',quota:10,left:10,status:'soon',desc:''};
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
function updPhoto(){ setPh($('fPhoto'),pendingPhoto); $('fPhotoDel').hidden=!(pendingPhoto instanceof Blob || S.isFileRef(pendingPhoto)); }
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
  if(!a.fee){
    const parts=[];
    if(a.feeMember) parts.push('會員 '+a.feeMember);
    if(a.feeNonMember) parts.push('非會員 '+a.feeNonMember);
    if(a.feeDiscount) parts.push((a.feeDiscountLabel||'優惠')+' '+a.feeDiscount);
    a.fee = parts.join('／') + (a.feeNote?'（'+a.feeNote+'）':'');
  }
  if(pendingPhoto instanceof Blob){
    try{ a.photo = await S.uploadFile(pendingPhoto); }
    catch(err){ console.error(err); toast('相片上載失敗，請重試'); return; }
  } else if(S.isFileRef(pendingPhoto)){
    a.photo = pendingPhoto;
  } else { delete a.photo; }
  delete a.photoUrl;
  if(editing==null){ l.push(a); actSel.add(a.id); } else l[editing]=a;
  await saveActs(l); closeForm(); toast('已儲存「'+a.title+'」'); renderActs();
});
$('addAct').addEventListener('click',()=>openForm(null));

/* ---------- 匯入活動資料（.docx） ---------- */
// 解析 Word 表格（活動資料表），每個 <w:tbl> 視為一個活動。
// 表格列格式：第一格為中文標籤（例：「活動名稱：」），其後合併格為內容；
// 「Activity Name:」列取英文名稱；「收費」列較特別，可能拆成多格（會員／非會員／優惠）。
const W_NS='http://schemas.openxmlformats.org/wordprocessingml/2006/main';
function xmlCellText(tc){
  // 取一個 <w:tc> 內所有 <w:t> 文字，段落之間用換行分隔
  const paras = tc.getElementsByTagNameNS(W_NS,'p');
  const lines=[];
  for(const p of paras){
    const ts = p.getElementsByTagNameNS(W_NS,'t');
    let line=''; for(const t of ts) line+=t.textContent;
    lines.push(line);
  }
  return lines.join('\n').replace(/\s+$/,'').trim();
}
function stripColon(s){ return (s||'').replace(/[：:]\s*$/,'').trim(); }
function parseActTable(tbl){
  const rows=[...tbl.getElementsByTagNameNS(W_NS,'tr')];
  const a={id:'',actNo:'',title:'',titleEn:'',desc:'',date:'',time:'',place:'',meetPlace:'',content:'',who:'',age:'',
    quota:10,left:10,fee:'',feeMember:'',feeNonMember:'',feeDiscountLabel:'',feeDiscount:'',feeNote:'',staff:'',note:'',
    cat:'興趣班',month:'',status:'soon',ages:['p3-4','p5-6']};
  let quotaFound=false;
  for(const tr of rows){
    const tcs=[...tr.getElementsByTagNameNS(W_NS,'tc')];
    if(!tcs.length) continue;
    const label = stripColon(xmlCellText(tcs[0]));
    // 找第一個「非空且與標籤不同」的格作為值（因合併格會重複同一段落於多個 <w:tc>）
    let value='';
    for(let i=1;i<tcs.length;i++){ const v=xmlCellText(tcs[i]); if(v){ value=v; break; } }
    if(!label) continue;
    if(/^活動編號/.test(label)) a.actNo=value;
    else if(/^Activity Name/i.test(label)) a.titleEn=value;
    else if(/^活動名稱/.test(label)) a.title=value;
    else if(/^活動簡介/.test(label)) a.desc=value;
    else if(/^日期/.test(label)) a.date=value;
    else if(/^時間/.test(label)) a.time=value;
    else if(/^集散地點/.test(label)) a.meetPlace=value;
    else if(/^活動地點/.test(label)) a.place=value;
    else if(/^內容/.test(label)) a.content=value;
    else if(/^對象/.test(label)){ a.who=value; a.age=value; }
    else if(/^名額/.test(label)){ quotaFound=true; const n=parseInt(String(value).replace(/[^\d]/g,''),10); if(n){a.quota=n;a.left=n;} }
    else if(/^收費/.test(label)){
      a.feeNote = label.replace(/^收費[：:]?/,'').trim();
      // 收費列可能全部塞在 value（單格），或拆成多個 tc：會員：/$xx/非會員：/$xx/優惠：/$xx
      if(tcs.length>3){
        for(let i=1;i<tcs.length-1;i+=2){
          const k=stripColon(xmlCellText(tcs[i])), v=xmlCellText(tcs[i+1]);
          if(!k) continue;
          if(/會員/.test(k) && !/非會員/.test(k)) a.feeMember=v;
          else if(/非會員/.test(k)) a.feeNonMember=v;
          else { a.feeDiscountLabel=k; a.feeDiscount=v; }
        }
      } else if(value) a.fee=value;
    }
    else if(/^負責社工/.test(label)) a.staff=value;
    else if(/^備註/.test(label)) a.note=value;
  }
  if(!a.fee){
    const parts=[];
    if(a.feeMember) parts.push('會員 '+a.feeMember);
    if(a.feeNonMember) parts.push('非會員 '+a.feeNonMember);
    if(a.feeDiscount) parts.push((a.feeDiscountLabel||'優惠')+' '+a.feeDiscount);
    a.fee = parts.join('／') + (a.feeNote?'（'+a.feeNote+'）':'');
  }
  if(!quotaFound){ a.quota=10; a.left=10; }
  if(!a.month && a.date){
    // 日期格式例：「24/7-14/8/2026」（DD/M-DD/M/YYYY），逐個 D/M 組合抽取月份數字
    const months=[...a.date.matchAll(/(\d{1,2})\/(\d{1,2})(?=[^\d]|$)/g)].map(m=>+m[2]);
    if(months.length>=2 && months[0]!==months[months.length-1]) a.month=months[0]+'-'+months[months.length-1]+'月';
    else if(months.length) a.month=months[0]+'月';
  }
  return a.title ? a : null;
}
async function parseDocxActivities(file){
  const zip = await JSZip.loadAsync(file);
  const entry = zip.file('word/document.xml');
  if(!entry) throw new Error('not a docx');
  const xmlText = await entry.async('text');
  const doc = new DOMParser().parseFromString(xmlText,'application/xml');
  if(doc.querySelector('parsererror')) throw new Error('xml parse error');
  const tables = [...doc.getElementsByTagNameNS(W_NS,'tbl')];
  const acts=[];
  for(const tbl of tables){ const a=parseActTable(tbl); if(a) acts.push(a); }
  return acts;
}
$('importActsDocx').addEventListener('change', async e=>{
  const f=e.target.files[0]; e.target.value='';
  if(!f) return;
  if(!/\.docx$/i.test(f.name)){ toast('請選擇 .docx 檔'); return; }
  try{
    const parsed = await parseDocxActivities(f);
    if(!parsed.length){ toast('喺檔案內搵唔到活動資料表格，請檢查格式'); return; }
    if(!confirm(`喺檔案中搵到 ${parsed.length} 個活動，是否加入活動列表？（可匯入後再逐個檢查、編輯）`)) return;
    const l = await loadActs();
    let n = l.length;
    for(const a of parsed){ n++; a.id='K'+String(n).padStart(2,'0'); l.push(a); actSel.add(a.id); }
    await saveActs(l);
    toast(`已匯入 ${parsed.length} 個活動，請檢查並補充相片／狀態`);
    renderActs();
  }catch(err){
    console.error(err);
    toast('匯入失敗，請確認檔案為 Word (.docx) 活動資料表格');
  }
});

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
      try{
        const ref=await S.uploadFile(f);
        const cur=await loadGallery(); const old=cur[i].photo; cur[i].photo=ref; await saveGallery(cur);
        if(S.isFileRef(old)) S.deleteFile(old);
        toast('相片已上載'); renderGallery();
      }catch(err){ console.error(err); toast('上載失敗，請重試'); }
    });
    el.querySelector('[data-rmph]')?.addEventListener('click',async()=>{
      const cur=await loadGallery(); const old=cur[i].photo; delete cur[i].photo; await saveGallery(cur);
      if(S.isFileRef(old)) S.deleteFile(old); toast('相片已移除'); renderGallery();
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
      try{
        const ref=await S.uploadFile(f);
        const cur=await loadTopics(); const old=cur[i].photo; cur[i].photo=ref; await saveTopics(cur);
        if(S.isFileRef(old)) S.deleteFile(old);
        toast('相片已上載'); renderTopics();
      }catch(err){ console.error(err); toast('上載失敗，請重試'); }
    });
    el.querySelector('[data-rmph]')?.addEventListener('click',async()=>{
      const cur=await loadTopics(); const old=cur[i].photo; delete cur[i].photo; await saveTopics(cur);
      if(S.isFileRef(old)) S.deleteFile(old); toast('相片已移除'); renderTopics();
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

/* ---------- 匯出可列印通訊 ---------- */
// 將已選取嘅活動（連同相片）產生一份可直接列印／儲存 PDF 嘅版面，每個活動一頁，
// 排版參考中心慣用嘅活動資料表格（相片＋雙語名稱＋簡介＋內容＋日期時間地點等資料表）。
function esc(s){ return String(s??'').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;'); }
function nl2br(s){ return esc(s).replace(/\n/g,'<br>'); }
function actPrintPage(a, photoSrc){
  const feeRows = (a.feeMember||a.feeNonMember||a.feeDiscount) ? `
    <tr><th>收費</th><td>
      <div class="pp-fee">
        ${a.feeMember?`<div class="pp-fee-c"><b>${esc(a.feeMember)}</b><span>會員</span></div>`:''}
        ${a.feeNonMember?`<div class="pp-fee-c"><b>${esc(a.feeNonMember)}</b><span>非會員</span></div>`:''}
        ${a.feeDiscount?`<div class="pp-fee-c"><b>${esc(a.feeDiscount)}</b><span>${esc(a.feeDiscountLabel||'優惠')}</span></div>`:''}
      </div>
      ${a.feeNote?`<div class="pp-fee-note">${esc(a.feeNote)}</div>`:''}
    </td></tr>` : `<tr><th>收費</th><td>${esc(a.fee||'')}</td></tr>`;
  return `
  <section class="pp-page">
    <div class="pp-photo ${photoSrc?'':'pp-photo-empty'}" ${photoSrc?`style="background-image:url('${photoSrc}')"`:''}>${photoSrc?'':'未有相片'}</div>
    <h1 class="pp-title">${esc(a.title)}${a.titleEn?`<span class="pp-titleen">${esc(a.titleEn)}</span>`:''}</h1>
    ${a.desc?`<p class="pp-desc">${nl2br(a.desc)}</p>`:''}
    <table class="pp-table">
      ${a.actNo?`<tr><th>活動編號</th><td>${esc(a.actNo)}</td></tr>`:''}
      <tr><th>日期</th><td>${esc(a.date)}</td></tr>
      <tr><th>時間</th><td>${esc(a.time)}</td></tr>
      <tr><th>活動地點</th><td>${esc(a.place)}</td></tr>
      ${a.meetPlace && a.meetPlace!==a.place?`<tr><th>集散地點</th><td>${esc(a.meetPlace)}</td></tr>`:''}
      ${a.content?`<tr><th>內容</th><td>${nl2br(a.content)}</td></tr>`:''}
      <tr><th>對象</th><td>${esc(a.who||a.age)}</td></tr>
      <tr><th>名額</th><td>${esc(a.quota)} 名</td></tr>
      ${feeRows}
      ${a.staff?`<tr><th>負責社工</th><td>${esc(a.staff)}</td></tr>`:''}
      ${a.note?`<tr><th>備註</th><td>${nl2br(a.note)}</td></tr>`:''}
    </table>
  </section>`;
}
async function exportActivitiesPrint(){
  const l = await loadActs();
  const list = l.filter(a=>actSel.has(a.id));
  if(!list.length){ toast('請先勾選最少一個活動'); return; }
  const pages=[];
  for(const a of list){
    // 相片已存於 Cloudflare R2（/api/file/...），新分頁嘅 document.write() 需要絕對網址先讀得到
    const photoSrc = S.isFileRef(a.photo) ? (location.origin + a.photo.url) : '';
    pages.push(actPrintPage(a, photoSrc));
  }
  const html = `<!DOCTYPE html><html lang="zh-Hant-HK"><head><meta charset="UTF-8">
<title>童心童玩活動通訊 · 列印版</title>
<link href="https://fonts.googleapis.com/css2?family=Noto+Sans+TC:wght@400;500;700;900&display=swap" rel="stylesheet">
<style>
  @page{ size:A4; margin:14mm; }
  *{box-sizing:border-box}
  body{font-family:'Noto Sans TC',sans-serif;color:#1f2937;margin:0;background:#f6f3ee}
  .pp-page{background:#fff;max-width:720px;margin:0 auto 24px;padding:28px;border-radius:12px;box-shadow:0 1px 4px rgba(0,0,0,.12);page-break-after:always}
  .pp-page:last-child{page-break-after:auto}
  .pp-photo{width:100%;aspect-ratio:16/9;border-radius:10px;background-size:cover;background-position:center;background-color:#f3f0e8;display:flex;align-items:center;justify-content:center;color:#9ca3af;font-weight:700;margin-bottom:18px}
  .pp-photo-empty{border:2px dashed #d6d0c2}
  .pp-title{font-size:26px;font-weight:900;margin:0 0 4px;line-height:1.3}
  .pp-titleen{display:block;font-size:15px;font-weight:600;color:#6b7280;font-style:italic;margin-top:4px}
  .pp-desc{margin:0 0 16px;font-size:14px;line-height:1.7;color:#374151}
  .pp-table{width:100%;border-collapse:collapse;font-size:14px}
  .pp-table th,.pp-table td{border:1px solid #e5e0d4;padding:9px 12px;text-align:left;vertical-align:top}
  .pp-table th{width:110px;background:#faf7f0;font-weight:700;color:#57534e;white-space:nowrap}
  .pp-table td{white-space:pre-line}
  .pp-fee{display:flex;gap:16px;flex-wrap:wrap}
  .pp-fee-c b{display:block;font-size:18px;color:#b45309}
  .pp-fee-c span{font-size:12px;color:#6b7280}
  .pp-fee-note{margin-top:6px;font-size:12px;color:#6b7280}
  @media print{ body{background:#fff} .pp-page{box-shadow:none;margin:0;border-radius:0;max-width:none} }
</style></head><body>
${pages.join('\n')}
</body></html>`;
  const w = window.open('', '_blank');
  if(!w){ toast('瀏覽器阻止咗開新分頁，請允許彈出視窗後再試'); return; }
  w.document.open(); w.document.write(html); w.document.close();
  w.onload = ()=>{ w.focus(); w.print(); };
  // 部分瀏覽器 onload 唔會再觸發（document.write 後），加一個備用計時器
  setTimeout(()=>{ try{ w.focus(); w.print(); }catch(_){} }, 400);
}
$('exportPrint').addEventListener('click', exportActivitiesPrint);

/* ---------- 備份及還原（同時支援舊版 IndexedDB 備份「一鍵升級搬遷」） ---------- */
// D1／R2 版：kv 內嘅值已經係 JSON-safe（相片／PDF 只帶 R2 網址字串），
// 匯出唔再需要好似舊版咁將 Blob 轉做 base64，原樣輸出即可。
async function pack(v){ return v; }
// 匯入相容兩種備份格式：
// (a) 新版備份：相片／PDF 欄位係 {__file:true,url,...} 參照物件 → 原樣寫入
// (b) 舊版（遷移前，IndexedDB 版）備份：相片／PDF 欄位係 {__blob:"data:...;base64,…"}
//     → 自動將 base64 轉做檔案並上載去 R2，換成新嘅 {__file,url} 參照物件，
//       等舊版瀏覽器本機資料可以一次性搬去新嘅 D1／R2 雲端儲存
const unb64=async s=>(await fetch(s)).blob();
async function unpack(v){
  if(v && v.__blob){ const blob=await unb64(v.__blob); return await S.uploadFile(new File([blob], v.name||'file', {type:blob.type||'application/octet-stream'})); }
  if(v && v.__file) return v;
  if(Array.isArray(v)) return Promise.all(v.map(unpack));
  if(v&&typeof v==='object'){ const o={}; for(const k in v) o[k]=await unpack(v[k]); return o; }
  return v;
}
$('exportBtn').addEventListener('click',async()=>{
  const out={};for(const k of await S.keys()) out[k]=await pack(await S.get(k));
  const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify({kt:1,data:out})],{type:'application/json'}));
  a.download='觀塘樂Teen會-網站內容備份.json';a.click();toast('已匯出');
});
$('importFile').addEventListener('change',async e=>{
  const f=e.target.files[0]; if(!f) return;
  try{
    const j=JSON.parse(await f.text()); if(!j.kt) throw 0;
    if(!confirm('匯入會覆蓋現有內容，確定？（如匯入舊版備份檔，入面嘅相片／PDF 會自動上載到雲端儲存，數量較多時可能需要一段時間，請耐心等候，匯入完成前請勿關閉此頁面）')) return;
    toast('匯入中，請稍候…');
    for(const k of await S.keys()) await S.del(k);
    for(const k in j.data) await S.set(k, await unpack(j.data[k]));
    toast('已匯入');
    renderImages(); renderNews(); renderActs(); renderGallery(); renderTopics(); renderKidsPeriod(); renderFormUrl(); renderHero(); renderMap();
  }catch(err){ console.error(err); toast('檔案格式不正確或匯入失敗'); }
  e.target.value='';
});
$('resetAll').addEventListener('click',async()=>{
  if(!confirm('清除所有上載內容，回復示範資料？')) return;
  for(const k of await S.keys()) await S.del(k);
  toast('已還原預設');
  renderImages(); renderNews(); renderActs(); renderGallery(); renderTopics(); renderKidsPeriod(); renderFormUrl(); renderHero(); renderMap();
});

if(sessionStorage.getItem('kt-admin')==='1') enter();
})();
