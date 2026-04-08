const API_BASE = "/"; 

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
  if (isError) element.classList.add("error");
  else element.classList.remove("error");
}

function getNumber(id) {
  const value = document.getElementById(id).value;
  if (value.trim() === "") return null;
  return Number(value);
}

function wait(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function animateLines(element, lines) {
  element.innerHTML = "";
  for (const line of lines) {
    const span = document.createElement('span');
    span.innerHTML = line.replace(/\/\/.*$/gm, '<span class="comment-highlight">$&</span>');
    element.appendChild(span);
    span.outerHTML += '\\n<br>';
    await wait(800);
  }
}

async function callApi(endpoint, body) {
  showLoader(true);
  try {
    const res = await fetch(endpoint, {
      method: "POST",
      headers: {"Content-Type": "application/json"},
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

// Simple full main() C examples
const simpleCLogic = {
  add: (a, b) => [
    `#include <stdio.h>`,
    `int main() {`,
    `    int a = ${a}, b = ${b}; // Input values`,
    `    int result = a + b; // Addition logic`,
    `    printf("Addition: %d\\n", result);`,
    `    return 0;`,
    `}`
  ],
  sub: (a, b) => [
    `#include <stdio.h>`,
    `int main() {`,
    `    int a = ${a}, b = ${b};`,
    `    int result = a - b; // Subtraction logic`,
    `    printf("Subtraction: %d\\n", result);`,
    `    return 0;`,
    `}`
  ],
  mul: (a, b) => [
    `#include <stdio.h>`,
    `int main() {`,
    `    int a = ${a}, b = ${b};`,
    `    int result = a * b; // Multiplication logic`,
    `    printf("Multiplication: %d\\n", result);`,
    `    return 0;`,
    `}`
  ],
  div: (a, b) => b === 0 ? 
    [`#include <stdio.h>`, `int main() {`, `    // Division by zero error`, `    printf("Error: Cannot divide by zero!\\n");`, `    return 0;`, `}`] :
    [`#include <stdio.h>`, `int main() {`, `    int a = ${a}, b = ${b};`, `    int result = a / b; // Division logic`, `    printf("Division: %d\\n", result);`, `    return 0;`, `}`],
  analyze: (num) => [
    `#include <stdio.h>`,
    `#include <math.h>`,
    `int main() {`,
    `    int n = ${num}; // Input number`,
    `    // Check prime`,
    `    int isPrime = (n > 1); for(int i=2; i*i<=n; i++) if(n%i==0) isPrime=0;`,
    `    // Even/Odd`,
    `    char* type = (n%2==0)? "Even":"Odd";`,
    `    // Reverse & Sum digits`,
    `    int temp=n, rev=0, sum=0; while(temp>0){ rev=rev*10+temp%10; sum+=temp%10; temp/=10; }`,
    `    printf("Prime:%s Type:%s Rev:%d Sum:%d\\n", isPrime?"Yes":"No", type, rev, sum);`,
    `    return 0;`,
    `}`
  ],
  table: (num) => [
    `#include <stdio.h>`,
    `int main() {`,
    `    int n = ${num}; // Input for table`,
    `    for(int i=1; i<=10; i++) { // Loop 1 to 10`,
    `        printf("%d x %d = %d\\n", n, i, n*i);`,
    `    }`,
    `    return 0;`,
    `}`
  ]
};

for (const btn of document.querySelectorAll(".actions-row .action-btn")) {
  btn.addEventListener("click", async () => {
    const num1 = getNumber("calcNum1");
    const num2 = getNumber("calcNum2");

    if (num1 === null || num2 === null || Number.isNaN(num1) || Number.isNaN(num2)) {
      setResult(calcResult, "Please enter valid numbers.", true);
      calcLogic.innerHTML = '<span class="comment-highlight">/* Error: No inputs - use scanf("%d %d", &a, &b); */</span>';
      return;
    }

    const op = btn.dataset.op;
    const lines = simpleCLogic[op](num1, num2);

    try {
      const dataPromise = callApi("/calculate", { operation: op, num1, num2 });
      await animateLines(calcLogic, lines);
      const data = await dataPromise;
      setResult(calcResult, `Result: ${data.result}`);
      calcLogic.innerHTML += '<br><span class="comment-highlight">/* Backend executed C & returned result */</span>';
    } catch (err) {
      setResult(calcResult, `Error: ${err.message}`, true);
      calcLogic.innerHTML += '<br><span class="comment-highlight">/* C program error occurred */</span>';
    }
  });
}

document.getElementById("analyzeBtn").addEventListener("click", async () => {
  const num = getNumber("analyzeNum");
  if (num === null || Number.isNaN(num)) {
    setResult(analyzeResult, "Please enter a number.", true);
    analyzeLogic.innerHTML = '<span class="comment-highlight">/* Error: scanf("%d", &n); needed */</span>';
    return;
  }

  const lines = simpleCLogic.analyze(num);

  try {
    const dataPromise = callApi("/analyze", { num });
    await animateLines(analyzeLogic, lines);
    const data = await dataPromise;

    const text = `Prime: ${data.prime}\\nType: ${data.evenOdd}\\nReverse: ${data.reverse}\\nSum: ${data.sumDigits}\\nPalindrome: ${data.palindrome}`;
    setResult(analyzeResult, text);
  } catch (err) {
    setResult(analyzeResult, `Error: ${err.message}`, true);
  }
});

document.getElementById("tableBtn").addEventListener("click", async () => {
  const num = getNumber("tableNum");
  if (num === null || Number.isNaN(num)) {
    setResult(tableResult, "Please enter a number.", true);
    tableLogic.innerHTML = '<span class="comment-highlight">/* Error: scanf("%d", &n); */</span>';
    return;
  }

  const lines = simpleCLogic.table(num);

  try {
    const dataPromise = callApi("/table", { num });
    await animateLines(tableLogic, lines);
    const data = await dataPromise;
    setResult(tableResult, data.table.join("\\n"));
  } catch (err) {
    setResult(tableResult, `Error: ${err.message}`, true);
  }
});
