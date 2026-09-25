// 共用頁首／頁尾注入（原型用）
(function(){
  const page = document.body.dataset.page || '';
  const YOUTH_URL = 'https://14e1204a-5a66-48ec-bbde-62ea8383b260.vip.gensparksite.com/';
  const nav = [
    ['/','選擇活動','entry'],
    ['/kids','童心童玩 · 兒童及家庭','kids'],
    [YOUTH_URL,'青嵐紙 · 青年活動','youth'],
    [YOUTH_URL+'about.html#membership','會員制度','member'],
  ];
  const hdr = document.getElementById('hdr');
  if (hdr) {
    hdr.outerHTML = `
    <div class="proto-bar">網站原型 · 活動內容為<b>示範資料</b>，正式上線前請以中心確認之日期、費用及名額替換</div>
    <header class="hdr"><div class="wrap">
      <a class="logo" href="/" aria-label="觀塘樂Teen會 首頁">
        <img class="logo-img" src="/static/assets/logo.png" alt="樂Teen會@觀塘">
        <span class="logo-txt"><small>香港基督教服務處</small></span>
      </a>
      <button class="nav-toggle" aria-label="開啟選單" aria-expanded="false" onclick="const n=document.querySelector('.nav');n.classList.toggle('open');this.setAttribute('aria-expanded',n.classList.contains('open'))"><i class="fa-solid fa-bars"></i></button>
      <nav class="nav" aria-label="主選單">
        ${nav.map(([h,t,k])=>`<a href="${h}" ${h.startsWith('http')?'target="_blank" rel="noopener"':''} class="${k===page?'on':''}">${t}</a>`).join('')}
      </nav>
    </div></header>`;
  }
  const ftr = document.getElementById('ftr');
  if (ftr) {
    ftr.outerHTML = `
    <footer class="ftr"><div class="wrap">
      <div class="grid">
        <div>
          <div class="ftr-logo"><img src="/static/assets/logo.png" alt="樂Teen會@觀塘"></div>
          <ul>
            <li><i class="fa-solid fa-location-dot"></i>九龍觀塘安達邨孝達樓地下</li>
            <li><i class="fa-solid fa-phone"></i><a href="tel:23426156">2342 6156</a></li>
            <li><i class="fa-solid fa-fax"></i>2790 8955（傳真）</li>
            <li><i class="fa-solid fa-envelope"></i><a href="mailto:kthtc@hkcs.org">kthtc@hkcs.org</a></li>
          </ul>
        </div>
        <div>
          <h4>開放時間</h4>
          <dl class="hours">
            <dt>一</dt><dd>2–6pm</dd>
            <dt>二、五</dt><dd>9am–1pm · 2–6pm · 7–10pm</dd>
            <dt>三、四</dt><dd>2–6pm · 7–10pm</dd>
            <dt>六</dt><dd>10am–1pm · 2–6pm</dd>
            <dt>日及公眾假期</dt><dd>休息</dd>
          </dl>
        </div>
        <div>
          <h4>會訊下載</h4>
          <ul>
            <li><i class="fa-solid fa-file-pdf"></i><a data-nl="kids" href="#">《童心童玩》2026年10月至2027年1月號</a></li>
            <li><i class="fa-solid fa-file-pdf"></i><a data-nl="youth" href="#">《青嵐紙》YouTHINK 2026年10月至2027年1月號</a></li>
          </ul>
          <p style="margin:16px 0 0"><a href="/admin" style="color:#9ca3af;font-size:13px"><i class="fa-solid fa-lock"></i> 職員後台</a></p>
        </div>
      </div>
      <div class="copy">© 香港基督教服務處 觀塘樂Teen會 · 慈善團體免稅檔案號碼：91/469</div>
    </div></footer>`;
  }
  window.KT_YOUTH_URL = YOUTH_URL;
  // 載入後台內容
  if (window.KTStore) {
    KTStore.applyImages();
    ['kids','youth'].forEach(async w=>{
      const n=await KTStore.getNewsletter(w);
      document.querySelectorAll(`[data-nl="${w}"]`).forEach(a=>{
        a.textContent = n.title+' '+n.period;
        if(n.pdfUrl){ a.href=n.pdfUrl; a.target='_blank'; a.rel='noopener'; if(n.pdfName) a.download=n.pdfName; }
        else a.addEventListener('click',e=>{e.preventDefault();alert('會訊 PDF 尚未上載（可於職員後台上載）');});
      });
    });
  }
})();
