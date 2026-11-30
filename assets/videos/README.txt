《總監不能倒》影片放置說明

建議將五支直式 MP4 影片命名為：
ep01.mp4
ep02.mp4
ep03.mp4
ep04.mp4
ep05.mp4

放入此資料夾後，編輯 data/drama.json 中對應集數的 video_url：
"video_url": "../assets/videos/ep01.mp4"

每支影片均使用 9:16 直式比例。建議先壓縮影片，避免單檔過大。
如果影片檔案很大，建議使用可嵌入播放的影片託管服務，將嵌入網址填入 video_url，而不是直接把大型影片放進 GitHub repository。
