
const GEMINI_API_KEY = process.env.GEMINI_API_KEY;
const MODEL = "gemini-3.8-flash";

function buildPrompt(body) {
  const {
    mode = "DPP",
    exam = "General",
    subject = "Mathematics",
    chapter,
    topic,
    subtopic,
    count = 10,
    difficulty = "Mixed",
    questionType = "MCQ",
    marks = 1,
    title = "",
    sourceStyle = "Original",
    includeSolutions = true
  } = body;

  return `
You are a senior Mathematics question paper setter and subject matter expert.

TASK:
Generate exactly ${Math.max(1, Math.min(100, Number(count) || 10))} high-quality Mathematics questions.

EXAM: ${exam}
SUBJECT: ${subject}
MODE: ${mode}
CHAPTER: ${chapter}
TOPIC: ${topic}
SUBTOPIC: ${subtopic}
DIFFICULTY: ${difficulty}
QUESTION TYPE: ${questionType}
MARKS PER QUESTION: ${marks}
TITLE: ${title}
QUESTION STYLE: ${sourceStyle}
INCLUDE SOLUTIONS: ${includeSolutions ? "YES" : "NO"}

STRICT INSTRUCTIONS:
1. Questions must belong to the given chapter, topic and subtopic.
2. Maintain the standard and difficulty of the selected examination.
3. Use correct mathematical notation and accurate calculations.
4. Do not create duplicate or nearly identical questions.
5. MCQ questions must have exactly four options.
6. Every question must have a correct answer.
7. Give step-by-step mathematical solutions when requested.
8. Do not invent textbook references or previous year exam labels.
9. Ensure all mathematical expressions are valid and unambiguous.
10. Return ONLY valid JSON. Do not use Markdown or code fences.

OUTPUT FORMAT:
{
  "paperTitle": "Title of the question paper",
  "questions": [
    {
      "question": "Question text",
      "options": ["Option A", "Option B", "Option C", "Option D"],
      "answer": "Correct answer",
      "solution": "Step-by-step solution",
      "difficulty": "Easy",
      "marks": 1
    }
  ]
}

For non-MCQ questions, options can be an empty array.
If solutions are disabled, return an empty solution string.
Return exactly the requested number of questions.
`;
}

function extractJson(text) {
  let cleaned = String(text || "").trim();

  cleaned = cleaned
    .replace(/^```json\s*/i, "")
    .replace(/^```\s*/i, "")
    .replace(/\s*```$/i, "")
    .trim();

  try {
    return JSON.parse(cleaned);
  } catch (error) {
    const start = cleaned.indexOf("{");
    const end = cleaned.lastIndexOf("}");

    if (start === -1 || end === -1) {
      throw new Error("Gemini returned invalid JSON.");
    }

    return JSON.parse(cleaned.slice(start, end + 1));
  }
}

async function callGemini(prompt) {
  const url =
    `https://generativelanguage.googleapis.com/v1beta/models/${MODEL}:generateContent`;

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 45000);

  try {
    const response = await fetch(url, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-goog-api-key": GEMINI_API_KEY
      },
      body: JSON.stringify({
        contents: [
          {
            role: "user",
            parts: [{ text: prompt }]
          }
        ],
        generationConfig: {
          temperature: 0.7,
          responseMimeType: "application/json",
          maxOutputTokens: 8192
        }
      }),
      signal: controller.signal
    });

    const data = await response.json();

    if (!response.ok) {
      const error = new Error(
        data?.error?.message || `Gemini API error: ${response.status}`
      );
      error.status = response.status;
      throw error;
    }

    const generatedText =
      data?.candidates?.[0]?.content?.parts
        ?.map(part => part.text || "")
        .join("");

    if (!generatedText) {
      throw new Error(
        data?.promptFeedback?.blockReason
          ? `Request blocked: ${data.promptFeedback.blockReason}`
          : "Gemini returned an empty response."
      );
    }

    return extractJson(generatedText);
  } finally {
    clearTimeout(timeout);
  }
}

module.exports = async function handler(req, res) {
  res.setHeader("Content-Type", "application/json");

  if (req.method !== "POST") {
    return res.status(405).json({
      success: false,
      error: "Only POST requests are allowed."
    });
  }

  if (!GEMINI_API_KEY) {
    return res.status(500).json({
      success: false,
      error: "GEMINI_API_KEY is missing in Vercel Environment Variables."
    });
  }

  try {
    const body =
      typeof req.body === "string"
        ? JSON.parse(req.body)
        : req.body || {};

    const {
      chapter,
      topic,
      subtopic,
      count = 10,
      includeSolutions = true
    } = body;

    if (!chapter || !topic || !subtopic) {
      return res.status(400).json({
        success: false,
        error: "Chapter, Topic and Subtopic are required."
      });
    }

    const safeCount = Math.max(
      1,
      Math.min(100, Number(count) || 10)
    );

    const prompt = buildPrompt({
      ...body,
      count: safeCount
    });

    let result;

    try {
      result = await callGemini(prompt);
    } catch (firstError) {
      // Retry only temporary server/rate-limit failures.
      if (![429, 500, 502, 503, 504].includes(firstError.status)) {
        throw firstError;
      }

      await new Promise(resolve => setTimeout(resolve, 1200));
      result = await callGemini(prompt);
    }

    if (!result || !Array.isArray(result.questions)) {
      throw new Error("Gemini response does not contain a questions array.");
    }

    const questions = result.questions.map((q, index) => ({
      question: String(q.question || ""),
      options: Array.isArray(q.options)
        ? q.options.map(option => String(option))
        : [],
      answer: String(q.answer || ""),
      solution: includeSolutions
        ? String(q.solution || "")
        : "",
      difficulty: String(q.difficulty || body.difficulty || "Medium"),
      marks: Number(q.marks) || Number(body.marks) || 1
    })).filter(q => q.question.trim() && q.answer.trim());

    if (questions.length === 0) {
      throw new Error("No valid questions were generated. Please try again.");
    }

    return res.status(200).json({
      success: true,
      paperTitle: result.paperTitle || body.title || "Mathematics Questions",
      questions,
      model: MODEL
    });

  } catch (error) {
    console.error("Gemini generation error:", {
      message: error.message,
      status: error.status || null
    });

    const status = error.status || 500;

    return res.status(
      [400, 401, 403, 404, 429].includes(status)
        ? status
        : 503
    ).json({
      success: false,
      error:
        error.name === "AbortError"
          ? "Gemini request timed out. Please try again."
          : error.message || "Question generation failed.",
      details: error.status || error.name || "Unknown error",
      model: MODEL
    });
  }
};
