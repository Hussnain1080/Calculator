// Elements & state
const displayEl = document.getElementById("display");
let currentInput = "0";

function updateDisplay() {
  displayEl.textContent = currentInput;
}

function resetIfError() {
  if (currentInput === "Error") currentInput = "0";
}

// Append number (0-9)
function appendNumber(n) {
  resetIfError();
  if (currentInput === "0") currentInput = n;
  else currentInput += n;
  updateDisplay();
}

// Append operator (+ - * /)
function appendOperator(op) {
  resetIfError();
  // allow leading minus
  if (currentInput === "0" && op === "-") {
    currentInput = "-";
    updateDisplay();
    return;
  }
  // don't allow operator if current ends with operator -> replace it
  if (/[+\-*/]$/.test(currentInput)) {
    currentInput = currentInput.slice(0, -1) + op;
  } else {
    currentInput += op;
  }
  updateDisplay();
}

// Append dot (.)
function appendDot() {
  resetIfError();
  // split by operators and check last segment
  const parts = currentInput.split(/([+\-*/])/);
  const last = parts[parts.length - 1];
  if (!last.includes(".")) {
    currentInput += ".";
  }
  updateDisplay();
}

// Clear
function clearDisplay() {
  currentInput = "0";
  updateDisplay();
}

// Backspace
function deleteLast() {
  resetIfError();
  if (currentInput.length <= 1) currentInput = "0";
  else currentInput = currentInput.slice(0, -1);
  updateDisplay();
}

// Calculate result safely
function calculateResult() {
  try {
    // replace any UI-specific signs just in case
    const expr = currentInput.replace(/×/g, "*").replace(/÷/g, "/");

    // simple safety: only allow digits, operators, decimal points and parentheses
    if (!/^[-+*/0-9().\s]+$/.test(expr)) {
      currentInput = "Error";
      updateDisplay();
      return;
    }

    // evaluate using Function (slightly safer than eval)
    const result = Function('"use strict"; return (' + expr + ")")();

    if (!isFinite(result)) {
      currentInput = "Error";
    } else {
      // round to avoid floating precision garbage, preserve reasonable precision
      const rounded = Number(parseFloat(result).toPrecision(12));
      currentInput = String(rounded);
    }
  } catch (e) {
    currentInput = "Error";
  }
  updateDisplay();
}

// Wire up buttons (add shared utility classes and behavior)
document.querySelectorAll(".btn").forEach((btn) => {
  // add common utility classes without overriding existing bg-* classes
  const existing = Array.from(btn.classList);
  const hasBg = existing.some((c) => c.startsWith("bg-"));
  if (!hasBg) {
    btn.classList.add("bg-gray-700");
  }
  // add common interaction classes
  btn.classList.add(
    "p-4",
    "rounded-lg",
    "text-xl",
    "font-semibold",
    "transition",
    "transform",
    "hover:scale-105",
    "active:scale-95"
  );

  // behavior
  const action = btn.dataset.action;
  const val = btn.dataset.value;

  if (action === "number")
    btn.addEventListener("click", () => appendNumber(val));
  else if (action === "operator")
    btn.addEventListener("click", () => appendOperator(val));
  else if (action === "dot") btn.addEventListener("click", appendDot);
  else if (action === "clear") btn.addEventListener("click", clearDisplay);
  else if (action === "back") btn.addEventListener("click", deleteLast);
  else if (action === "equals") btn.addEventListener("click", calculateResult);
});

// Keyboard support
document.addEventListener("keydown", (e) => {
  if (e.key >= "0" && e.key <= "9") {
    appendNumber(e.key);
    e.preventDefault();
    return;
  }
  if (["+", "-", "*", "/"].includes(e.key)) {
    appendOperator(e.key);
    e.preventDefault();
    return;
  }
  if (e.key === ".") {
    appendDot();
    e.preventDefault();
    return;
  }
  if (e.key === "Enter") {
    calculateResult();
    e.preventDefault();
    return;
  }
  if (e.key === "Backspace") {
    deleteLast();
    e.preventDefault();
    return;
  }
  if (e.key === "Escape") {
    clearDisplay();
    e.preventDefault();
    return;
  }
});

// initial render
updateDisplay();
