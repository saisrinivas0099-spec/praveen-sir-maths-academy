function parseJSON(value) {
  let text = String(value || "").trim()
    .replace(/^```json\s*/i, "")
    .replace(/^```\s*/i, "")
    .replace(/\s*```$/, "");

  const start = text.indexOf("{");
  const end = text.lastIndexOf("}");

  if (start < 0 || end < 0) {
    throw new Error("Gemini returned invalid JSON.");
  }

  text = text.slice(start, end + 1);

  // Escape raw LaTeX backslashes inside JSON strings
  const latexCommands =
    /\\(frac|dfrac|tfrac|sqrt|text|times|theta|alpha|beta|gamma|delta|pi|lim|log|sin|cos|tan|cot|sec|cosec|int|sum|prod|infty|neq|leq|geq|rightarrow|leftarrow|begin|end|cdot|overline|vec|hat|bar|binom|partial|in|notin|therefore|because|pm|mp|matrix|quad|qquad)\b/g;

  text = text.replace(latexCommands, "\\\\$1");

  // Escape unsupported JSON backslash sequences
  let repaired = "";
  let inString = false;

  for (let i = 0; i < text.length; i++) {
    const ch = text[i];

    if (ch === '"' && (i === 0 || text[i - 1] !== "\\")) {
      inString = !inString;
    }

    if (inString && ch === "\\") {
      const next = text[i + 1];

      if (next && !/["\\/bfnrtu]/.test(next)) {
        repaired += "\\\\";
        continue;
      }
    }

    repaired += ch;
  }

  try {
    return JSON.parse(repaired);
  } catch (error) {
    console.error("JSON parsing failed:", error.message);
    throw new Error("Gemini returned malformed JSON. Please generate again.");
  }
}
