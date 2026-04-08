const loader = document.getElementById("loader");
const tabButtons = document.querySelectorAll(".tab-btn");
const tabPanels = document.querySelectorAll(".tab-panel");

const calcResult = document.getElementById("calcResult");
const analyzeResult = document.getElementById("analyzeResult");
const tableResult = document.getElementById("tableResult");

const calcLogic = document.getElementById("calcLogic");
const analyzeLogic = document.getElementById("analyzeLogic");
const tableLogic = document.getElementById("tableLogic");

const analyzerType = document.getElementById("analyzerType");
const analyzerOption = document.getElementById("analyzerOption");
const analyzerInput = document.getElementById("analyzerInput");
const anagramGroup = document.getElementById("anagramGroup");
const analyzerSecondInput = document.getElementById("analyzerSecondInput");

const analyzerOptions = {
  number: [
    ["armstrong", "Armstrong Number Check"],
    ["perfect", "Perfect Number Check"],
    ["strong", "Strong Number Check"],
    ["fibonacci", "Fibonacci Sequence Analysis"],
    ["digitfreq", "Number Frequency (digit count)"],
    ["dec2bin", "Decimal → Binary Conversion"],
    ["bin2dec", "Binary → Decimal Conversion"]
  ],
  string: [
    ["vowelconsonant", "Vowel & Consonant Count"],
    ["wordcount", "Word Count"],
    ["charfreq", "Character Frequency"],
    ["palindrome", "Palindrome String Check"],
    ["anagram", "Anagram Check"],
    ["longestword", "Longest Word Finder"]
  ]
};

const analyzerLogicLibrary = {
  armstrong: (value) => [
    '#include <stdio.h>',
    'int main(){',
    `  int n=${value}, temp=n, sum=0, r;`,
    '  while(temp!=0){ r=temp%10; sum += r*r*r; temp/=10; }',
    '  printf(sum==n?"Armstrong":"Not Armstrong");',
    '}'
  ],
  perfect: (value) => [
    '#include <stdio.h>',
    'int main(){',
    `  int n=${value}, sum=0;`,
    '  for(int i=1;i<n;i++) if(n%i==0) sum+=i;',
    '  printf(sum==n?"Perfect":"Not Perfect");',
    '}'
  ],
  strong: (value) => [
    '#include <stdio.h>',
    'int main(){',
    `  int n=${value}, temp=n, sum=0;`,
    '  while(temp!=0){ int d=temp%10, f=1; for(int i=1;i<=d;i++) f*=i; sum+=f; temp/=10; }',
    '  printf(sum==n?"Strong":"Not Strong");',
    '}'
  ],
  fibonacci: (value) => [
    '#include <stdio.h>',
    'int main(){',
    `  int n=${value}, a=0, b=1, c=0;`,
    '  while(b<n){ c=a+b; a=b; b=c; }',
    '  printf((n==0||b==n)?"Fibonacci":"Not Fibonacci");',
    '}'
  ],
  digitfreq: (value) => [
    '#include <stdio.h>',
    'int main(){',
    `  int n=${value}, freq[10]={0};`,
    '  do{ freq[n%10]++; n/=10; }while(n>0);',
    '  // print each digit frequency',
    '}'
  ],
  dec2bin: (value) => [
    '#include <stdio.h>',
    'int main(){',
    `  int n=${value};`,
    '  // repeatedly divide by 2 and collect remainders',
    '}'
  ],
  bin2dec: (value) => [
    '#include <stdio.h>',
    'int main(){',
    `  char bin[]="${value}"; int dec=0;`,
    '  // dec = dec*2 + (bin[i]-\'0\')',
    '}'
  ],
  vowelconsonant: (value) => [
    '#include <ctype.h>',
    'int main(){',
    `  char str[]="${value}"; int v=0,c=0;`,
    '  // count vowels and consonants',
    '}'
  ],
  wordcount: (value) => [
    '#include <ctype.h>',
    'int main(){',
    `  char str[]="${value}"; int words=0;`,
    '  // detect word boundaries by whitespace',
    '}'
  ],
  charfreq: (value) => [
    '#include <stdio.h>',
    'int main(){',
    `  char str[]="${value}"; int freq[256]={0};`,
    '  // freq[(unsigned char)str[i]]++',
    '}'
  ],
  palindrome: (value) => [
    '#include <string.h>',
    'int main(){',
    `  char str[]="${value}";`,
    '  // compare start/end chars and ignore case',
    '}'
  ],
  anagram: (value) => [
    '#include <ctype.h>',
    'int main(){',
    `  char a[]="${value}"; char b[]="${analyzerSecondInput.value || "..."}";`,
    '  // normalize chars and compare counts',
    '}'
  ],
  longestword: (value) => [
    '#include <string.h>',
    'int main(){',
    `  char str[]="${value}";`,
    '  // scan tokens and track max length',
    '}'
  ]
};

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
    const span = document.createElement("span");
    span.innerHTML = line.replace(/\/\/.*$/gm, '<span class="comment-highlight">$&</span>');
    element.appendChild(span);
    span.outerHTML += "\\n<br>";
    await wait(500);
  }
}

