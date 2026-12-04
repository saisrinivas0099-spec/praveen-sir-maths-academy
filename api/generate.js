
const GEMINI_API_KEY = process.env.GEMINI_API_KEY;
const MODEL = "gemini-3.8-flash";

function buildPrompt(body) {
  return `
You are an expert Mathematics Subject Matter Expert and examination question setter.

Generate exactly ${Math.max(1, Math.min(100, Number(body.count) || 10))} original Mathematics questions.

EXAM: ${body.exam || "General"}
SUBJECT: ${body.subject || "Mathematics"}
MODE: ${body.mode || "DPP"}
CHAPTER: ${body.chapter}
TOPIC: ${body.topic}
SUBTOPIC: ${body.subtopic}
DIFFICULTY: ${body.difficulty || "Mixed"}
QUESTION TYPE: ${body.questionType || "MCQ"}
MARKS: ${body.marks || 1}
TITLE: ${body.title || "Mathematics Practice"}
STYLE: ${body.sourceStyle || "Original"}
INCLUDE SOLUTIONS: ${body.includeSolutions !== false ? "YES" : "NO"}

RULES:
1. Questions must strictly follow the selected chapter, topic and subtopic.
2. Use correct mathematical calculations.
3. Avoid duplicate questions.
4. MCQs must have four options.
5. Every question must have a correct answer.
6. Provide step-by-step solutions if requested.
7. Do not invent previous year question labels.
8. Return only valid JSON without Markdown.

JSON FORMAT:
{
  "paperTitle": "Mathematics Practice",
  "questions": [
    {
      "question": "Question text",
      "options": ["A", "B", "C", "D"],
      "answer": "Correct answer",
      "solution": "Step-by-step solution",
      "difficulty": "Medium",
      "marks": 1
    }
  ]
}

For non-MCQ questions, options must be [].
Return exactly the requested number of questions.
`;
}

function parseGeminiJSON(text) {
  let cleaned = String(text || "").trim()
    .replace(/^```json\s*/i, "")
    .replace(/^```\s*/i, "")
    .replace(/\s*```$/i, "");

  try {
    return JSON.parse(cleaned);
  } catch {
    const start = cleaned.indexOf("{");
    const end = cleaned.lastIndexOf("}");

    if (start < 0 || end < 0) {
      throw new Error("Gemini returned invalid JSON.");
    }

    return JSON.parse(cleaned.slice(start, end + 1));
  }
}

async function generateWithGemini(prompt) {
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
        data?.error?.message || `Gemini API error ${response.status}`
      );
      error.status = response.status;
      throw error;
    }

    const generatedText = data?.candidates?.[0]?.content?.parts
      ?.map(part => part.text || "")
      .join("");

    if (!generatedText) {
      throw new Error(
        data?.promptFeedback?.blockReason ||
        "Gemini returned an empty response."
      );
    }

    return parseGeminiJSON(generatedText);
  } finally {
    clearTimeout(timeout);
  }
}

export default async function handler(req, res) {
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
    const body = typeof req.body === "string"
      ? JSON.parse(req.body)
      : (req.body || {});

    const {
      chapter,
      topic,
      subtopic,
      includeSolutions = true
    } = body;

    if (!chapter || !topic || !subtopic) {
      return res.status(400).json({
        success: false,
        error: "Chapter, Topic and Subtopic are required."
      });
    }

    const prompt = buildPrompt(body);

    let result;

    try {
      result = await generateWithGemini(prompt);
    } catch (firstError) {
      if (![429, 500, 502, 503, 504].includes(firstError.status)) {
        throw firstError;
      }

      await new Promise(resolve => setTimeout(resolve, 1200));
      result = await generateWithGemini(prompt);
    }

    if (!Array.isArray(result?.questions)) {
      throw new Error("Invalid response: questions array missing.");
    }

    const questions = result.questions
      .map(q => ({
        question: String(q.question || ""),
        options: Array.isArray(q.options)
          ? q.options.map(String)
          : [],
        answer: String(q.answer || ""),
        solution: includeSolutions
          ? String(q.solution || "")
          : "",
        difficulty: String(q.difficulty || body.difficulty || "Medium"),
        marks: Number(q.marks) || Number(body.marks) || 1
      }))
      .filter(q => q.question.trim() && q.answer.trim());

    if (!questions.length) {
      throw new Error("No valid questions generated.");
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
      [400, 401, 403, 404, 429].includes(status) ? status : 503
    ).json({
      success: false,
      error: error.name === "AbortError"
        ? "Gemini request timed out. Please try again."
        : error.message || "Question generation failed.",
      details: error.status || error.name || "Unknown error",
      model: MODEL
    });
  }
}
