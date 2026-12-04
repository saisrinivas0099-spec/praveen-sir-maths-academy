
const API_KEY = process.env.GEMINI_API_KEY;

const MODELS = [
  "gemini-3.8-flash",
  "gemini-3.5-flash-lite"
];

function buildPrompt(body) {
  return `
You are an expert Mathematics question setter.

Generate exactly 10 questions.

Exam: ${body.exam || "General"}
Subject: ${body.subject || "Mathematics"}
Chapter: ${body.chapter}
Topic: ${body.topic}
Subtopic: ${body.subtopic}
Difficulty: ${body.difficulty || "Mixed"}
Question Type: ${body.questionType || "MCQ"}
Marks: ${body.marks || 1}
Title: ${body.title || "Mathematics Practice"}
Style: ${body.sourceStyle || "Original"}

Solutions: ${body.includeSolutions === false ? "NO" : "YES"}

Rules:
1. Strictly follow the selected chapter, topic and subtopic.
2. Generate exactly 10 different questions.
3. Use correct mathematical calculations.
4. MCQs must have four options.
5. Every question must have a correct answer.
6. Give step-by-step solutions when requested.
7. Do not invent previous-year labels.
8. Return valid JSON only.

Required JSON:
{
  "paperTitle": "Mathematics Practice",
  "questions": [
    {
      "question": "Question",
      "options": ["A", "B", "C", "D"],
      "answer": "Correct answer",
      "solution": "Step-by-step solution",
      "difficulty": "Medium",
      "marks": 1
    }
  ]
}

For non-MCQ questions use an empty options array.
`;
}

function parseJSON(value) {
  let text = String(value || "").trim()
    .replace(/^```json\s*/i, "")
    .replace(/^```\s*/i, "")
    .replace(/\s*```$/i, "");

  try {
    return JSON.parse(text);
  } catch {
    const start = text.indexOf("{");
    const end = text.lastIndexOf("}");

    if (start < 0 || end < 0) {
      throw new Error("Invalid JSON from Gemini.");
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
            temperature: 0.5,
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
      ?.map(p => p.text || "")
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

    if (!body.chapter || !body.topic || !body.subtopic) {
      return res.status(400).json({
        success: false,
        error: "Chapter, Topic and Subtopic are required."
      });
    }

    const prompt = buildPrompt(body);
    let result = null;
    let selectedModel = null;
    let lastError = null;

    for (const model of MODELS) {
      try {
        console.log("Trying model:", model);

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

        // Do not retry invalid keys, permissions or model IDs.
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
