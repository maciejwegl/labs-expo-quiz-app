////////////////////////// Screen states /////////////////////////////

const SCREENS = {
  WELCOME: "WELCOME",
  QUESTION: "QUESTION",
  OPEN_QUESTION: "OPEN_QUESTION",
  CONTACT: "CONTACT",
  RESULT: "RESULT",
};

////////////////////////////// State ////////////////////////////////
let resetTimoutId = null;

const state = {
  screen: SCREENS.WELCOME,
  questionIndex: 0,
  closedQuestions: [],
  openQuestion: null,
  answers: {} /* q1: 'A', q2: 'C', q3: 'B' */,
  description: "",
  score: 0,
  contact: null,
};
///////////////////////////// Data //////////////////////////

// Get questions:

async function loadQuestions() {
  const loadingText = document.getElementById("loading-text");
  const startBtn = document.getElementById("start-btn");

  try {
    if (loadingText) loadingText.style.display = "block";
    if (startBtn) startBtn.disabled = true;

    const res = await fetch("./api/get_questions.php");
    const data = await res.json();

    if (!data.closed_questions || !data.open_question) {
      throw new Error("Nieprawidłowy format dancyh z backend");
    }

    state.closedQuestions = data.closed_questions.map((q) => ({
      id: q.id,
      text: q.question,
      options: q.options,
    }));

    state.openQuestion = {
      id: data.open_question.id,
      text: data.open_question.question,
    };

    if (loadingText) loadingText.style.display = "none";
    if (startBtn) startBtn.disabled = false;
  } catch (error) {
    console.error("Error loading questions:", error);
    if (loadingText) loadingText.textContent = "Błąd podczas ładowania pytań.";
  }
}

async function submitQuiz() {
  const payload = {
    answers: state.answers,
    open_question: state.description,
    contact: {
      firstName: state.contact.firstName,
      lastName: state.contact.lastName,
      email: state.contact.email,
      phone: state.contact.phone,
      gdpr: state.contact.gdpr,
    },
  };
  try {
    const res = await fetch("./api/submit.php", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(payload),
    });

    const result = await res.json();

    if (result.success) {
      state.score = result.score;
      state.screen = SCREENS.RESULT;
      renderView();
    } else {
      alert("Wystąpił błąd podczas zapisu. Spróbuj ponownie.");
    }
  } catch (error) {
    console.error("Submit error:", error);
  }
}

///////////////////////////// Helpers ///////////////////////////

function getQuestionData() {
  const questionIndex = state.questionIndex;
  const question = state.closedQuestions[questionIndex];

  return { questionIndex, question };
}

//////////////////////////// Rendering ///////////////////////////

//....... Rendering question

function renderQuestion() {
  const { question, questionIndex } = getQuestionData();

  if (
    !question ||
    questionIndex < 0 ||
    questionIndex >= state.closedQuestions.length
  )
    return;

  document.getElementById("question-text").textContent = question.text;

  const optionsContainer = document.getElementById("options");

  optionsContainer.innerHTML = question.options
    .map((option, index) => {
      const id = `q${question.id}_${index}`;
      return `
      <div class="option">
        <input 
          type="radio"
          id="${id}"
          name="answer"
          value="${String.fromCharCode(65 + index)}"
          required
        />
        <label for="${id}">
          ${option}
        </label>
      </div>
    `;
    })
    .join("");
}

//........... Render Open question

function renderOpenQuestion() {
  const openQuestion = state.openQuestion;
  if (!state.openQuestion) return;

  const legend = document.getElementById("open-question-text");
  legend.textContent = openQuestion.text;

  const textarea = document.getElementById("description");
  textarea.value = "";
}

//........... Rendering result

