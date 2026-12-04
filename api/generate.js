
const API_KEY = process.env.GEMINI_API_KEY;

// Current Gemini model IDs
const MODELS = [
  "gemini-3.8-flash",
  "gemini-3.5-flash-lite"
];

function buildPrompt(body) {
  const count = Math.max(1, Math.min(100, Number(body.count) || 10));

  return String.raw`
You are an expert Mathematics Subject Matter Expert and examination question setter.

Generate exactly ${count} Mathematics questions.

EXAM: ${body.exam || "General"}
SUBJECT: ${body.subject || "Mathematics"}
MODE: ${body.mode || "DPP"}
CHAPTER: ${body.chapter || ""}
TOPIC: ${body.topic || "All topics"}
SUBTOPIC: ${body.subtopic || "All subtopics"}
DIFFICULTY: ${body.difficulty || "Mixed"}
QUESTION TYPE: ${body.questionType || "MCQ"}
MARKS: ${body.marks || 1}
TITLE: ${body.title || "Mathematics Practice"}
STYLE: ${body.sourceStyle || "Original"}

SOLUTIONS:
${body.includeSolutions === false
  ? "Return empty solution strings."
  : "Give concise mathematical solutions in maximum 6 to 7 meaningful lines."}

MATHEMATICAL FORMATTING:
- Use LaTeX for every mathematical expression.
- Inline math must use \( ... \).
- Display math must use \[ ... \].
- Use correct LaTeX commands for fractions, roots, integrals, limits, matrices and Greek symbols.
- Do not write raw mathematical notation outside math delimiters.
- Preserve all mathematical symbols correctly.
- JSON strings MUST escape every LaTeX backslash correctly.
  Example: "\\\\(x^2\\\\)" in JSON represents \(x^2\).

QUESTION RULES:
- Generate exactly ${count} different questions.
- Follow the selected chapter, topic and subtopic.
- Verify calculations and answers.
- MCQs must contain exactly four options.
- Non-MCQ questions must have options as [].
- Every question must have a correct answer.
- Do not invent previous-year labels.

SOLUTION RULES:
- Maximum 6 to 7 meaningful lines.
- Do not use Step 1, Step 2 or numbered steps.
- No bullets or step labels.
- Show continuous mathematical working.
- Put important equations on separate lines.
- End with the final answer.

Return ONLY valid JSON. No Markdown fences and no additional explanation.

Required structure:
{
  "paperTitle": "Mathematics Practice",
  "questions": [
    {
      "question": "Question text with LaTeX",
      "options": ["Option A", "Option B", "Option C", "Option D"],
      "answer": "Correct answer",
      "solution": "Mathematical solution",
      "difficulty": "Medium",
      "marks": 1
    }
  ]
}
`;
}

