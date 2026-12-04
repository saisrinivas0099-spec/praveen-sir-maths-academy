
function parseGeminiJSON(value) {
  let text = String(value || "").trim();

  text = text
    .replace(/^```json\s*/i, "")
    .replace(/^```\s*/i, "")
    .replace(/\s*```$/i, "");

  const start = text.indexOf("{");
  const end = text.lastIndexOf("}");

  if (start < 0 || end < start) {
    throw new Error("Gemini did not return a JSON object.");
  }

  text = text.slice(start, end + 1);

  let fixed = "";
  let inString = false;

  const latexCommands = [
    "frac", "dfrac", "tfrac", "sqrt", "text", "mathrm",
    "mathbf", "mathbb", "mathcal", "operatorname",
    "times", "theta", "alpha", "beta", "gamma", "delta",
    "epsilon", "lambda", "mu", "sigma", "omega", "pi",
    "neq", "ne", "leq", "geq", "approx", "equiv",
    "infty", "lim", "log", "ln", "sin", "cos", "tan",
    "cot", "sec", "cosec", "int", "iint", "sum", "prod",
    "begin", "end", "left", "right", "cdot", "overline",
    "underline", "vec", "hat", "bar", "binom", "partial",
    "in", "notin", "therefore", "because", "pm", "mp",
    "quad", "qquad", "rightarrow", "leftarrow", "Rightarrow",
    "degree", "circ", "perp", "parallel", "angle"
  ];

  for (let i = 0; i < text.length; i++) {
    const ch = text[i];

    if (ch === '"' && (i === 0 || text[i - 1] !== "\\")) {
      inString = !inString;
      fixed += ch;
      continue;
    }

    if (inString && ch === "\\") {
      const remaining = text.slice(i + 1);
      const command = latexCommands.find(
        name => remaining.startsWith(name) &&
          !/[a-zA-Z]/.test(remaining[name.length] || "")
      );

      if (command) {
        fixed += "\\\\" + command;
        i += command.length;
        continue;
      }

      const next = text[i + 1];

      if (next && /["\\/bfnrt]/.test(next)) {
        fixed += ch + next;
        i++;
        continue;
      }

      if (next === "u" && /^[0-9a-fA-F]{4}$/.test(text.slice(i + 2, i + 6))) {
        fixed += text.slice(i, i + 6);
        i += 5;
        continue;
      }

      // Escape any other raw backslash
      fixed += "\\\\";
      continue;
    }

    // JSON strings cannot contain unescaped newlines or tabs
    if (inString && ch === "\n") {
      fixed += "\\n";
      continue;
    }

    if (inString && ch === "\r") {
      fixed += "\\r";
      continue;
    }

    if (inString && ch === "\t") {
      fixed += "\\t";
      continue;
    }

    fixed += ch;
  }

  try {
    return JSON.parse(fixed);
  } catch (error) {
    console.error("JSON parse error:", error.message);
    console.error("RAW GEMINI OUTPUT:", text.slice(0, 3000));

    throw new Error(
      "Gemini JSON formatting failed. Please try generating again."
    );
  }
}