async function callApi(endpoint, body) {
  showLoader(true);
  try {
    const res = await fetch(endpoint, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body)
    });

    const data = await res.json();
    if (!res.ok) throw new Error(data.error || "Request failed");
    return data;
  } finally {
    showLoader(false);
  }
}

const simpleCLogic = {
  add: (a, b) => [`#include <stdio.h>`, `int main() {`, `    int a = ${a}, b = ${b};`, `    int result = a + b; // Addition logic`, `    printf("Addition: %d\\n", result);`, `    return 0;`, `}`],
  sub: (a, b) => [`#include <stdio.h>`, `int main() {`, `    int a = ${a}, b = ${b};`, `    int result = a - b; // Subtraction logic`, `    printf("Subtraction: %d\\n", result);`, `    return 0;`, `}`],
  mul: (a, b) => [`#include <stdio.h>`, `int main() {`, `    int a = ${a}, b = ${b};`, `    int result = a * b; // Multiplication logic`, `    printf("Multiplication: %d\\n", result);`, `    return 0;`, `}`],
  div: (a, b) => b === 0 ? [`#include <stdio.h>`, `int main() {`, `    // Division by zero error`, `    return 0;`, `}`] : [`#include <stdio.h>`, `int main() {`, `    int a = ${a}, b = ${b};`, `    float result = (float)a / b; // Division logic`, `    printf("Division: %.2f\\n", result);`, `    return 0;`, `}`],
  table: (num) => [`#include <stdio.h>`, `int main() {`, `    int n = ${num};`, `    for(int i=1; i<=10; i++) printf("%d x %d = %d\\n", n, i, n*i);`, `    return 0;`, `}`]
};

function populateAnalyzerOptions() {
  const type = analyzerType.value;
  analyzerOption.innerHTML = "";

  for (const [value, label] of analyzerOptions[type]) {
    const option = document.createElement("option");
    option.value = value;
    option.textContent = label;
    analyzerOption.appendChild(option);
  }

  toggleAnagramInput();
}

function toggleAnagramInput() {
  const showAnagram = analyzerType.value === "string" && analyzerOption.value === "anagram";
  anagramGroup.classList.toggle("hidden", !showAnagram);
}

populateAnalyzerOptions();
analyzerType.addEventListener("change", populateAnalyzerOptions);
analyzerOption.addEventListener("change", toggleAnagramInput);

for (const btn of document.querySelectorAll(".actions-row .action-btn")) {
  btn.addEventListener("click", async () => {
    const num1 = getNumber("calcNum1");
    const num2 = getNumber("calcNum2");

    if (num1 === null || num2 === null || Number.isNaN(num1) || Number.isNaN(num2)) {
      setResult(calcResult, "Please enter valid numbers.", true);
      calcLogic.innerHTML = '<span class="comment-highlight">/* Error: No inputs */</span>';
      return;
    }

    const op = btn.dataset.op;
    const lines = simpleCLogic[op](num1, num2);

    try {
      const dataPromise = callApi("/calculate", { operation: op, num1, num2 });
      await animateLines(calcLogic, lines);
      const data = await dataPromise;
      setResult(calcResult, `Result: ${data.result}`);
    } catch (err) {
      setResult(calcResult, `Error: ${err.message}`, true);
    }
  });
}

document.getElementById("analyzeBtn").addEventListener("click", async () => {
  const type = analyzerType.value;
  const operation = analyzerOption.value;
  const value = analyzerInput.value.trim();
  const secondValue = analyzerSecondInput.value.trim();

  if (!value) {
    setResult(analyzeResult, "Please enter an input value.", true);
    return;
  }

  if (type === "number" && !/^-?\d+$/.test(value)) {
    setResult(analyzeResult, "Number analysis expects an integer input.", true);
    return;
  }

  if (type === "number" && operation === "bin2dec" && !/^[01]+$/.test(value)) {
    setResult(analyzeResult, "Binary input must contain only 0 and 1.", true);
    return;
  }

  if (type === "string" && operation === "anagram" && !secondValue) {
    setResult(analyzeResult, "Please enter second string for anagram check.", true);
    return;
  }

  const lines = (analyzerLogicLibrary[operation] || (() => ["// Logic unavailable"]))(value);

  try {
    const payload = { type, operation, input: value, secondInput: secondValue };
    const dataPromise = callApi("/analyze", payload);
    await animateLines(analyzeLogic, lines);
    const data = await dataPromise;
    setResult(analyzeResult, data.resultText);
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
    setResult(tableResult, data.table.join("\n"));
  } catch (err) {
    setResult(tableResult, `Error: ${err.message}`, true);
  }
});
