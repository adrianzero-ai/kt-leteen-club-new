// 示範活動資料 — 正式上線前請全部替換為中心確認之資料
// formUrl：職員後台上載的 Microsoft Forms 報名表連結，前台報名／候補按鈕會直接開啟此連結
window.KIDS_ACTIVITIES = [
  { id:'K01', title:'小小科學家：廚房實驗室', cat:'興趣班', age:'6–8 歲', ages:['p1-2'], month:'10月',
    date:'示範：逢星期六（共4堂）', time:'10:30am–12:00nn', place:'中心活動室', fee:'會員 $80／非會員 $120', quota:12, left:5, status:'open',
    desc:'用廚房常見材料做簡單科學實驗，透過動手觀察培養好奇心和提問能力。', who:'小一至小二學生',
    formUrl:'https://forms.office.com/r/DEMO-K01' },
  { id:'K02', title:'親子桌遊夜', cat:'親子活動', age:'6 歲或以上＋家長', ages:['p1-2','p3-4','p5-6','parent'], month:'10月',
    date:'示範：星期五', time:'7:30pm–9:00pm', place:'中心大堂', fee:'每對親子 $30', quota:10, left:2, status:'few',
    desc:'一家人一齊玩合作型桌遊，練習輪流、溝通與面對輸贏。每位小朋友須最少一位家長陪同。', who:'會員家庭（每家庭最多 3 人）',
    formUrl:'https://forms.office.com/r/DEMO-K02' },
  { id:'K03', title:'功課輔導小組', cat:'學習支援', age:'8–12 歲', ages:['p3-4','p5-6'], month:'10月',
    date:'示範：逢星期二、四', time:'4:00pm–5:30pm', place:'中心溫習室', fee:'全期 $150（可申請減免）', quota:15, left:0, status:'wait',
    desc:'由導師陪同完成功課，並練習溫習方法與時間管理。名額已滿，現接受候補登記。', who:'小三至小六學生',
    formUrl:'' /* 示範：尚未上載候補表單連結，前台會顯示「候補表尚未上載」並提示致電中心 */ },
  { id:'K04', title:'家長講座：同孩子傾好一次偈', cat:'家長講座', age:'家長', ages:['parent'], month:'11月',
    date:'示範：星期六', time:'10:00am–11:30am', place:'中心活動室', fee:'免費', quota:30, left:18, status:'open',
    desc:'由社工分享與孩子溝通的日常技巧：點樣聆聽、點樣回應情緒。講座期間提供兒童託管（需預先登記）。', who:'6–12 歲兒童之家長',
    formUrl:'https://forms.office.com/r/DEMO-K04' },
  { id:'K05', title:'創意手作：聖誕燈籠', cat:'節日活動', age:'6–12 歲', ages:['p1-2','p3-4','p5-6'], month:'12月',
    date:'示範：星期六', time:'2:30pm–4:30pm', place:'中心活動室', fee:'會員 $40／非會員 $60', quota:20, left:0, status:'full',
    desc:'用環保物料製作節日燈籠，完成作品可帶回家。', who:'小一至小六學生',
    formUrl:'' },
  { id:'K06', title:'小小義工隊：探訪長者', cat:'小組', age:'9–12 歲', ages:['p3-4','p5-6'], month:'11月',
    date:'示範：共3次聚會＋1次探訪', time:'2:30pm–4:00pm', place:'中心及區內長者中心', fee:'$20', quota:12, left:7, status:'open',
    desc:'學習與長者溝通、準備小禮物，最後一齊出發探訪，體驗關愛他人。', who:'小三至小六學生，需面見',
    formUrl:'https://forms.office.com/r/DEMO-K06' },
  { id:'K07', title:'親子烹飪：健康小食', cat:'親子活動', age:'6 歲或以上＋家長', ages:['p1-2','p3-4','p5-6','parent'], month:'12月',
    date:'示範：星期六', time:'10:30am–12:30pm', place:'中心廚房', fee:'每對親子 $60', quota:8, left:3, status:'few',
    desc:'親子合作整兩款健康小食，同時認識營養標籤。', who:'會員家庭',
    formUrl:'https://forms.office.com/r/DEMO-K07' },
  { id:'K08', title:'聖誕假期：一日生活營', cat:'節日活動', age:'8–12 歲', ages:['p3-4','p5-6'], month:'12月',
    date:'示範：聖誕假期其中一日', time:'9:30am–5:00pm', place:'戶外營地（集合：中心）', fee:'會員 $180／非會員 $240', quota:25, left:25, status:'soon',
    desc:'團隊遊戲、自然探索與營火分享。詳情及報名日期稍後於會訊公佈。', who:'小三至小六學生',
    formUrl:'' },
  { id:'K09', title:'新年揮春親子工作坊', cat:'親子活動', age:'6 歲或以上＋家長', ages:['p1-2','p3-4','p5-6','parent'], month:'1月',
    date:'示範：星期六', time:'2:30pm–4:00pm', place:'中心活動室', fee:'每對親子 $20', quota:15, left:15, status:'soon',
    desc:'一家人學寫揮春、講新年小故事，作品可帶回家貼。報名日期稍後公佈。', who:'會員家庭',
    formUrl:'' },
];

