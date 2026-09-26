// 示範活動資料 — 正式上線前請於職員後台核實／替換為中心最新確認之資料
// 下面 K01、K02 為透過職員後台「匯入活動資料（.docx）」功能，從中心活動資料表格（例：P.18 兒童啟發-運動篇）
// 匯入嘅第一批真實活動內容，示範新增後嘅資料結構（雙語名稱、集散地點、內容、收費明細、負責社工、備註等）。
// 報名／候補統一使用職員後台「點樣報名／立即報名」面板設定嘅 Microsoft Forms 連結（KTStore.getFormUrl()），不再逐個活動個別上載
window.KIDS_ACTIVITIES = [
  { id:'K01', actNo:'', title:'排球魂之勇氣與汗水系列', titleEn:'Volleyball and courage', cat:'興趣班', age:'9–12 歲', ages:['p3-4','p5-6'], month:'7-8月',
    date:'24/7-14/8/2026（逢星期五）(4節)', time:'下午2:30–下午5:30', place:'安達邨辦事處（安達邨孝達樓地下）', meetPlace:'',
    fee:'會員 $200／非會員 $250／優惠 $160（每位計）', feeNote:'每位計', feeMember:'$200', feeNonMember:'$250', feeDiscountLabel:'優惠', feeDiscount:'$160',
    quota:10, left:10, status:'soon', who:'9至12歲兒童', staff:'戴天娜（Tina）', note:'請穿着運動服飾。',
    content:'透過排球練習，學習失敗與人溝通的技巧及團隊合作',
    desc:'害怕受傷、害怕失敗，而排球場正是練習韌性的最佳場地。活動旨在透過專業的排球基礎訓練，重塑參加者對「困難」的看法以及學習不放棄，在過程展現堅毅與勤奮。' },
  { id:'K02', actNo:'', title:'冰極花式失敗實驗室', titleEn:'Ice skating laboratory', cat:'興趣班', age:'9–12 歲', ages:['p3-4','p5-6'], month:'7-8月',
    date:'10/7-28/8/2026（逢星期五）(8節)', time:'上午9:30–上午11:30', place:'九龍灣宏照道38號企業廣場5期 MegaBox 10樓', meetPlace:'九龍灣宏照道38號企業廣場5期 MegaBox 10樓',
    fee:'會員 $150／非會員 $200／優惠 $120', feeNote:'', feeMember:'$150', feeNonMember:'$200', feeDiscountLabel:'優惠', feeDiscount:'$120',
    quota:10, left:10, status:'soon', who:'9至12歲兒童', staff:'戴天娜（Tina）', note:'時段完結後可於溜冰場繼續練習，費用已包括門票費用。',
    content:'1. 學習溜冰基本功\n2. 重新定義「失敗」，學習面對失敗的勇氣',
    desc:'學溜冰先要學習跌倒，所以更要有「跌倒後站起來」的勇氣。溜冰，就是最好的性格鍛鍊場。透過冰上基本功訓練，一起重新定義「失敗」，失敗不是終點，而是將挫折轉化為進步的動力。' },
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
