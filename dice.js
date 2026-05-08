// ── Translations ────────────────────────────────────
// Each key matches a data-i18n attribute in the HTML.
// Some entries are functions because they include a dynamic value.
const TRANSLATIONS = {
  en: {
    tagline: "no physical dice? no problem",
    title: "Dice Roller",
    ready: "Tap roll to begin!",
    roll: "Roll",
    rolling: "Rolling...",
    result: (n) => `You rolled a ${n}!`,
    hint: 'Click the button or press <kbd>Space</kbd> to roll.',
    diceAria: (n) => `Dice showing ${n}`,
  },
  cs: {
    tagline: "nemáš kostku? žádný problém",
    title: "Hod kostkou",
    ready: "Klikni a hoď!",
    roll: "Hodit",
    rolling: "Háží se...",
    result: (n) => `Padlo ${n}!`,
    hint: 'Klikni na tlačítko nebo stiskni <kbd>mezerník</kbd>.',
    diceAria: (n) => `Kostka ukazuje ${n}`,
  },
};

let currentLang = "en";

function t(key, ...args) {
  const val = TRANSLATIONS[currentLang][key];
  return typeof val === "function" ? val(...args) : val;
}

// Updates every element that has a data-i18n attribute
function applyLanguage() {
  document.querySelectorAll("[data-i18n]").forEach((el) => {
    const key = el.getAttribute("data-i18n");
    const translation = TRANSLATIONS[currentLang][key];
    if (typeof translation === "string") {
      el.innerHTML = translation;
    }
  });
  document.documentElement.lang = currentLang === "cs" ? "cs" : "en";
}

// ── Dice face dot layouts ───────────────────────────
const FACE_DOTS = {
  1: ["center"],
  2: ["tr", "bl"],
  3: ["tr", "center", "bl"],
  4: ["tl", "tr", "bl", "br"],
  5: ["tl", "tr", "center", "bl", "br"],
  6: ["tl", "tr", "ml", "mr", "bl", "br"],
};

const MAX_HISTORY = 10;

const diceEl = document.getElementById("dice");
const resultEl = document.getElementById("result");
const btnRoll = document.getElementById("btn-roll");
const historyEl = document.getElementById("history");

let rolling = false;
let lastValue = 1;
const history = [];

function renderFace(value) {
  lastValue = value;
  diceEl.innerHTML = "";
  diceEl.setAttribute("aria-label", t("diceAria", value));

  FACE_DOTS[value].forEach((pos) => {
    const dot = document.createElement("div");
    dot.classList.add("dot", `dot-${pos}`);
    diceEl.appendChild(dot);
  });
}

function addToHistory(value) {
  history.push(value);
  if (history.length > MAX_HISTORY) history.shift();

  historyEl.innerHTML = "";
  history.forEach((val, i) => {
    const pip = document.createElement("span");
    pip.classList.add("history-pip");
    pip.textContent = val;
    if (i === history.length - 1) pip.classList.add("is-latest");
    historyEl.appendChild(pip);
  });
}

function roll() {
  if (rolling) return;
  rolling = true;
  btnRoll.disabled = true;

  resultEl.textContent = t("rolling");
  resultEl.classList.remove("is-highlight");

  diceEl.classList.remove("is-landing");
  diceEl.classList.add("is-rolling");

  const totalFlashes = 12;
  const baseSpeed = 60;
  let count = 0;

  function flash() {
    const randomFace = Math.floor(Math.random() * 6) + 1;
    renderFace(randomFace);
    count++;

    if (count < totalFlashes) {
      const delay = baseSpeed + count * 25;
      setTimeout(flash, delay);
    } else {
      const finalValue = Math.floor(Math.random() * 6) + 1;
      renderFace(finalValue);

      diceEl.classList.remove("is-rolling");
      diceEl.classList.add("is-landing");

      resultEl.textContent = t("result", finalValue);
      resultEl.classList.add("is-highlight");

      addToHistory(finalValue);

      rolling = false;
      btnRoll.disabled = false;
    }
  }

  setTimeout(flash, baseSpeed);
}

// ── Event listeners ─────────────────────────────────
btnRoll.addEventListener("click", roll);

document.addEventListener("keydown", (e) => {
  if (e.code === "Space" && !e.repeat) {
    e.preventDefault();
    roll();
  }
});

// Language switcher buttons
document.querySelectorAll(".lang-btn").forEach((btn) => {
  btn.addEventListener("click", () => {
    currentLang = btn.dataset.lang;

    document.querySelectorAll(".lang-btn").forEach((b) => b.classList.remove("is-active"));
    btn.classList.add("is-active");

    applyLanguage();
    // Re-render the dice aria label in the new language
    diceEl.setAttribute("aria-label", t("diceAria", lastValue));
  });
});

// Show initial state
renderFace(1);
