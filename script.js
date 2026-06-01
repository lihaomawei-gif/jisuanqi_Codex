const result = document.querySelector("#result");
const expression = document.querySelector("#expression");
const keypad = document.querySelector(".keypad");

let currentValue = "0";
let storedValue = null;
let selectedOperator = null;
let shouldResetDisplay = false;

const operatorLabels = {
  "/": "÷",
  "*": "×",
  "-": "−",
  "+": "+",
};

function formatNumber(value) {
  if (!Number.isFinite(value)) return "错误";
  return Number.parseFloat(value.toPrecision(12)).toString();
}

function updateDisplay() {
  result.textContent = currentValue;
  expression.textContent =
    storedValue !== null && selectedOperator
      ? `${storedValue} ${operatorLabels[selectedOperator]}`
      : "\u00a0";
}

function inputNumber(number) {
  if (shouldResetDisplay || currentValue === "0" || currentValue === "错误") {
    currentValue = number;
    shouldResetDisplay = false;
  } else if (currentValue.replace("-", "").replace(".", "").length < 12) {
    currentValue += number;
  }
}

function inputDecimal() {
  if (shouldResetDisplay || currentValue === "错误") {
    currentValue = "0.";
    shouldResetDisplay = false;
  } else if (!currentValue.includes(".")) {
    currentValue += ".";
  }
}

function calculate() {
  if (storedValue === null || !selectedOperator) return;

  const left = Number(storedValue);
  const right = Number(currentValue);
  let answer;

  if (selectedOperator === "+") answer = left + right;
  if (selectedOperator === "-") answer = left - right;
  if (selectedOperator === "*") answer = left * right;
  if (selectedOperator === "/") answer = right === 0 ? Number.NaN : left / right;

  currentValue = formatNumber(answer);
  storedValue = null;
  selectedOperator = null;
  shouldResetDisplay = true;
}

function chooseOperator(operator) {
  if (currentValue === "错误") clearCalculator();
  if (selectedOperator && !shouldResetDisplay) calculate();

  storedValue = currentValue;
  selectedOperator = operator;
  shouldResetDisplay = true;
}

function clearCalculator() {
  currentValue = "0";
  storedValue = null;
  selectedOperator = null;
  shouldResetDisplay = false;
}

function runAction(action) {
  if (action === "clear") clearCalculator();
  if (action === "decimal") inputDecimal();
  if (action === "equals") calculate();
  if (action === "sign" && currentValue !== "0" && currentValue !== "错误") {
    currentValue = currentValue.startsWith("-")
      ? currentValue.slice(1)
      : `-${currentValue}`;
  }
  if (action === "percent" && currentValue !== "错误") {
    currentValue = formatNumber(Number(currentValue) / 100);
  }
}

keypad.addEventListener("click", (event) => {
  const button = event.target.closest("button");
  if (!button) return;

  if (button.dataset.number) inputNumber(button.dataset.number);
  if (button.dataset.operator) chooseOperator(button.dataset.operator);
  if (button.dataset.action) runAction(button.dataset.action);
  updateDisplay();
});

document.addEventListener("keydown", (event) => {
  const { key } = event;

  if (/^\d$/.test(key)) inputNumber(key);
  else if (["+", "-", "*", "/"].includes(key)) chooseOperator(key);
  else if (key === ".") inputDecimal();
  else if (key === "Enter" || key === "=") calculate();
  else if (key === "Escape" || key.toLowerCase() === "c") clearCalculator();
  else if (key === "%") runAction("percent");
  else if (key === "Backspace" && !shouldResetDisplay) {
    currentValue =
      currentValue.length > 1 ? currentValue.slice(0, -1) : "0";
  } else {
    return;
  }

  event.preventDefault();
  updateDisplay();
});

updateDisplay();
