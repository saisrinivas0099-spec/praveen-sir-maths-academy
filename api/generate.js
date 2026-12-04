
const MODEL = "gemini-3.8-flash";
const API_URL = `https://generativelanguage.googleapis.com/v1beta/models/${MODEL}:generateContent`;

const responseSchema = {
  type: "OBJECT",
  properties: {
    paperTitle: { type: "STRING" },
    questions: {
      type: "ARRAY",
      items: {
        type: "OBJECT",
        properties: {
          question: { type: "STRING" },
          options: {
            type: "ARRAY",
            items: { type: "STRING" }
          },
          answer: { type: "STRING" },
          solution: { type: "STRING" },
          difficulty: { type: "STRING" },
          marks: { type: "INTEGER" }
        },
        required: [
          "question",
          "options",
          "answer",
          "solution",
          "difficulty",
          "marks"
        ]
      }
    }
  },
  required: ["paperTitle", "questions"]
};

function jsonResponse(data, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "Cache-Control": "no-store"
    }
  });
}

function cleanText(value) {
  return String(value ?? "").trim();
}

function validateQuestions(data, requestedCount, questionType) {
  if (!data || !Array.isArray(data.questions)) {
    throw new Error("AI responseలో questions array లేదు.");
  }

  if (data.questions.length !== requestedCount) {
    throw new Error(
      `Requested ${requestedCount} questions, but received ${data.questions.length}. Please generate again.`
    );
  }

  const seen = new Set();

  const questions = data.questions.map((q, index) => {
    const question = cleanText(q.question);
    const answer = cleanText(q.answer);
    const solution = cleanText(q.solution);
    const options = Array.isArray(q.options)
      ? q.options.map(cleanText).filter(Boolean)
      : [];

    if (!question || !answer) {
      throw new Error(`Question ${index + 1}లో question లేదా answer missing.`);
    }

    const normalized = question
      .toLowerCase()
      .replace(/\s+/g, " ")
      .replace(/[^\p{L}\p{N}]/gu, "");

    if (seen.has(normalized)) {
      throw new Error(`Duplicate question detected at question ${index + 1}.`);
    }

    seen.add(normalized);

    if (questionType === "MCQ" && options.length !== 4) {
      throw new Error(
        `Question ${index + 1}లో 4 MCQ options లేవు.`
      );
    }

    return {
      question,
      options,
      answer,
      solution,
      difficulty: cleanText(q.difficulty) || "Medium",
      marks: Number(q.marks) || 1
    };
  });

  return questions;
}

function buildPrompt(input) {
  const {
    mode,
    exam,
    subject,
    chapter,
    topic,
    subtopic,
    count,
    difficulty,
    questionType,
    marks,
    title,
    sourceStyle,
    includeSolutions
  } = input;

  return `
You are a senior Indian Mathematics examination question setter.

Create a high-quality ${mode} paper.

EXAM DETAILS
Exam: ${exam}
Subject: ${subject}
Chapter: ${chapter}
Topic: ${topic}
Subtopic: ${subtopic}
Number of questions: EXACTLY ${count}
Difficulty: ${difficulty}
Question type: ${questionType}
Marks per question: ${marks}
Question source style: ${sourceStyle}
Paper title: ${title}

STRICT MATHEMATICS RULES

1. Generate exactly ${count} different questions.
2. Questions must belong strictly to the selected chapter, topic and subtopic.
3. Use mathematically correct concepts, calculations and final answers.
4. Do not invent formulas, theorems or examination patterns.
5. Check every calculation independently before returning.
6. No duplicate or near-duplicate questions.
7. Do not generate incomplete questions.
8. Do not use placeholder questions.
9. For MCQ, provide exactly four meaningful options.
10. Only one MCQ option must be correct.
11. The answer must match the correct option exactly or clearly identify its option letter and value.
12. For Integer questions, provide the final numerical answer.
13. For VSAQ, SAQ and LAQ, provide an appropriate written answer.
14. Match the requested difficulty: ${difficulty}.
15. Use ${marks} marks per question.

MATHEMATICAL FORMATTING

1. Preserve all mathematical expressions accurately.
2. Use LaTeX for mathematical expressions.
3. Inline expressions must use $...$.
4. Display equations must use $$...$$.
5. Use proper LaTeX commands such as:
   \\frac{a}{b}, \\sqrt{x}, x^{2}, \\int, \\sum, \\theta.
6. Do not remove mathematical symbols.
7. Do not write equations as broken plain text.
8. Do not put unescaped line breaks inside JSON strings.

SOLUTION RULES

${includeSolutions ? `
1. Every question must have a correct solution.
2. Keep each solution within 6 to 7 short lines.
3. Never use Step 1, Step 2 or numbered steps.
4. Show the necessary formula, substitution and calculation.
5. End with the correct final answer.
6. Avoid unnecessary explanation.
` : `
Return an empty string for every solution.
`}

DIFFICULTY RULES
Easy: direct concept and basic application.
Medium: standard examination-level application.
Hard: multi-concept and challenging problems.
Mixed: balanced combination of all three.

FINAL QUALITY CHECK

Before returning:
- Recalculate every answer.
- Verify every MCQ option.
- Verify the selected chapter and topic relevance.
- Verify the requested question count.
- Verify all LaTeX expressions.
- Verify that no questions are repeated.

Return only JSON matching the supplied schema.
Do not include markdown fences or explanatory text.
`;
}

