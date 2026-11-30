
const $ = (selector) => document.querySelector(selector);

let questionBank = [];
let questions = [];
let index = 0;
let answers = [];

const letters = ["A", "B", "C", "D"];

// Fisher-Yates 隨機排序
function shuffleArray(array) {
  const shuffled = [...array];

  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));

    [shuffled[i], shuffled[j]] = [
      shuffled[j],
      shuffled[i]
    ];
  }

  return shuffled;
}

// 每題選項獨立亂數排列，並重新計算正確答案位置
function prepareQuestions() {
  return shuffleArray(questionBank).map((question) => {
    const shuffledOptions = shuffleArray(
      question.options.map((option, originalIndex) => ({
        text: option,
        isCorrect: originalIndex === question.answer
      }))
    );

    return {
      ...question,
      options: shuffledOptions.map(option => option.text),
      answer: shuffledOptions.findIndex(option => option.isCorrect)
    };
  });
}

// 開始或重新開始測驗
function startQuiz() {
  questions = prepareQuestions();
  index = 0;
  answers = new Array(questions.length);

  render();
}

// HTML 文字安全處理
function escapeHTML(value) {
  return String(value ?? "").replace(/[&<>"']/g, (char) => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;"
  }[char]));
}

// 顯示目前題目
function render() {
  const q = questions[index];
  const chosen = answers[index];

  const done = chosen !== undefined;
  const correct = done && chosen === q.answer;

  $("#quizApp").innerHTML = `
    <div class="quiz-top">
      <span>第 ${index + 1} 題／共 ${questions.length} 題</span>
      <span>${Math.round((index + 1) / questions.length * 100)}% 進度</span>
    </div>

    <div class="progress">
      <span style="width:${((index + 1) / questions.length) * 100}%"></span>
    </div>

    <span class="category">${escapeHTML(q.category)}</span>

    <h2 class="question">${escapeHTML(q.question)}</h2>

    <div class="options">
      ${q.options.map((option, i) => `
        <button
          class="option
            ${done && i === q.answer ? "correct" : ""}
            ${done && i === chosen && !correct ? "wrong" : ""}
            ${done && i === chosen ? "selected" : ""}
          "
          data-option="${i}"
          type="button"
          ${done ? "disabled" : ""}
        >
          <span class="letter">${letters[i]}</span>
          <span>${escapeHTML(option)}</span>
        </button>
      `).join("")}
    </div>

    ${done ? `
      <div class="explanation">
        <strong>${correct ? "答對了！" : "再記住這個觀念就好！"}</strong>
        <p>${escapeHTML(q.explanation)}</p>
      </div>
    ` : ""}

    <div class="actions">
      <button
        class="secondary"
        id="prev"
        type="button"
        ${index === 0 ? "disabled" : ""}
      >
        上一題
      </button>

      <button
        class="primary"
        id="next"
        type="button"
        ${!done ? "disabled" : ""}
      >
        ${index === questions.length - 1 ? "查看結果" : "下一題"}
      </button>
    </div>
  `;

  // 選擇答案
  document.querySelectorAll("[data-option]").forEach(button => {
    button.addEventListener("click", () => {
      if (answers[index] !== undefined) return;

      answers[index] = Number(button.dataset.option);
      render();
    });
  });

  // 上一題
  $("#prev").addEventListener("click", () => {
    if (index > 0) {
      index--;
      render();
    }
  });

  // 下一題
  $("#next").addEventListener("click", () => {
    if (answers[index] === undefined) return;

    if (index < questions.length - 1) {
      index++;
      render();
    } else {
      result();
    }
  });
}

