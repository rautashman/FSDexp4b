const quizForm = document.getElementById("quiz-form");
const categorySelect = document.getElementById("category");
const statusEl = document.getElementById("status");
const quizArea = document.getElementById("quiz-area");
const startButton = document.getElementById("start-btn");

let activeQuestions = [];
let currentIndex = 0;
let score = 0;

function setStatus(message, mode = "ok") {
  statusEl.className = `status reveal ${mode}`;
  statusEl.textContent = message;
}

function escapeHtml(text) {
  return text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/\"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

async function loadCategories() {
  try {
    const response = await fetch("/api/categories");

    if (!response.ok) {
      throw new Error("Could not load categories");
    }

    const data = await response.json();

    data.categories.forEach((category) => {
      const option = document.createElement("option");
      option.value = String(category.id);
      option.textContent = category.name;
      categorySelect.appendChild(option);
    });

    setStatus("Categories loaded. Customize your quiz and hit Start.", "ok");
  } catch (error) {
    setStatus("Failed to load categories. You can still start with Any Category.", "error");
  }
}

function renderCurrentQuestion() {
  const current = activeQuestions[currentIndex];

  if (!current) {
    const percent = Math.round((score / activeQuestions.length) * 100);
    quizArea.innerHTML = `
      <article class="card reveal">
        <h2>Quiz Complete</h2>
        <p class="summary">Score: ${score} / ${activeQuestions.length} (${percent}%)</p>
        <div class="footer-row">
          <p>Want another round? Change options and start again.</p>
        </div>
      </article>
    `;

    setStatus("Great effort. Ready for another quiz?", "ok");
    startButton.disabled = false;
    startButton.textContent = "Start Quiz";
    return;
  }

  const questionNumber = currentIndex + 1;

  const choiceButtons = current.choices
    .map(
      (choice) =>
        `<button class="choice-btn" type="button" data-choice="${escapeHtml(choice)}">${escapeHtml(choice)}</button>`
    )
    .join("");

  quizArea.innerHTML = `
    <article class="question-card reveal">
      <p class="question-meta">Question ${questionNumber} of ${activeQuestions.length} • ${escapeHtml(current.category)} • ${escapeHtml(current.difficulty)}</p>
      <p class="question-text">${escapeHtml(current.question)}</p>
      <div class="choice-list">${choiceButtons}</div>
    </article>
  `;

  const buttons = quizArea.querySelectorAll(".choice-btn");
  buttons.forEach((button) => {
    button.addEventListener("click", () => {
      const selectedChoice = button.dataset.choice;
      const isCorrect = selectedChoice === current.correctAnswer;

      buttons.forEach((btn) => {
        btn.disabled = true;

        if (btn.dataset.choice === current.correctAnswer) {
          btn.classList.add("correct");
        } else if (btn === button && !isCorrect) {
          btn.classList.add("wrong");
        }
      });

      if (isCorrect) {
        score += 1;
        setStatus("Correct. Nice one.", "ok");
      } else {
        setStatus(`Not quite. Correct answer: ${current.correctAnswer}`, "error");
      }

      setTimeout(() => {
        currentIndex += 1;
        renderCurrentQuestion();
      }, 750);
    });
  });
}

quizForm.addEventListener("submit", async (event) => {
  event.preventDefault();

  startButton.disabled = true;
  startButton.textContent = "Loading...";
  setStatus("Fetching your quiz from OpenTDB...", "ok");

  const params = new URLSearchParams({
    amount: document.getElementById("amount").value,
    category: document.getElementById("category").value,
    difficulty: document.getElementById("difficulty").value,
    type: document.getElementById("type").value
  });

  try {
    const response = await fetch(`/api/quiz?${params.toString()}`);
    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || "Unable to load quiz");
    }

    activeQuestions = data.questions;
    currentIndex = 0;
    score = 0;

    setStatus(`Quiz ready. ${activeQuestions.length} questions loaded.`, "ok");
    renderCurrentQuestion();
  } catch (error) {
    quizArea.innerHTML = "";
    setStatus(error.message || "Something went wrong while starting the quiz.", "error");
    startButton.disabled = false;
    startButton.textContent = "Start Quiz";
  }
});

loadCategories();