async function callGemini(apiKey, prompt) {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 50000);

  try {
    const response = await fetch(API_URL, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-goog-api-key": apiKey
      },
      signal: controller.signal,
      body: JSON.stringify({
        systemInstruction: {
          parts: [{
            text: "You are a precise Mathematics examination paper generator. Follow the JSON schema strictly. Never invent answers."
          }]
        },
        contents: [{
          role: "user",
          parts: [{ text: prompt }]
        }],
        generationConfig: {
          responseMimeType: "application/json",
          responseJsonSchema: responseSchema,
          temperature: 0.2,
          maxOutputTokens: 30000
        }
      })
    });

    const raw = await response.text();

    let result;

    try {
      result = JSON.parse(raw);
    } catch {
      throw new Error("Gemini returned an invalid server response.");
    }

    if (!response.ok) {
      const message =
        result?.error?.message || "Gemini API request failed.";

      const error = new Error(message);
      error.status = response.status;
      throw error;
    }

    const text = result?.candidates?.[0]?.content?.parts
      ?.map(part => part.text || "")
      .join("");

    if (!text) {
      throw new Error("Gemini returned an empty response.");
    }

    let parsed;

    try {
      parsed = JSON.parse(text);
    } catch {
      throw new Error("Gemini structured JSON could not be parsed.");
    }

    return parsed;
  } finally {
    clearTimeout(timeout);
  }
}

export const maxDuration = 60;

export default {
  async fetch(request) {
    if (request.method !== "POST") {
      return jsonResponse({
        success: false,
        error: "Only POST requests are allowed."
      }, 405);
    }

    try {
      const apiKey = process.env.GEMINI_API_KEY;

      if (!apiKey) {
        return jsonResponse({
          success: false,
          error: "GEMINI_API_KEY is missing in Vercel Environment Variables."
        }, 500);
      }

      let input;

      try {
        input = await request.json();
      } catch {
        return jsonResponse({
          success: false,
          error: "Invalid request JSON."
        }, 400);
      }

      const count = Number(input.count);
      const questionType = cleanText(input.questionType || "MCQ");

      if (!cleanText(input.chapter) ||
          !cleanText(input.topic) ||
          !cleanText(input.subtopic)) {
        return jsonResponse({
          success: false,
          error: "Chapter, Topic and Subtopic are required."
        }, 400);
      }

      if (!Number.isInteger(count) || count < 1 || count > 50) {
        return jsonResponse({
          success: false,
          error: "Question count must be between 1 and 50."
        }, 400);
      }

      const allowedTypes = [
        "MCQ", "Integer", "VSAQ", "SAQ", "LAQ", "Mixed"
      ];

      if (!allowedTypes.includes(questionType)) {
        return jsonResponse({
          success: false,
          error: "Invalid question type."
        }, 400);
      }

      const prompt = buildPrompt({
        ...input,
        count,
        questionType
      });

      let data;

      try {
        data = await callGemini(apiKey, prompt);
      } catch (error) {
        if (error.name === "AbortError") {
          throw new Error(
            "Gemini request timed out. Please try a smaller question count."
          );
        }

        if (error.status === 429) {
          throw new Error(
            "Gemini API quota exceeded. Please check your API usage and try later."
          );
        }

        if (error.status === 503 || error.status === 502) {
          throw new Error(
            "Gemini is temporarily busy. Please try again after some time."
          );
        }

        if (error.status === 404) {
          throw new Error(
            "Gemini model is unavailable for this API key. Check model access."
          );
        }

        throw error;
      }

      const questions = validateQuestions(
        data,
        count,
        questionType
      );

      return jsonResponse({
        success: true,
        paperTitle: cleanText(data.paperTitle) ||
          cleanText(input.title) ||
          "Mathematics Practice Paper",
        questions
      });

    } catch (error) {
      console.error("Question generation error:", error.message);

      return jsonResponse({
        success: false,
        error: error.message || "Question generation failed."
      }, 500);
    }
  }
};
