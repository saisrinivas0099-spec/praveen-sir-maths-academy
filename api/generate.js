
const API_KEY = process.env.GEMINI_API_KEY;

const MODELS = [
  "gemini-3.8-flash",
  "gemini-3.5-flash-lite"
];

function buildPrompt(body) {
  const count = Math.max(1, Math.min(100, Number(body.count) || 10));

  return `
You are an expert Mathematics Subject Matter Expert and examination question setter.

Generate exactly ${count} Mathematics questions.

EXAM: ${body.exam || "General"}
SUBJECT: ${body.subject || "Mathematics"}
MODE: ${body.mode || "DPP"}
CHAPTER: ${body.chapter}
TOPIC: ${body.topic || "All topics in this chapter"}
SUBTOPIC: ${body.subtopic || "All subtopics in this topic"}
DIFFICULTY: ${body.difficulty || "Mixed"}
QUESTION TYPE: ${body.questionType || "MCQ"}
MARKS: ${body.marks || 1}
TITLE: ${body.title || "Mathematics Practice"}
STYLE: ${body.sourceStyle || "Original"}

SOLUTION REQUIREMENT:
${body.includeSolutions === false
  ? "Do not provide solutions. Return empty solution strings."
  : "Provide concise solutions of maximum 6 to 7 meaningful mathematical lines."}

STRICT MATHEMATICS FORMATTING:
1. Write every mathematical expression in valid LaTeX.
2. Use \\( ... \\) for inline equations.
3. Use \\[ ... \\] for display equations.
4. Never leave raw notation such as x^2, sqrt, frac, int, lim or alpha outside LaTeX delimiters.
5. Use proper LaTeX for fractions, roots, matrices, limits, integrals, summations, vectors and Greek symbols.
6. Put long equations on separate lines using display math delimiters.
7. Ensure all brackets and LaTeX commands are valid.

QUESTION RULES:
1. Follow the selected chapter, topic and subtopic.
2. Generate exactly ${count} different questions.
3. Verify mathematical calculations and answers.
4. MCQs must have exactly four options.
5. Every question must have a correct answer.
6. Avoid duplicate questions.
7. Match the selected examination level.
8. Do not invent previous-year labels.

SOLUTION RULES:
1. Maximum 6–7 meaningful lines.
2. Absolutely NO Step 1, Step 2 or any numbered steps.
3. NO bullets or step labels.
4. Show continuous mathematical working.
5. Put each important equation on a new line.
6. End with the final answer.
7. Do not add unnecessary explanations.

Return ONLY valid JSON in this format:
{
  "paperTitle": "Mathematics Practice",
  "questions": [
    {
      "question": "Question with LaTeX delimiters",
      "options": [
        "Option A",
        "Option B",
        "Option C",
        "Option D"
      ],
      "answer": "Correct answer in LaTeX",
      "solution": "Continuous 6-7 line solution without numbering",
      "difficulty": "Medium",
      "marks": 1
    }
  ]
}

For non-MCQ questions, options must be [].
`;
}

function parseJSON(value) {
  let text = String(value || "").trim()
    .replace(/^\\\`\\\`\\\`json\\s*/i, "")
    .replace(/^\\\`\\\`\\\`\\s*/i, "")
    .replace(/\\s*\\\`\\\`\\\`$/, "");

  try {
    return JSON.parse(text);
  } catch {
    const start = text.indexOf("{");
    const end = text.lastIndexOf("}");

    if (start < 0 || end < 0) {
      throw new Error("Invalid JSON returned by Gemini.");
    }

    return JSON.parse(text.slice(start, end + 1));
  }
}

async function callModel(model, prompt) {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 25000);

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
          contents: [{
            role: "user",
            parts: [{ text: prompt }]
          }],
          generationConfig: {
            temperature: 0.4,
            responseMimeType: "application/json",
            maxOutputTokens: 8192
          }
        }),
        signal: controller.signal
      }
    );

    const data = await response.json();

    if (!response.ok) {
      const error = new Error(
        data?.error?.message || `Gemini error ${response.status}`
      );
      error.status = response.status;
      throw error;
    }

    const generatedText = data?.candidates?.[0]?.content?.parts
      ?.map(part => part.text || "")
      .join("");

    if (!generatedText) {
      throw new Error("Gemini returned an empty response.");
    }

    return parseJSON(generatedText);

  } finally {
    clearTimeout(timeout);
  }
}

export default async function handler(req, res) {
  res.setHeader("Content-Type", "application/json");

  if (req.method !== "POST") {
    return res.status(405).json({
      success: false,
      error: "POST method required."
    });
  }

  if (!API_KEY) {
    return res.status(500).json({
      success: false,
      error: "GEMINI_API_KEY is missing."
    });
  }

  try {
    const body = typeof req.body === "string"
      ? JSON.parse(req.body)
      : (req.body || {});

    if (!body.chapter) {
      return res.status(400).json({
        success: false,
        error: "Chapter is required."
      });
    }

    const prompt = buildPrompt(body);

    let result = null;
    let selectedModel = null;
    let lastError = null;

    for (const model of MODELS) {
      try {
        console.log("Trying Gemini model:", model);

        result = await callModel(model, prompt);
        selectedModel = model;
        break;

      } catch (error) {
        lastError = error;

        console.error("Model failed:", {
          model,
          status: error.status || null,
          message: error.message
        });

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
      throw new Error("Questions array missing.");
    }

    const questions = result.questions
      .map(q => ({
        question: String(q.question || ""),
        options: Array.isArray(q.options)
          ? q.options.map(String)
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
      .filter(q => q.question.trim() && q.answer.trim());

    if (!questions.length) {
      throw new Error("No valid questions generated.");
    }

    return res.status(200).json({
      success: true,
      paperTitle: result.paperTitle ||
        body.title ||
        "Mathematics Questions",
      questions,
      model: selectedModel
    });

  } catch (error) {
    console.error("Generation failed:", {
      message: error.message,
      status: error.status || null
    });

    return res.status(
      [400, 401, 403, 404, 429].includes(error.status)
        ? error.status
        : 503
    ).json({
      success: false,
      error: error.name === "AbortError"
        ? "Gemini request timed out."
        : error.message || "Generation failed.",
      details: error.status || error.name || "Unknown",
      modelsTried: MODELS
    });
  }
}
