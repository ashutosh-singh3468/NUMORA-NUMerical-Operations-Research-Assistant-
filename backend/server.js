const express = require("express");
const cors = require("cors");
const { exec } = require("child_process");
const path = require("path");

const app = express();
const PORT = 3000;
const cExecutable = path.join(__dirname, "..", "c-program", "program");

app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, "..", "frontend")));

function execCommand(command) {
  return new Promise((resolve, reject) => {
    exec(command, (error, stdout, stderr) => {
      if (error) {
        reject(new Error(stderr || stdout || error.message));
        return;
      }
      resolve(stdout.trim());
    });
  });
}

app.post("/calculate", async (req, res) => {
  const { operation, num1, num2 } = req.body;

  if (!operation || typeof num1 !== "number" || typeof num2 !== "number") {
    return res.status(400).json({ error: "operation, num1 and num2 are required." });
  }

  try {
    const command = `${cExecutable} calc ${operation} ${num1} ${num2}`;
    const output = await execCommand(command);

    if (output.startsWith("ERROR|")) {
      return res.status(400).json({ error: output.split("|")[1] });
    }

    const parts = output.split("|");
    const result = Number(parts[1]);
    return res.json({ result });
  } catch (error) {
    return res.status(500).json({ error: error.message });
  }
});

app.post("/analyze", async (req, res) => {
  const { num } = req.body;

  if (typeof num !== "number") {
    return res.status(400).json({ error: "num is required." });
  }

  try {
    const command = `${cExecutable} analyze ${num}`;
    const output = await execCommand(command);

    if (output.startsWith("ERROR|")) {
      return res.status(400).json({ error: output.split("|")[1] });
    }

    const [tag, number, prime, evenOdd, reverse, sumDigits, palindrome] = output.split("|");
    if (tag !== "ANALYZE") {
      return res.status(500).json({ error: "Unexpected analyzer output." });
    }

    return res.json({
      number: Number(number),
      prime,
      evenOdd,
      reverse: Number(reverse),
      sumDigits: Number(sumDigits),
      palindrome,
    });
  } catch (error) {
    return res.status(500).json({ error: error.message });
  }
});

app.post("/table", async (req, res) => {
  const { num } = req.body;

  if (typeof num !== "number") {
    return res.status(400).json({ error: "num is required." });
  }

  try {
    const command = `${cExecutable} table ${num}`;
    const output = await execCommand(command);

    if (output.startsWith("ERROR|")) {
      return res.status(400).json({ error: output.split("|")[1] });
    }

    const table = output
      .split("\n")
      .filter((line) => line.startsWith("TABLE|"))
      .map((line) => line.split("|")[1]);

    return res.json({ table });
  } catch (error) {
    return res.status(500).json({ error: error.message });
  }
});

app.listen(PORT, () => {
  console.log(`Server running at http://localhost:${PORT}`);
});
