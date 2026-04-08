# Multi-Utility Number Analyzer Web App

A complete full-stack mini project with:
- **Frontend:** HTML, CSS, Vanilla JavaScript
- **Backend:** Node.js + Express
- **Core Logic Engine:** C program executed from Node.js using `child_process.exec`

## Project Structure

```text
NUMORA-NUMerical-Operations-Research-Assistant-/
├── frontend/
│   ├── index.html
│   ├── style.css
│   └── script.js
├── backend/
│   ├── server.js
│   └── package.json
├── c-program/
│   └── program.c
└── README.md
```

## Features

1. **Calculator**
   - Add, Subtract, Multiply, Divide
2. **Number Analyzer (C logic)**
   - Prime check
   - Even/Odd check
   - Reverse number
   - Sum of digits
   - Palindrome check
3. **Table Generator**
   - Multiplication table (1 to 10)

## Setup and Run

### 1) Compile C Program

From project root:

```bash
gcc c-program/program.c -o c-program/program -lm
```

### 2) Install Backend Dependencies

```bash
cd backend
npm install
```

### 3) Run Node Server

```bash
npm start
```

Server runs at:

```text
http://localhost:3000
```

### 4) Open Website

Open in browser:

```text
http://localhost:3000
```

## API Endpoints

- `POST /calculate`
  - Body: `{ "operation": "add|sub|mul|div", "num1": 10, "num2": 2 }`
- `POST /analyze`
  - Body: `{ "num": 121 }`
- `POST /table`
  - Body: `{ "num": 7 }`

## Notes

- Loading indicator appears for backend calls.
- Inputs are validated on both frontend and backend.
- C program prints structured output for easy parsing in Node.js.
