const API_BASE = "http://localhost:3000";

const loader = document.getElementById("loader");
const tabButtons = document.querySelectorAll(".tab-btn");
const tabPanels = document.querySelectorAll(".tab-panel");

const calcResult = document.getElementById("calcResult");
const analyzeResult = document.getElementById("analyzeResult");
const tableResult = document.getElementById("tableResult");

// Switch tabs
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

// Calculator buttons
for (const btn of document.querySelectorAll(".actions-row .action-btn")) {
  btn.addEventListener("click", async () => {
    const num1 = getNumber("calcNum1");
    const num2 = getNumber("calcNum2");

    if (num1 === null || num2 === null || Number.isNaN(num1) || Number.isNaN(num2)) {
      setResult(calcResult, "Please enter valid numbers.", true);
      return;
    }

    try {
      const data = await callApi("/calculate", {
        operation: btn.dataset.op,
        num1,
        num2,
      });
      setResult(calcResult, `Result: ${data.result}`);
    } catch (err) {
      setResult(calcResult, err.message, true);
    }
  });
}

// Analyzer
document.getElementById("analyzeBtn").addEventListener("click", async () => {
  const num = getNumber("analyzeNum");
  if (num === null || Number.isNaN(num)) {
    setResult(analyzeResult, "Please enter a valid number.", true);
    return;
  }

  try {
    const data = await callApi("/analyze", { num });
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
  }
});

// Table generator
document.getElementById("tableBtn").addEventListener("click", async () => {
  const num = getNumber("tableNum");
  if (num === null || Number.isNaN(num)) {
    setResult(tableResult, "Please enter a valid number.", true);
    return;
  }

  try {
    const data = await callApi("/table", { num });
    setResult(tableResult, data.table.join("\n"));
  } catch (err) {
    setResult(tableResult, err.message, true);
  }
});