function renderResult() {
  const resultContainer = document.getElementById("result");
  const winText = document.getElementById("win-text");

  resultContainer.innerText = "";
  winText.innerText = "";

  if (state.score > 0 && state.score < 3) {
    resultContainer.innerText = `Udało Ci się odpowiedzieć prawidłowo na ${state.score} z ${state.closedQuestions.length} pytań`;
  } else if (state.score === 3) {
    resultContainer.innerText = `Gratulacje! Wszystkie ${state.closedQuestions.length} odpowiedzi były prawidłowe.`;
    winText.innerText =
      "Bierzesz udział w losowaniu profesjonalnej zamrażarki LIEBHERR, życzymy powodzenia!";
  } else {
    resultContainer.innerText = `Niestety nie udało Ci się odpowiedzieć prawidłowo na żadne z pytań, powodzenia następnym razem :)`;
  }

  resetTimoutId = setTimeout(() => {
    restartQuiz();
  }, 20000);
}

//.......... Rendering view

function renderView() {
  const screens = document.querySelectorAll(".screen");

  const activeScreen = document.querySelector(
    `[data-screen="${state.screen}"]`,
  );

  screens.forEach((screen) => {
    screen.classList.add("hidden");
  });

  if (activeScreen) activeScreen.classList.remove("hidden");

  if (state.screen === SCREENS.QUESTION) {
    renderQuestion();
  }

  if (state.screen === SCREENS.OPEN_QUESTION) {
    renderOpenQuestion();
  }

  if (state.screen === SCREENS.RESULT) {
    renderResult();
  }
}

// .........Start quiz
function clearFormsAndText() {
  // ELements reset
  [
    "#contact-form",
    "#open-question-form",
    "#win-text",
    "#result",
    "#description",
  ].forEach((sel) => {
    const el = document.querySelector(sel);
    if (!el) return;

    if (el.tagName === "FORM") {
      el.reset();
    } else if (el.tagName === "TEXTAREA") {
      el.value = "";
    } else {
      el.innerText = "";
    }
  });
}

function startQuiz() {
  if (state.closedQuestions.length === 0) {
    return;
  }

  // State reset:
  state.screen = SCREENS.QUESTION;
  state.questionIndex = 0;
  state.answers = {};
  state.score = 0;
  state.description = "";
  state.contact = null;

  clearFormsAndText();

  renderView();
}

function restartQuiz() {
  if (resetTimoutId) {
    clearTimeout(resetTimoutId);
    resetTimoutId = null;
  }

  if (state.closedQuestions.length === 0) {
    return;
  }

  // State reset:
  state.screen = SCREENS.WELCOME;
  state.questionIndex = 0;
  state.answers = {};
  state.score = 0;
  state.description = "";
  state.contact = null;

  clearFormsAndText();

  renderView();
}

//.......... Action on select question

async function checkScore() {
  try {
    const res = await fetch("./api/check_score.php", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ answers: state.answers }),
    });
    const data = await res.json();

    if (!data.success) {
      alert("Błąd weryfikacji odpowiedzi. Spróbuj ponownie.");
      return;
    }

    const score = data.score;
    if (score === 3) {
      state.screen = SCREENS.OPEN_QUESTION;
    } else {
      state.screen = SCREENS.CONTACT;
    }
    renderView();
  } catch (error) {
    console.error("Error checking score:", error);
  }
}

function handleQuestionSubmit(form) {
  const formData = new FormData(form);
  const selectedAnswer = formData.get("answer");

  const { question, questionIndex } = getQuestionData();

  state.answers[question.id] = selectedAnswer;

  if (state.questionIndex < state.closedQuestions.length - 1) {
    state.questionIndex++;
    renderView();
  } else {
    checkScore();
  }
}

function handleTextAnswer(form) {
  const formData = new FormData(form);
  const description = formData.get("description")?.trim();

  if (description.trim().length < 15) {
    return;
  }

  state.description = description;
  state.screen = SCREENS.CONTACT;

  renderView();
}

function handleUserData(userData) {
  state.contact = userData;
  state.screen = SCREENS.RESULT;
  renderView();
}

// .........validation , render error , remder success..............

// .........On error..........

// function showError(input, message) {
//   const formGroup =
//     input.closest(".form-group") || input.closest(".gdpr-group");
//   const errorDisplay = formGroup.querySelector(".error-message");

//   formGroup.classList.add("error");
//   formGroup.classList.remove("success");

//   errorDisplay.textContent = message;
// }

// // .........On success.........

