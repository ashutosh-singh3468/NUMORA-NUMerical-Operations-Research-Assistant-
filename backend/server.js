const express = require("express");
const cors = require("cors");
const { execFile } = require("child_process");
const { existsSync } = require("fs");
const path = require("path");
const { spawnSync } = require("child_process");

const app = express();
const PORT = 3000;
const cProgramSource = path.join(__dirname, "..", "c-program", "program.c");
const cExecutable = path.join(__dirname, "..", "c-program", "program.exe");

function ensureCExecutable() {
  if (!existsSync(cExecutable)) {
    const compile = spawnSync(
      "gcc",
      [cProgramSource, "-O2", "-lm", "-o", cExecutable],
      { encoding: "utf8" }
    );

    if (compile.status !== 0) {
      const errorOutput = (compile.stderr || compile.stdout || "Compilation failed").trim();
      throw new Error(`Unable to compile analyzer backend binary: ${errorOutput}`);
    }
  } else {
    console.log('Using existing C executable:', cExecutable);
  }
}

ensureCExecutable();

app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, "..", "frontend")));

function runCProgram(args) {
  return new Promise((resolve, reject) => {
    execFile(cExecutable, args, (error, stdout, stderr) => {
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
    const output = await runCProgram(["calc", operation, String(num1), String(num2)]);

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
  const { type, operation, input, secondInput } = req.body;

  if (!["number", "string"].includes(type) || !operation || typeof input !== "string") {
    return res.status(400).json({ error: "type, operation and input are required." });
  }

  try {
    const args = type === "number"
      ? ["numcheck", operation, input]
      : ["strcheck", operation, input, secondInput || ""];

    const output = await runCProgram(args);

    if (output.startsWith("ERROR|")) {
      return res.status(400).json({ error: output.split("|")[1] });
    }

    const [tag, ...rest] = output.split("|");
    if (tag !== "ANALYZE") {
      return res.status(500).json({ error: "Unexpected analyzer output." });
    }

    return res.json({ resultText: rest.join("\n") });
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
    const output = await runCProgram(["table", String(num)]);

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