// Repair common unescaped LaTeX commands in model JSON
function repairLatexEscapes(text) {
  const commands = [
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

  const pattern = new RegExp(
    "(^|[^\\\\])\\\\(" + commands.join("|") + ")\\b",
    "g"
  );

  return text.replace(pattern, (match, prefix, command) => {
    return prefix + "\\\\" + command;
  });
}

function parseGeminiJSON(value) {
  let text = String(value || "").trim();

  text = text
    .replace(/^```json\s*/i, "")
    .replace(/^```\s*/i, "")
    .replace(/\s*```$/i, "");

  const start = text.indexOf("{");
  const end = text.lastIndexOf("}");

  if (start === -1 || end === -1 || end <= start) {
    throw new Error("Gemini did not return a valid JSON object.");
  }

  text = text.slice(start, end + 1);
  text = repairLatexEscapes(text);

  try {
    return JSON.parse(text);
  } catch (error) {
    console.error("Gemini JSON parsing error:", error.message);
    console.error("Gemini response preview:", text.slice(0, 1500));

    throw new Error(
      "Gemini returned malformed JSON. Please try generating again."
    );
  }
}

async function callGemini(model, prompt) {
  const controller = new AbortController();

  const timeout = setTimeout(() => {
    controller.abort();
  }, 50000);

  try {
    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-goog-api-key": API_KEY
        },
        body: JSON.stringify({
          contents: [
            {
              role: "user",
              parts: [{ text: prompt }]
            }
          ],
          generationConfig: {
            temperature: 0.3,
            responseMimeType: "application/json",
            maxOutputTokens: 8192
          }
        }),
        signal: controller.signal
      }
    );

    const responseText = await response.text();

    let data;

    try {
      data = JSON.parse(responseText);
    } catch {
      throw new Error(
        "Gemini API returned invalid response: " +
        responseText.slice(0, 300)
      );
    }

    if (!response.ok) {
      const error = new Error(
        data?.error?.message || `Gemini API error ${response.status}`
      );

      error.status = response.status;
      throw error;
    }

    const candidate = data?.candidates?.[0];

    if (!candidate) {
      throw new Error(
        "Gemini returned no candidate. Finish reason: " +
        (candidate?.finishReason || "Unknown")
      );
    }

    if (candidate.finishReason === "MAX_TOKENS") {
      throw new Error(
        "Gemini response reached the token limit. Reduce question count."
      );
    }

    const generatedText = candidate.content?.parts
      ?.map(part => part.text || "")
      .join("");

    if (!generatedText) {
      throw new Error("Gemini returned an empty response.");
    }

    return parseGeminiJSON(generatedText);

  } finally {
    clearTimeout(timeout);
  }
}

export default async function handler(req, res) {
  res.setHeader("Content-Type", "application/json; charset=utf-8");

  if (req.method !== "POST") {
    return res.status(405).json({
      success: false,
      error: "POST method required."
    });
  }

  if (!API_KEY) {
    return res.status(500).json({
      success: false,
      error: "GEMINI_API_KEY is missing in Vercel Environment Variables."
    });
  }

  try {
    const body = typeof req.body === "string"
      ? JSON.parse(req.body)
      : (req.body || {});

    if (!body.chapter) {
      return res.status(400).json({
        success: false,
        error: "Please select a chapter."
      });
    }

    const prompt = buildPrompt(body);

    let result = null;
    let selectedModel = null;
    let lastError = null;

    for (const model of MODELS) {
      try {
        console.log("Trying Gemini model:", model);

        result = await callGemini(model, prompt);
        selectedModel = model;
        break;

      } catch (error) {
        lastError = error;

        console.error("Gemini model failed:", {
          model,
          status: error.status || null,
          message: error.message
        });

        // Retry another model only for temporary errors
        if (
          error.status &&
          ![429, 500, 502, 503, 504].includes(error.status)
        ) {
          throw error;
        }
      }
    }

    if (!result) {
      throw lastError || new Error("All Gemini models failed.");
    }

    if (!Array.isArray(result.questions)) {
      throw new Error("Gemini response does not contain questions array.");
    }

    const questions = result.questions
      .map(q => ({
        question: String(q.question || ""),
        options: Array.isArray(q.options)
          ? q.options.map(option => String(option))
          : [],
        answer: String(q.answer || ""),
        solution: body.includeSolutions === false
          ? ""
          : String(q.solution || ""),
        difficulty: String(
          q.difficulty || body.difficulty || "Medium"
        ),
        marks: Number(q.marks) || Number(body.marks) || 1
      }))
      .filter(q =>
        q.question.trim() &&
        q.answer.trim()
      );

    if (!questions.length) {
      throw new Error("No valid questions were generated.");
    }

    return res.status(200).json({
      success: true,
      paperTitle: result.paperTitle ||
        body.title ||
        "Mathematics Practice",
      questions,
      model: selectedModel
    });

  } catch (error) {
    console.error("Generation failed:", {
      message: error.message,
      status: error.status || null,
      stack: error.stack
    });

    const status = error.status &&
      [400, 401, 403, 404, 429].includes(error.status)
      ? error.status
      : 500;

    return res.status(status).json({
      success: false,
      error: error.name === "AbortError"
        ? "Gemini request timed out. Please try again."
        : error.message || "Question generation failed.",
      details: error.status || error.name || "Unknown"
    });
  }
}
