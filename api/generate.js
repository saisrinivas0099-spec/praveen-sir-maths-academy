
const API_KEY = process.env.GEMINI_API_KEY;

const MODELS = [
  "gemini-3.8-flash",
  "gemini-3.5-flash-lite"
];

function buildPrompt(body) {
  const count = Math.max(1, Math.min(50, Number(body.count) || 10));

  return `
You are an expert Mathematics question setter.

Generate exactly ${count} questions.

Exam: ${body.exam || "General"}
Subject: ${body.subject || "Mathematics"}
Chapter: ${body.chapter || ""}
Topic: ${body.topic || "All topics"}
Subtopic: ${body.subtopic || "All subtopics"}
Difficulty: ${body.difficulty || "Mixed"}
Question type: ${body.questionType || "MCQ"}
Marks: ${body.marks || 1}

MATHEMATICS FORMATTING:
Use LaTeX for all mathematical expressions.
Use \\( ... \\) for inline mathematics.
Use \\[ ... \\] for display mathematics.
Use correct fractions, roots, integrals, limits and Greek symbols.

SOLUTIONS:
${body.includeSolutions === false
  ? "Return empty solution strings."
  : "Solutions must have maximum 6 to 7 meaningful lines. No Step 1, Step 2, numbering or bullets. Show continuous mathematical working."}

RULES:
- Generate exactly ${count} different questions.
- Follow the selected chapter and topic.
- Verify answers.
- MCQs must have exactly four options.
- Non-MCQ options must be [].
- Every question must have a correct answer.
- Do not invent PYQ labels.

Return ONLY valid JSON in this structure:
{
  "paperTitle": "Mathematics Practice",
  "questions": [
    {
      "question": "Question text",
      "options": ["A", "B", "C", "D"],
      "answer": "Correct answer",
      "solution": "Solution",
      "difficulty": "Medium",
      "marks": 1
    }
  ]
}
`;
}

function json(data, status = 200) {
  return Response.json(data, {
    status,
    headers: {
      "Cache-Control": "no-store"
    }
  });
}

async function generate(model, prompt) {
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
      signal: AbortSignal.timeout(50000)
    }
  );

  const raw = await response.text();

  let data;
  try {
    data = JSON.parse(raw);
  } catch {
    throw new Error("Gemini API returned invalid response.");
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
    throw new Error("Gemini returned no questions.");
  }

  if (candidate.finishReason === "MAX_TOKENS") {
    throw new Error("Response limit reached. Reduce question count.");
  }

  const output = candidate.content?.parts
    ?.map(part => part.text || "")
    .join("");

  if (!output) {
    throw new Error("Gemini returned empty content.");
  }

  let result;
  try {
    result = JSON.parse(output);
  } catch {
    throw new Error("Gemini returned malformed JSON. Try again.");
  }

  return result;
}

export default {
  async fetch(request) {
    if (request.method !== "POST") {
      return json({
        success: false,
        error: "POST method required."
      }, 405);
    }

    if (!API_KEY) {
      return json({
        success: false,
        error: "GEMINI_API_KEY missing in Vercel Environment Variables."
      }, 500);
    }

    try {
      const body = await request.json();

      if (!body.chapter) {
        return json({
          success: false,
          error: "Please select a chapter."
        }, 400);
      }

      const prompt = buildPrompt(body);

      let result;
      let selectedModel;
      let lastError;

      for (const model of MODELS) {
        try {
          result = await generate(model, prompt);
          selectedModel = model;
          break;
        } catch (error) {
          lastError = error;

          console.error("Gemini model error:", model, error.message);

          if (
            error.status &&
            ![429, 500, 502, 503, 504].includes(error.status)
          ) {
            break;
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
          difficulty: String(q.difficulty || "Medium"),
          marks: Number(q.marks) || Number(body.marks) || 1
        }))
        .filter(q => q.question.trim() && q.answer.trim());

      if (!questions.length) {
        throw new Error("No valid questions generated.");
      }

      return json({
        success: true,
        paperTitle: result.paperTitle ||
          body.title ||
          "Mathematics Practice",
        questions,
        model: selectedModel
      });

    } catch (error) {
      console.error("API generation error:", error);

      return json({
        success: false,
        error: error.message || "Generation failed."
      }, error.status || 500);
    }
  }
};
