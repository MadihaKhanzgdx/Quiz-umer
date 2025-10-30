// --- Firebase Setup ---
import { initializeApp } from "https://www.gstatic.com/firebasejs/12.4.0/firebase-app.js";
import { getDatabase, ref, push, set } from "https://www.gstatic.com/firebasejs/12.4.0/firebase-database.js";

const firebaseConfig = {
  apiKey: "AIzaSyABavLr4jG7MuI53m3vc89dHjV9kzjmKG8",
  authDomain: "umer-s-project-bff88.firebaseapp.com",
  databaseURL: "https://umer-s-project-bff88-default-rtdb.firebaseio.com",
  projectId: "umer-s-project-bff88",
  storageBucket: "umer-s-project-bff88.firebasestorage.app",
  messagingSenderId: "1066502148835",
  appId: "1:1066502148835:web:cb7ca0ef2fe3b3e04b2bd6"
};

const app = initializeApp(firebaseConfig);
const db = getDatabase(app);
const resultsRef = ref(db, "quiz_results");


const questions = [
  { question: "What does HTML stand for?",
    options: ["Hyper Text Markup Language","HighText Machine Language","Home Tool Markup Language","Hyperlinks Text Markup Language"],
    correct: 0
  },
  { question: "Which tag creates a hyperlink in HTML?",
    options: ["<a>","<link>","<href>","<url>"],
    correct: 0
  },
  { question: "Which property changes text color in CSS?",
    options: ["color","font-color","text-color","foreground"],
    correct: 0
  },
  { question: "How do you include an external CSS file?",
    options: ["<link rel='stylesheet' href='style.css'>","<script src='style.css'>","<stylesheet>style.css</stylesheet>","<style src='style.css'>"],
    correct: 0
  },
  { question: "Which CSS rule centers a block horizontally?",
    options: ["margin: 0 auto;","text-align:center;","align:center;","center-block:true;"],
    correct: 0
  },
  { question: "Which JavaScript keyword declares a variable with block scope?",
    options: ["let","var","consts","dim"],
    correct: 0
  },
  { question: "Which method logs output to browser console?",
    options: ["console.log()","print()","log.console()","echo()"],
    correct: 0
  },
  { question: "Which event runs when the page has fully loaded?",
    options: ["window.onload","document.ready","page.load","load.event"],
    correct: 0
  },
  { question: "How to get an element by id in JS?",
    options: ["document.getElementById('id')","document.query('id')","getElement('#id')","document.id('id')"],
    correct: 0
  },
  { question: "What does CSS 'flex-direction: column' do?",
    options: ["Stacks children vertically","Stacks children horizontally","Reverses order","Makes grid layout"],
    correct: 0
  }
];

const nameModal = document.getElementById("nameModal");
const usernameInput = document.getElementById("usernameInput");
const startQuizBtn = document.getElementById("startQuizBtn");

let currentIndex = 0;
let selections = new Array(questions.length).fill(null);
let score = 0;
let timeLeft = 600;
let timerInterval = null;

const totalEl = document.getElementById('total');
const currentEl = document.getElementById('current');
const questionEl = document.getElementById('question');
const prevBtn = document.getElementById('prevBtn');
const nextBtn = document.getElementById('nextBtn');
const resultEl = document.getElementById('result');
const timerEl = document.getElementById('timer');

totalEl.innerText = questions.length;
loadQuestion();
startTimer();

function loadQuestion() {
  const q = questions[currentIndex];
  currentEl.innerText = currentIndex + 1;
  questionEl.innerText = q.question;

  const btns = document.querySelectorAll('.opt');
  btns.forEach((btn, i) => {
    btn.innerText = q.options[i];
    btn.classList.remove('selected');
    btn.disabled = false;
    btn.setAttribute('aria-pressed', 'false');
  });

  if (selections[currentIndex] !== null) {
    const sel = selections[currentIndex];
    const b = document.querySelector(`.opt[data-index="${sel}"]`);
    if (b) {
      b.classList.add('selected');
      b.setAttribute('aria-pressed', 'true');
    }
    nextBtn.disabled = false;
  } else {
    nextBtn.disabled = true;
  }

  prevBtn.disabled = currentIndex === 0;
  resultEl.classList.add('hidden');
  resultEl.setAttribute('aria-hidden', 'true');
}

