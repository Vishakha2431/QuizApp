const topics = ["indian-history", "general-knowledge", "Science", "Math", "Technology"];

fetch("questions.json")
  .then((res) => res.json())
  .then((questionBank) => {
    initSections(questionBank);
  })
  .catch(() => {
    document.body.insertAdjacentHTML(
      "beforeend",
      '<p class="error">Questions load nahi ho paaye. Please refresh karke try karo.</p>'
    );
  });

function initSections(questionBank) {
  const sections = document.querySelectorAll(".div");
  const randomButton = document.getElementById("btn");

  sections.forEach((section) => {
    const sectionIndex = Number(section.getAttribute("data-section"));
    const topicName = topics[sectionIndex];
    section.addEventListener("click", () => showQuiz(topicName, questionBank));
  });

  randomButton.addEventListener("click", () => {
    const randomTopic = topics[Math.floor(Math.random() * topics.length)];
    showQuiz(randomTopic, questionBank);
  });
}

function showQuiz(topicName, questionBank) {
  const topicArray = questionBank.quizTopics[topicName];
  if (!Array.isArray(topicArray) || topicArray.length === 0) return;

  let currentQuestion = 0;
  let selectedAnswer = "";
  let score = 0;

  function renderQuestion() {
    const question = topicArray[currentQuestion];
    let optionsHTML = "";

    question.options.forEach((option) => {
      optionsHTML += `<button class="option" data-option="${option}">${option}</button>`;
    });

    document.body.innerHTML = `
      <div class="quiz-wrapper">
        <h2>${topicName.replace("-", " ").toUpperCase()}</h2>
        <p class="progress">Question ${currentQuestion + 1} / ${topicArray.length}</p>
        <h3 class="question">${question.question}</h3>
        <div class="options">${optionsHTML}</div>
        <p id="feedback" class="feedback"></p>
        <button id="next" disabled>Next</button>
      </div>
    `;

    const optionButtons = document.querySelectorAll(".option");
    const nextButton = document.getElementById("next");
    const feedback = document.getElementById("feedback");

    optionButtons.forEach((button) => {
      button.addEventListener("click", () => {
        optionButtons.forEach((btn) => btn.classList.remove("selected"));
        button.classList.add("selected");
        selectedAnswer = button.getAttribute("data-option");
        nextButton.disabled = false;
      });
    });

    nextButton.addEventListener("click", () => {
      if (!selectedAnswer) return;

      if (selectedAnswer === question.answer) {
        score += 1;
        feedback.textContent = "Correct answer! Great job.";
      } else {
        feedback.textContent = `Wrong answer. Correct: ${question.answer}`;
      }

      currentQuestion += 1;
      selectedAnswer = "";

      setTimeout(() => {
        if (currentQuestion < topicArray.length) {
          renderQuestion();
        } else {
          renderResult();
        }
      }, 500);
    });
  }

  function renderResult() {
    const percentage = Math.round((score / topicArray.length) * 100);
    document.body.innerHTML = `
      <div class="quiz-wrapper">
        <h1>Quiz Finished</h1>
        <p class="result">Your Score: ${score} / ${topicArray.length}</p>
        <p class="result">Percentage: ${percentage}%</p>
        <button id="restart">Play Again</button>
      </div>
    `;

    document.getElementById("restart").addEventListener("click", () => {
      window.location.reload();
    });
  }

  renderQuestion();
}