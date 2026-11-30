const $ = s => document.querySelector(s);

let questionBank = [];
let questions = [];
let index = 0;
let answers = [];

function shuffleQuestions(array) {
  const shuffled = [...array];

  // Fisher-Yates Shuffle
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }

  return shuffled;
}

function startQuiz() {
  questions = shuffleQuestions(questionBank);
  index = 0;
  answers = [];
  render();
}
const letters=["A","B","C","D"];
function render(){const q=questions[index],chosen=answers[index];const done=chosen!==undefined;const correct=done&&chosen===q.answer;
$("#quizApp").innerHTML=`<div class="quiz-top"><span>第 ${index+1} 題／共 ${questions.length} 題</span><span>${Math.round(index/questions.length*100)}% 已完成</span></div><div class="progress"><span style="width:${(index/questions.length)*100}%"></span></div><span class="category">${q.category}</span><h2 class="question">${q.question}</h2><div class="options">${q.options.map((o,i)=>`<button class="option ${done&&i===q.answer?"correct":""} ${done&&i===chosen&&!correct?"wrong":""} ${done&&i===chosen?"selected":""}" data-option="${i}" ${done?"disabled":""}><span class="letter">${letters[i]}</span><span>${o}</span></button>`).join("")}</div>${done?`<div class="explanation"><strong>${correct?"答對了！":"再記住這個觀念就好！"}</strong><p>${q.explanation}</p></div>`:""}<div class="actions"><button class="secondary" id="prev" ${index===0?"disabled":""}>上一題</button><button class="primary" id="next" ${!done?"disabled":""}>${index===questions.length-1?"查看結果":"下一題"}</button></div>`;
document.querySelectorAll("[data-option]").forEach(b=>b.addEventListener("click",()=>{answers[index]=Number(b.dataset.option);render();}));
$("#prev").addEventListener("click",()=>{index--;render();});$("#next").addEventListener("click",()=>{if(index<questions.length-1){index++;render()}else result()});}
function result(){const score=answers.filter((a,i)=>a===questions[i].answer).length;const pct=Math.round(score/questions.length*100);$("#quizApp").innerHTML=`<div class="result"><div class="eyebrow">YOUR LEARNING CHECK</div><div class="score">${score}<span style="font-size:1.5rem"> / ${questions.length}</span></div><h2>${pct===100?"太棒了，全部答對！":pct>=70?"做得不錯，繼續累積觀念！":"謝謝你認真完成練習！"}</h2><p>測驗不是要評斷你會不會照顧，而是幫助你發現還有哪些觀念值得再了解。照護操作仍須依透析中心正式訓練進行。</p><div class="result-actions"><button class="primary" id="retry">再練習一次</button><a class="secondary" href="../pages/care-guide.html">前往居家照護指南</a></div><div class="review-list">${questions.map((q,i)=>`<div class="review-item"><b>${i+1}. ${q.question}</b><p>${answers[i]===q.answer?"✓ 答對":"✕ 正確答案："+q.options[q.answer]}</p></div>`).join("")}</div></div>`;$("#retry").addEventListener("click", () => {
  startQuiz();
});}
async function init(){try{const r=await fetch("../data/quiz.json");if(!r.ok)throw Error();const d = await r.json();

questionBank = d.questions;
startQuiz();}catch(e){$("#quizApp").innerHTML="<p>題目資料載入失敗。請確認 data/quiz.json 路徑，並透過本機伺服器或 GitHub Pages 開啟。</p>";}}
$("#largeText").addEventListener("click",()=>{const on=!document.documentElement.classList.contains("large-text");document.documentElement.classList.toggle("large-text",on);$("#largeText").setAttribute("aria-pressed",String(on));$("#largeText").textContent=on?"Aa 關閉大字模式":"Aa 大字模式";try{localStorage.setItem("alwaysCheckQuizLarge",on?"on":"off")}catch(e){}});
try{const on=localStorage.getItem("alwaysCheckQuizLarge")==="on";document.documentElement.classList.toggle("large-text",on);$("#largeText").setAttribute("aria-pressed",String(on));$("#largeText").textContent=on?"Aa 關閉大字模式":"Aa 大字模式"}catch(e){}
init();
// Accessible reveal controls for the four visual scenarios.
document.querySelectorAll("[data-reveal]").forEach(button=>{
  button.addEventListener("click",()=>{
    const panel=document.getElementById(button.dataset.reveal);
    const opening=button.getAttribute("aria-expanded")!=="true";
    button.setAttribute("aria-expanded",String(opening));
    panel.hidden=!opening;
    button.querySelector("span").textContent=opening?"−":"＋";
    button.firstChild.textContent=opening?"收合解析 ":"我找好了，看解析 ";
  });
});