window.selectOption = function(optionIndex) {
  selections[currentIndex] = optionIndex;

  const btns = document.querySelectorAll('.opt');
  btns.forEach(btn => {
    btn.classList.remove('selected');
    btn.setAttribute('aria-pressed', 'false');
  });

  const chosen = document.querySelector(`.opt[data-index="${optionIndex}"]`);
  if (chosen) {
    chosen.classList.add('selected');
    chosen.setAttribute('aria-pressed', 'true');
  }

  nextBtn.disabled = false;
};

window.nextQuestion = function() {
  if (selections[currentIndex] === null) {
    alert('Please select an option first.');
    return;
  }

  if (currentIndex === questions.length - 1) {
    computeResults();
    return;
  }

  currentIndex++;
  loadQuestion();
};

window.prevQuestion = function() {
  if (currentIndex > 0) {
    currentIndex--;
    loadQuestion();
  }
};

let username = null;

document.querySelector(".app-bg").style.display = "none";

startQuizBtn.addEventListener("click", () => {
  const name = usernameInput.value.trim();
  if (name === "") {
    alert("Please enter your name!");
    return;
  }

  username = name;
  nameModal.style.display = "none"; 
  document.querySelector(".app-bg").style.display = "block";
  loadQuestion();
  startTimer();
});



function computeResults() {
  clearInterval(timerInterval);
  score = 0;
  const answers = [];

  for (let i = 0; i < questions.length; i++) {
    const userIndex = selections[i];
    const correctIndex = questions[i].correct;
    const isCorrect = userIndex === correctIndex;

    if (isCorrect) score++;

    answers.push({
      question: questions[i].question,
      userAnswer: userIndex !== null ? questions[i].options[userIndex] : null,
      correctAnswer: questions[i].options[correctIndex],
      isCorrect
    });
  }

  const percent = Math.round((score / questions.length) * 100);

  const userRef = ref(db, "quiz_results/" + username);
  const newResultRef = push(userRef);

  set(newResultRef, {
    username: username,
    totalQuestions: questions.length,
    score,
    percentage: percent,
    answers
  })
    .then(() => console.log(" Quiz saved to Firebase under user:", username))
    .catch((err) => console.error(" Firebase error:", err));

  // Show results as before
  resultEl.classList.remove("hidden");
  resultEl.setAttribute("aria-hidden", "false");
  resultEl.innerHTML = `
    <div class="result-content">
      <h2>Quiz Finished</h2>
      <div class="score">${score} / ${questions.length}</div>
      <div class="details">Percentage: <strong>${percent}%</strong></div>
      <div class="details">You answered <strong>${score}</strong> questions correctly.</div>
      <div style="margin-top:12px;">
        <button class="btn small" onclick="restartQuiz()">Restart Quiz</button>
      </div>
    </div>
  `;

  document.getElementById("quiz").classList.add("hidden");
  prevBtn.disabled = true;
  nextBtn.disabled = true;
}

window.restartQuiz = function() {
  clearInterval(timerInterval);
  currentIndex = 0;
  selections = new Array(questions.length).fill(null);
  score = 0;
  timeLeft = 600;
  document.getElementById('quiz').classList.remove('hidden');
  resultEl.classList.add('hidden');
  resultEl.setAttribute('aria-hidden', 'true');
  loadQuestion();
  startTimer();
};

function startTimer() {
  timerEl.innerText = formatTime(timeLeft);

  timerInterval = setInterval(() => {
    timeLeft--;
    if (timeLeft <= 0) {
      clearInterval(timerInterval);
      computeResults();
    }
    timerEl.innerText = formatTime(timeLeft);
  }, 1000);
}

function formatTime(seconds) {
  let min = Math.floor(seconds / 60);
  let sec = seconds % 60;
  if (min < 10) min = "0" + min;
  if (sec < 10) sec = "0" + sec;
  return "⏱ Time Left: " + min + ":" + sec;
}
