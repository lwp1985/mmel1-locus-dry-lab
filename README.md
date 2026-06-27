# 臻仔成長發展 Dashboard 👶📈

一個**半自動化**嘅嬰幼兒成長發展 dashboard，幫手記錄 + 手動 output 資料。
純前端網頁（HTML / CSS / JavaScript），**唔使裝嘢、唔使 build**，電腦同手機都用到。

## 功能

| 分頁 | 功能 |
|------|------|
| 🏠 總覽 | 自動計年齡（日/週/月）、最新身高體重頭圍 + 百分位、里程碑進度、近 7 日記錄、最近觀察 |
| 📈 生長 | 輸入身高 / 體重 / 頭圍，自動疊 **WHO 男童 P3–P97 參考曲線**，自動計 z-score / percentile |
| 🌱 里程碑 | 大動作 / 精細動作 / 語言 / 社交認知，按月齡自動分類，**早達成會標 ⚡** |
| 📅 每日記錄 | 飲食 / 睡眠 / 大小便 / 其他，按日回顧 |
| 📝 觀察筆記 | 自由文字 + 標籤 + 日期，可按標籤篩選 |
| ⚙️ 設定 | 改個人資料、**匯出 / 匯入 JSON 備份**、清空資料 |

## 「半自動」喺邊？

- 由出生日**自動計年齡**，所有頁面共用。
- 每次入生長數據，**自動計百分位**並疊 WHO 參考線，唔使自己查表。
- 里程碑**按今日月齡自動分**「已達成 / 適齡待達 / 即將到」，早達成自動標記。
- 總覽**自動聚合**最新數據。

## 點樣用

因為用咗 ES modules，要經 http server 開（唔可以直接雙擊 `index.html`）。

### 本機
```bash
cd mmel1-locus-dry-lab
python3 -m http.server 8000
# 瀏覽器開 http://localhost:8000
```

### 放上網（GitHub Pages，免費）
1. Push 呢個 repo。
2. GitHub repo → **Settings → Pages** → Source 揀 `main`（或你嘅分支）的根目錄 `/ (root)`。
3. 等一兩分鐘，用個 `https://<user>.github.io/<repo>/` 連結手機電腦都開到。

## 資料儲存 / 備份

- 平時資料即時存喺**瀏覽器 localStorage**（唔會跟 git，只留喺嗰部機）。
- 想備份 / 跨裝置同步：**設定 → 匯出 JSON**，將檔放入 `data/` commit 入 repo；
  換機時用**匯入 JSON** 還原。
- `data/sample-data.json` 係示範種子資料（首次無 localStorage 時自動載入），
  你可以喺**設定 → 清空所有資料**清走示範資料，再開始記自己嘅。

## 檔案結構

```
index.html              主框架
css/style.css           樣式（手機友好）
js/app.js               主程式：路由 + 總覽 + 生長 + 設定
js/storage.js           localStorage 讀寫 + 匯出/匯入
js/growth.js            年齡計算 + WHO LMS percentile + Chart.js 繪圖
js/milestones.js        里程碑 view
js/dailylog.js          每日記錄 view
js/notes.js             觀察筆記 view
js/data/who-boys.js     WHO 男童 LMS 參考數據（體重/身高/頭圍 0–36 月）
js/data/milestones.js   里程碑定義
data/sample-data.json   示範種子資料
```

## 數據來源 / 注意

- 生長參考線採用 **WHO Child Growth Standards（男童）**。
  `js/data/who-boys.js` 已註明來源，如需百分百精準可用 WHO 官方表覆核 / 取代。
- 里程碑參考 WHO / CDC 兒童發展里程碑，屬一般指標，唔係醫療診斷。
  有任何發展疑問請諮詢兒科醫生。
