const API_BASE = "http://localhost:3000";

const loader = document.getElementById("loader");
const tabButtons = document.querySelectorAll(".tab-btn");
const tabPanels = document.querySelectorAll(".tab-panel");

const calcResult = document.getElementById("calcResult");
const analyzeResult = document.getElementById("analyzeResult");
const tableResult = document.getElementById("tableResult");

const calcLogic = document.getElementById("calcLogic");
const analyzeLogic = document.getElementById("analyzeLogic");
const tableLogic = document.getElementById("tableLogic");

for (const btn of tabButtons) {
  btn.addEventListener("click", () => {
    tabButtons.forEach((b) => b.classList.remove("active"));
    tabPanels.forEach((p) => p.classList.remove("active"));

    btn.classList.add("active");
    document.getElementById(btn.dataset.target).classList.add("active");
  });
}

function showLoader(show) {
  loader.classList.toggle("hidden", !show);
}

function setResult(element, text, isError = false) {
  element.textContent = text;
  element.classList.toggle("error", isError);
  element.classList.toggle("success", !isError);
}

function getNumber(id) {
  const value = document.getElementById(id).value;
  if (value.trim() === "") {
    return null;
  }
  return Number(value);
}

function wait(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function animateLines(element, lines) {
  element.textContent = "";
  for (const line of lines) {
    element.textContent += `${line}\n`;
    await wait(420);
  }
}

async function callApi(endpoint, body) {
  showLoader(true);
  try {
    const res = await fetch(`${API_BASE}${endpoint}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });

    const data = await res.json();

    if (!res.ok) {
      throw new Error(data.error || "Request failed");
    }

    return data;
  } finally {
    showLoader(false);
  }
}

function getOperationSymbol(op) {
  return {
    add: "+",
    sub: "-",
    mul: "×",
    div: "÷",
  }[op] || "?";
}

for (const btn of document.querySelectorAll(".actions-row .action-btn")) {
  btn.addEventListener("click", async () => {
    const num1 = getNumber("calcNum1");
    const num2 = getNumber("calcNum2");

    if (num1 === null || num2 === null || Number.isNaN(num1) || Number.isNaN(num2)) {
      setResult(calcResult, "Please enter valid numbers.", true);
      calcLogic.textContent = "Step 1: Enter both numbers first.\nStep 2: Click any operation button.";
      return;
    }

    const symbol = getOperationSymbol(btn.dataset.op);
    const lines = [
      `Step 1: Read inputs a = ${num1}, b = ${num2}.`,
      `Step 2: Apply operation a ${symbol} b.`,
      "Step 3: Send values to backend for verified result.",
      "Step 4: Display final result in the output box.",
    ];

    try {
      const dataPromise = callApi("/calculate", {
        operation: btn.dataset.op,
        num1,
        num2,
      });

      await animateLines(calcLogic, lines);
      const data = await dataPromise;
      setResult(calcResult, `Result: ${data.result}`);
      calcLogic.textContent += `Step 5: Computed result = ${data.result}.`;
    } catch (err) {
      setResult(calcResult, err.message, true);
      calcLogic.textContent += "\nError Step: Operation failed. Check input and try again.";
    }
  });
}

document.getElementById("analyzeBtn").addEventListener("click", async () => {
  const num = getNumber("analyzeNum");
  if (num === null || Number.isNaN(num)) {
    setResult(analyzeResult, "Please enter a valid number.", true);
    analyzeLogic.textContent = "Step 1: Enter a valid integer.\nStep 2: Click Analyze Number.";
    return;
  }

  const lines = [
    `Step 1: Start with n = ${num}.`,
    "Step 2: Check prime condition.",
    "Step 3: Check even/odd type.",
    "Step 4: Reverse digits, sum digits, and palindrome check.",
    "Step 5: Show all observations clearly.",
  ];

  try {
    const dataPromise = callApi("/analyze", { num });
    await animateLines(analyzeLogic, lines);
    const data = await dataPromise;

    const text = [
      `Number: ${data.number}`,
      `Prime: ${data.prime}`,
      `Type: ${data.evenOdd}`,
      `Reverse: ${data.reverse}`,
      `Sum of digits: ${data.sumDigits}`,
      `Palindrome: ${data.palindrome}`,
    ].join("\n");

    setResult(analyzeResult, text);
  } catch (err) {
    setResult(analyzeResult, err.message, true);
    analyzeLogic.textContent += "\nError Step: Analysis failed. Please retry.";
  }
});

document.getElementById("tableBtn").addEventListener("click", async () => {
  const num = getNumber("tableNum");
  if (num === null || Number.isNaN(num)) {
    setResult(tableResult, "Please enter a valid number.", true);
    tableLogic.textContent = "Step 1: Enter a number.\nStep 2: Click Generate Table.";
    return;
  }

  const lines = [
    `Step 1: Set base number n = ${num}.`,
    "Step 2: Loop i from 1 to 10.",
    "Step 3: Compute n × i for each line.",
    "Step 4: Print table line by line.",
  ];

  try {
    const dataPromise = callApi("/table", { num });
    await animateLines(tableLogic, lines);
    const data = await dataPromise;

    setResult(tableResult, data.table.join("\n"));
    tableLogic.textContent += "Step 5: Table generated successfully.";
  } catch (err) {
    setResult(tableResult, err.message, true);
    tableLogic.textContent += "\nError Step: Could not generate table.";
  }
});