window.KIDS_STATUS = {
  open:{label:'接受報名', icon:'fa-circle-check', cls:'st-open'},
  few:{label:'名額緊張', icon:'fa-hourglass-half', cls:'st-few'},
  wait:{label:'額滿 · 可候補', icon:'fa-list-ol', cls:'st-wait'},
  full:{label:'已額滿', icon:'fa-ban', cls:'st-full'},
  soon:{label:'即將開放', icon:'fa-clock', cls:'st-few'},
};

window.KIDS_CAT_BADGE = {
  '興趣班':'b-sun', '親子活動':'b-coral', '學習支援':'b-teal', '家長講座':'b-purple', '節日活動':'b-coral', '小組':'b-teal'
};

// 示範「活動回顧」相片（正式上線前請於職員後台上載真實活動相片）
window.KIDS_GALLERY = [
  { id:'G01', title:'小小科學家：廚房實驗室', date:'2026年7月', caption:'小朋友一齊動手做實驗，睇住化學反應發出驚嘆聲。' },
  { id:'G02', title:'親子桌遊夜', date:'2026年6月', caption:'一家人合作挑戰桌遊關卡，笑聲不絕。' },
  { id:'G03', title:'暑期一日生活營', date:'2026年8月', caption:'戶外團隊遊戲同自然探索，建立友誼同自信。' },
  { id:'G04', title:'小小義工隊：探訪長者', date:'2026年5月', caption:'小朋友為長者送上自製小禮物，學習關愛他人。' },
];

// 示範「主題內容」（正式上線前請於職員後台上載／匯入真實文字及相片）
window.KIDS_TOPICS = [
  { id:'T01', title:'情緒管理小貼士',
    body:'小朋友發脾氣時，可以試下「深呼吸三次」再表達感受。家長亦可以用「我明白你而家好嬴喎」開始對話，先接納情緒，再一齊諂解決方法。\n\n如想學習更多親子溝通技巧，歡迎參加我們嘅家長講座。' },
  { id:'T02', title:'暑期活動精選',
    body:'今個暑假我們準備咗多個興趣班同親子活動，包括科學實驗、手工藝同戶外生活營，適合唔同年齡嘅小朋友參加。名額有限，記得留意會訊公佈嘅報名日期。' },
  { id:'T03', title:'社區資源分享',
    body:'觀塘區內有唔少免費或低收費嘅親子好去處，例如公共圖書館嘅故事時間、社區會堂嘅興趣班，歡迎向職員查詢詳情同申請資助。' },
];
