# 透析如虎口｜整合網站 v2.1

## 已整合模組
- `index.html`：首頁
- `pages/care-guide.html`：居家照護指南
- `pages/faq.html`：FAQ
- `pages/drama.html`：AI 短劇專區
- `pages/quiz.html`：大家來找碴互動測驗
- `pages/feedback.html`：回饋與提問（等待 Google Forms embed URL）
- `data/`：FAQ、照護指南、短劇、測驗 JSON
- `assets/css/`、`assets/js/`：各模組獨立樣式與程式
- `assets/images/tiger-logo.png`：全站品牌 Logo
- `assets/images/find-fault/`：四題「大家來找碴」情境圖片
- `assets/videos/`：五集直式短劇影片（待加入）

首頁學習入口順序已調整為：居家照護指南 → FAQ → AI 短劇 → 互動測驗。
各模組仍保留獨立 CSS/JS，避免不同功能樣式互相污染。

## 本機預覽
在此資料夾根目錄執行：
```bash
python -m http.server 8000
```
開啟 `http://localhost:8000`。

## GitHub Pages 部署
1. 將整個資料夾內容上傳至 GitHub repository 根目錄。
2. Repository → Settings → Pages。
3. Source 選 `Deploy from a branch`，Branch 選 `main`，資料夾選 `/ (root)`。
4. 儲存後等待部署完成，使用 GitHub Pages 提供的網址開啟。

## Google 表單
目前 `pages/feedback.html` 是表單嵌入 placeholder。請依 `GOOGLE-FORM-GUIDE.md` 建立 Google Form，複製 `<>` 嵌入網址，取代頁面 placeholder 的 iframe src。

## 重要：正式公開前審核
測驗題庫與居家照護操作內容必須由腎臟科醫師及專業腹膜透析護理師逐項審核。所有尚未核定的內容不可視為正式醫療指引。回饋表單請關閉電子郵件收集並提醒使用者勿填個資或病歷資訊。

## 大家來找碴｜新增四組情境
- 題目圖片放在 `assets/images/find-fault/`。
- 解答已整合於 `pages/quiz.html`，按下「我找好了，看解析」即可展開。
- 原有八題知識選擇題保留在情境找碴區下方，作為延伸練習。
- 第一題的五組答案依提供的解答文件整理；其他三題依提供的文字內容整合。
- 圖像為錯誤情境觀察練習，不是標準操作示範；公開前請由腹膜透析護理師確認。

## 《總監不能倒》五集短劇｜加入影片
影片頁面與五集劇情介紹已完成，實際影片尚待加入。影片建議使用 9:16 直式 MP4：
1. 將五支影片命名為 `ep01.mp4` 至 `ep05.mp4`。
2. 上傳到 `assets/videos/` 資料夾。
3. 開啟 `data/drama.json`，找到每一集的 `video_url`。
4. 例如第一集改成：`"video_url": "../assets/videos/ep01.mp4"`。
5. 儲存並 Commit，重新整理網站即可播放。

若影片檔案過大，不建議直接放進 GitHub repository；可改用支援嵌入播放的影片託管服務，並將「嵌入網址」填入對應集數的 `video_url`。一般 Facebook 貼文分享網址不一定能直接嵌入播放器，請使用平台提供的嵌入網址。

## 回饋表單
`pages/feedback.html` 已嵌入 Google Forms。若日後更換表單，替換該頁 iframe 的 `src` 即可。
