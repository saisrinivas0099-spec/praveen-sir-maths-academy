
const GEMINI_API_KEY = process.env.GEMINI_API_KEY;

const MODELS = [
  "gemini-2.5-flash",
  "gemini-2.0-flash"
];

const sleep = (ms) => new Promise(resolve => setTimeout(resolve, ms));

function buildPrompt(body) {
  const {
    mode = "DPP",
    exam = "TG EAPCET",
    subject = "Mathematics",
    chapter,
    topic,
    subtopic,
    count = 10,
    difficulty = "Mixed",
    questionType = "MCQ",
    marks = 1,
    title = "Mathematics Practice Paper",
    sourceStyle = "Original Questions",
    includeSolutions = true
  } = body;

  return `
You are an expert Indian Mathematics examination question paper setter.

Create a complete ${mode} question paper.

EXAM DETAILS:
Exam: ${exam}
Subject: ${subject}
Chapter: ${chapter}
Topic: ${topic}
Subtopic: ${subtopic}

QUESTION SETTINGS:
Number of questions: ${count}
Difficulty: ${difficulty}
Question type: ${questionType}
Marks per question: ${marks}
Source style: ${sourceStyle}
Detailed solutions required: ${includeSolutions}

STRICT INSTRUCTIONS:
1. Generate exactly ${count} questions.
2. Questions must be mathematically correct.
3. Use proper mathematical notation.
4. Do not repeat questions.
5. Follow the selected exam level and syllabus.
6. MCQ questions must have exactly four options.
7. For non-MCQ questions, options can be an empty array.
8. Every question must have a correct answer.
9. ${includeSolutions ? "Provide detailed step-by-step solutions." : "Keep solutions short."}
10. Do not include explanations outside the JSON.
11. Do not invent official previous-year question references.
12. Ensure questions match the selected chapter and topic.

Return ONLY valid JSON in this exact structure:

{
  "paperTitle": "${title}",
  "questions": [
    {
      "question": "Question text",
      "options": ["Option A", "Option B", "Option C", "Option D"],
      "answer": "Correct answer",
      "solution": "Step-by-step solution",
      "difficulty": "Easy/Medium/Hard",
      "marks": ${marks}
    }
  ]
}
`;
}

async function callGemini(model, prompt) {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 50000);

  try {
    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${GEMINI_API_KEY}`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          contents: [
            {
              role: "user",
              parts: [{ text: prompt }]
            }
          ],
          generationConfig: {
            temperature: 0.65,
            maxOutputTokens: 8192,
            responseMimeType: "application/json"
          }
        }),
        signal: controller.signal
      }
    );

    const data = await response.json();

    if (!response.ok) {
      const error = new Error(
        data?.error?.message || `Gemini API error ${response.status}`
      );
      error.status = response.status;
      throw error;
    }

    const text = data?.candidates?.[0]?.content?.parts
      ?.map(part => part.text || "")
      .join("\n");

    if (!text) {
      throw new Error("Gemini returned an empty response.");
    }

    return text;
  } finally {
    clearTimeout(timeout);
  }
}

function parseGeminiJSON(raw) {
  let cleaned = String(raw || "").trim();

  cleaned = cleaned
    .replace(/^```json\s*/i, "")
    .replace(/^```\s*/i, "")
    .replace(/\s*```$/i, "")
    .trim();

  const start = cleaned.indexOf("{");
  const end = cleaned.lastIndexOf("}");

  if (start === -1 || end === -1 || end <= start) {
    throw new Error("Gemini response is not valid JSON.");
  }

  return JSON.parse(cleaned.slice(start, end + 1));
}

export default async function handler(req, res) {
  if (req.method !== "POST") {
    return res.status(405).json({
      success: false,
      error: "Method not allowed"
    });
  }

  if (!GEMINI_API_KEY) {
    return res.status(500).json({
      success: false,
      error: "GEMINI_API_KEY is missing in Vercel Environment Variables."
    });
  }

  try {
    const body = req.body || {};

    if (!body.chapter || !body.topic || !body.subtopic) {
      return res.status(400).json({
        success: false,
        error: "Please select Chapter, Topic and Subtopic."
      });
    }

    const count = Math.min(
      50,
      Math.max(1, Number(body.count) || 10)
    );

    const prompt = buildPrompt({
      ...body,
      count
    });

    let lastError = null;

    for (const model of MODELS) {
      for (let attempt = 0; attempt < 2; attempt++) {
        try {
          const raw = await callGemini(model, prompt);
          const parsed = parseGeminiJSON(raw);

          if (
            !parsed ||
            !Array.isArray(parsed.questions) ||
            parsed.questions.length === 0
          ) {
            throw new Error("No questions returned by Gemini.");
          }

          const questions = parsed.questions
            .slice(0, count)
            .map((q, index) => ({
              questionNumber: index + 1,
              question: String(q.question || ""),
              options: Array.isArray(q.options) ? q.options : [],
              answer: String(q.answer || ""),
              solution: String(q.solution || ""),
              difficulty: String(q.difficulty || body.difficulty || "Medium"),
              marks: Number(q.marks) || Number(body.marks) || 1
            }))
            .filter(q => q.question.trim());

          if (!questions.length) {
            throw new Error("Generated questions were empty.");
          }

          return res.status(200).json({
            success: true,
            paperTitle: parsed.paperTitle || body.title || "Mathematics Practice Paper",
            questions,
            model
          });

        } catch (error) {
          lastError = error;

          const retryable =
            error.name === "AbortError" ||
            [429, 500, 502, 503, 504].includes(error.status);

          if (!retryable) {
            break;
          }

          if (attempt === 0) {
            await sleep(2000);
          }
        }
      }
    }

    console.error("Gemini generation error:", lastError);

    const status = lastError?.status === 429 ? 429 : 503;

    return res.status(status).json({
      success: false,
      error: status === 429
        ? "Gemini API quota or rate limit reached. Please try again later."
        : "Gemini is temporarily busy. Please try again.",
      details: lastError?.message || "Unknown error"
    });

  } catch (error) {
    console.error("Generate API error:", error);

    return res.status(500).json({
      success: false,
      error: "Question generation failed.",
      details: error.message
    });
  }
}