// 顯示測驗結果
function result() {
  const score = answers.filter(
    (answer, i) => answer === questions[i].answer
  ).length;

  const pct = Math.round(score / questions.length * 100);

  $("#quizApp").innerHTML = `
    <div class="result">

      <div class="eyebrow">YOUR LEARNING CHECK</div>

      <div class="score">
        ${score}
        <span style="font-size:1.5rem">
          / ${questions.length}
        </span>
      </div>

      <h2>
        ${
          pct === 100
            ? "太棒了，全部答對！"
            : pct >= 70
              ? "做得不錯，繼續累積觀念！"
              : "謝謝你認真完成練習！"
        }
      </h2>

      <p>
        測驗不是要評斷你會不會照顧，而是幫助你發現
        還有哪些觀念值得再了解。照護操作仍須依透析中心正式訓練進行。
      </p>

      <div class="result-summary">
        <div>
          <strong>${score} / ${questions.length}</strong>
          <span>答對題數</span>
        </div>

        <div>
          <strong>${pct}%</strong>
          <span>正確率</span>
        </div>
      </div>

      <div class="result-actions">
        <button class="primary" id="retry" type="button">
          再練習一次
        </button>

        <a class="secondary" href="../pages/care-guide.html">
          前往居家照護指南
        </a>
      </div>

      <div class="review-list">
        <h3>作答結果與觀念複習</h3>

        ${questions.map((q, i) => {
          const isCorrect = answers[i] === q.answer;

          return `
            <div class="review-item">
              <b>${i + 1}. ${escapeHTML(q.question)}</b>

              <p>
                ${isCorrect
                  ? "✓ 答對"
                  : "✕ 你的答案：" + escapeHTML(q.options[answers[i]])}
              </p>

              <p>
                正確答案：
                ${letters[q.answer]}.
                ${escapeHTML(q.options[q.answer])}
              </p>

              <p>${escapeHTML(q.explanation)}</p>
            </div>
          `;
        }).join("")}
      </div>

    </div>
  `;

  // 重新練習：重新排列題目與選項
  $("#retry").addEventListener("click", () => {
    startQuiz();
  });
}

// 載入題庫
async function init() {
  try {
    const response = await fetch("../data/quiz.json");

    if (!response.ok) {
      throw new Error("無法載入題庫");
    }

    const data = await response.json();

    questionBank = data.questions || [];

    if (questionBank.length !== 10) {
      console.warn(
        `目前題庫共有 ${questionBank.length} 題，預期為 10 題。`
      );
    }

    if (questionBank.length === 0) {
      throw new Error("題庫沒有題目");
    }

    startQuiz();

  } catch (error) {
    console.error("測驗載入錯誤：", error);

    $("#quizApp").innerHTML = `
      <p>
        題目資料載入失敗。請確認 data/quiz.json
        路徑及 JSON 格式。
      </p>
    `;
  }
}

// 大字模式
$("#largeText").addEventListener("click", () => {
  const enabled =
    !document.documentElement.classList.contains("large-text");

  document.documentElement.classList.toggle(
    "large-text",
    enabled
  );

  $("#largeText").setAttribute(
    "aria-pressed",
    String(enabled)
  );

  $("#largeText").textContent = enabled
    ? "Aa 關閉大字模式"
    : "Aa 大字模式";

  try {
    localStorage.setItem(
      "alwaysCheckQuizLarge",
      enabled ? "on" : "off"
    );
  } catch (error) {}
});

// 載入已儲存的大字模式
try {
  const enabled =
    localStorage.getItem("alwaysCheckQuizLarge") === "on";

  document.documentElement.classList.toggle(
    "large-text",
    enabled
  );

  $("#largeText").setAttribute(
    "aria-pressed",
    String(enabled)
  );

  $("#largeText").textContent = enabled
    ? "Aa 關閉大字模式"
    : "Aa 大字模式";

} catch (error) {}

// 情境圖片解析展開功能
document.querySelectorAll("[data-reveal]").forEach(button => {
  button.addEventListener("click", () => {
    const panel = document.getElementById(
      button.dataset.reveal
    );

    const opening =
      button.getAttribute("aria-expanded") !== "true";

    button.setAttribute(
      "aria-expanded",
      String(opening)
    );

    panel.hidden = !opening;

    button.querySelector("span").textContent =
      opening ? "−" : "＋";

    button.firstChild.textContent =
      opening ? "收合解析 " : "我找好了，看解析 ";
  });
});

// 啟動
init();
