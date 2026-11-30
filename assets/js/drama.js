
const DATA = "../data/drama.json";
const $ = (selector) => document.querySelector(selector);

let db = null;
let active = 0;

const esc = (value) =>
  String(value ?? "").replace(/[&<>"']/g, (char) => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;"
  }[char]));

function renderList() {
  $("#episodeList").innerHTML = db.episodes.map((episode, index) => `
    <button
      class="episode-item ${index === active ? "active" : ""}"
      data-index="${index}"
      aria-pressed="${index === active}"
      type="button"
    >
      <span class="episode-thumb">${String(index + 1).padStart(2, "0")}</span>
      <span>
        <b>${esc(episode.title)}</b>
        <small>${esc((episode.tags || []).join(" · "))}</small>
      </span>
      <span class="arrow">›</span>
    </button>
  `).join("");
}

function renderNavigation() {
  const previous = $("#prevEpisode");
  const next = $("#nextEpisode");

  previous.disabled = active === 0;
  next.disabled = active === db.episodes.length - 1;

  previous.setAttribute("aria-label", "上一集");
  next.setAttribute("aria-label", "下一集");
}

function renderPlayer() {
  const episode = db.episodes[active];

  $("#viewerCode").textContent = episode.code || "";
  $("#viewerTitle").textContent = episode.title || "";
  $("#viewerDescription").textContent = episode.description || "";
  $("#viewerHook").textContent = episode.social_caption_hook || "";
  $("#viewerTakeaway").textContent = episode.learning_takeaway || "";

  $("#viewerTags").innerHTML = (episode.tags || [])
    .map(tag => `<span>${esc(tag)}</span>`)
    .join("");

  const stage = $("#videoStage");

  // 每次切換集數，先停止並清除上一集影片
  stage.innerHTML = "";

  if (episode.video_url && episode.video_url.trim()) {
    const videoURL = new URL(
      episode.video_url.trim(),
      document.baseURI
    ).href;

    if (/\.(mp4|webm|ogg)(\?.*)?$/i.test(videoURL)) {
      const video = document.createElement("video");
      video.controls = true;
      video.playsInline = true;
      video.preload = "metadata";

      if (episode.poster_url) {
        video.poster = new URL(
          episode.poster_url,
          document.baseURI
        ).href;
      }

      const source = document.createElement("source");
      source.src = videoURL;
      source.type = videoURL.toLowerCase().includes(".webm")
        ? "video/webm"
        : videoURL.toLowerCase().includes(".ogg")
          ? "video/ogg"
          : "video/mp4";

      video.appendChild(source);
      video.appendChild(
        document.createTextNode("你的瀏覽器不支援影片播放。")
      );

      stage.appendChild(video);
    } else {
      const iframe = document.createElement("iframe");
      iframe.src = videoURL;
      iframe.title = episode.title || "短劇影片";
      iframe.allow =
        "accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share";
      iframe.allowFullscreen = true;
      iframe.loading = "lazy";

      stage.appendChild(iframe);
    }
  } else {
    stage.innerHTML = `
      <div class="video-placeholder">
        <div class="play-button">▶</div>
        <b>正式影片即將上架</b>
        <small>影片素材完成後，將於此處播放</small>
        <span class="ratio-label">VERTICAL VIDEO · 9:16</span>
      </div>
    `;
  }

  const faqIds = episode.related_faq_ids || [];
  const careIds = episode.related_care_lesson_ids || [];

  $("#faqLink").href = faqIds.length
    ? "../pages/faq.html#" + encodeURIComponent(faqIds[0])
    : "../pages/faq.html";

  $("#careLink").href = careIds.length
    ? "../pages/care-guide.html#" + encodeURIComponent(careIds[0])
    : "../pages/care-guide.html";

  renderList();
  renderNavigation();
}

function goEpisode(index) {
  if (!db || index < 0 || index >= db.episodes.length) return;

  active = index;
  renderPlayer();
}

async function init() {
  try {
    const response = await fetch(DATA);

    if (!response.ok) {
      throw new Error("無法載入 drama.json");
    }

    db = await response.json();

    $("#disclaimerText").textContent =
      db.intro?.disclaimer || "";

    // 左側集數清單
    $("#episodeList").addEventListener("click", (event) => {
      const button = event.target.closest("[data-index]");
      if (!button) return;

      goEpisode(Number(button.dataset.index));
    });

    // 上一集、下一集按鈕
    $("#prevEpisode").addEventListener("click", () => {
      goEpisode(active - 1);
    });

    $("#nextEpisode").addEventListener("click", () => {
      goEpisode(active + 1);
    });

    renderPlayer();

  } catch (error) {
    console.error("短劇載入錯誤：", error);
    $("#viewer").innerHTML = `
      <p>短劇資料暫時無法載入，請確認 data/drama.json 路徑。</p>
    `;
  }
}

// 大字模式
$("#largeText").addEventListener("click", () => {
  const enabled =
    !document.documentElement.classList.contains("large-text");

  document.documentElement.classList.toggle("large-text", enabled);

  $("#largeText").setAttribute("aria-pressed", String(enabled));
  $("#largeText").textContent = enabled
    ? "Aa 關閉大字模式"
    : "Aa 大字模式";

  try {
    localStorage.setItem(
      "alwaysCheckDramaLarge",
      enabled ? "on" : "off"
    );
  } catch (error) {}
});

// 載入已儲存的大字模式
try {
  const enabled =
    localStorage.getItem("alwaysCheckDramaLarge") === "on";

  document.documentElement.classList.toggle("large-text", enabled);
  $("#largeText").setAttribute("aria-pressed", String(enabled));
  $("#largeText").textContent = enabled
    ? "Aa 關閉大字模式"
    : "Aa 大字模式";
} catch (error) {}

init();