// function showSuccess(input) {
//   const formGroup =
//     input.closest(".form-group") || input.closest(".gdpr-group");
//   const errorDisplay = formGroup.querySelector(".error-message");

//   formGroup.classList.remove("error");
//   formGroup.classList.add("success");

//   errorDisplay.textContent = "";
// }

// ........ Validation rules................

const validationRules = {
  "first-name": { validate: (v) => v !== "", message: "Podaj imię" },
  "last-name": { validate: (v) => v !== "", message: "Podaj nazwisko" },
  email: {
    validate: (v) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v),
    message: "Nieprawidłowy email",
  },
  phone: {
    validate: (v) => /^[0-9]{9}$/.test(v),
    message: "Numer powinien zawierać 9 cyfr",
  },
  gdpr: {
    validate: (v) => v === true,
    message: "Musisz wyrazić zgodę aby kontynuować",
  },
};

function showError(input, message) {
  if (!input) return;
  const group = input.closest(".form-group") || input.closest(".gdpr-group");
  if (!group) return;

  input.classList.add("error");
  input.classList.remove("success");

  let errorDiv = group.querySelector(".error-message");
  if (!errorDiv) {
    errorDiv = document.createElement("span");
    errorDiv.classList.add("error-message");
    group.appendChild(errorDiv);
  }
  errorDiv.textContent = message;
}

function showSuccess(input, message) {
  if (!input) return;

  const group = input.closest(".form-group") || input.closest(".gdpr-group");
  if (!group) return;

  input.classList.remove("error");
  input.classList.add("success");

  const errorDiv = group.querySelector(".error-message");
  if (errorDiv) errorDiv.textContent = "";
}

function validateContact(data) {
  let isValid = true;

  for (const field in validationRules) {
    const rule = validationRules[field];
    const value = field === "gdpr" ? data[field] : data[field]?.trim();
    const input = document.getElementById(field);

    if (!rule.validate(value)) {
      showError(input, rule.message);
      isValid = false;
    } else {
      showSuccess(input);
    }
  }

  return isValid;
}

function initLiveValidation() {
  const inputs = document.querySelectorAll(
    "#contact-form input, #contact-form textarea",
  );

  inputs.forEach((input) => {
    const eventType = input.type === "checkbox" ? "change" : "input";

    input.addEventListener(eventType, () => {
      const fieldName = input.id;
      const value = fieldName === "gdpr" ? input.checked : input.value.trim();

      if (validationRules[fieldName].validate(value)) {
        showSuccess(input);
      } else {
        showError(input, validationRules[fieldName].message);
      }
    });
  });
}

async function handleContactSubmit(form) {
  const formData = new FormData(form);

  const userData = {
    firstName: formData.get("first-name")?.trim(),
    lastName: formData.get("last-name")?.trim(),
    email: formData.get("email")?.trim(),
    phone: formData.get("phone")?.trim(),
    gdpr: formData.get("gdpr") === "on",
  };

  if (!validateContact(userData)) return;

  // handleUserData(userData);
  state.contact = userData;
  await submitQuiz();
}

///////////////////////////// Event listeners //////////////////////////////////

// ..........Question form

const questionForm = document.getElementById("question-form");
questionForm.addEventListener("submit", function (e) {
  e.preventDefault();
  handleQuestionSubmit(this);
});

//........... Open question form

const openQuestionForm = document.getElementById("open-question-form");
openQuestionForm.addEventListener("submit", function (e) {
  e.preventDefault();
  handleTextAnswer(this);
});

// ...........Contact form

const contactForm = document.getElementById("contact-form");
contactForm.addEventListener("submit", function (e) {
  e.preventDefault();
  handleContactSubmit(this);
});

//............Start quiz btn

const btnStart = document.getElementById("start-btn");

btnStart.addEventListener("click", function (e) {
  e.preventDefault();
  startQuiz();
});

const btnRestart = document.getElementById("restart-btn");

btnRestart.addEventListener("click", function (e) {
  e.preventDefault();
  restartQuiz();
});

//////////////////////////// INITIALIZATION /////////////////////////////////

renderView();
initLiveValidation();
(async () => {
  await loadQuestions();
})();
