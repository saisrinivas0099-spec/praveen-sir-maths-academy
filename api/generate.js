
const MODELS = [
  "gemini-3.8-flash",
  "gemini-3.5-flash-lite"
];

export const maxDuration = 300;

function getApiUrl(model) {
  return `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`;
}

const RESPONSE_SCHEMA = {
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

function clean(value, fallback = "") {
  if (value === undefined || value === null) return fallback;
  return String(value).trim();
}

// =====================================================
// SOLUTION FORMATTER
// =====================================================

function formatSolutionLines(value) {
  let solution = String(value || "")
    .replace(/\r\n/g, "\n")
    .replace(/\r/g, "\n")
    .trim();

  if (!solution) return "";

  // Split paragraph sentences into separate lines
  solution = solution
    .replace(/[ \t]+/g, " ")
    .replace(/([.!?])\s+(?=[A-Z(])/g, "$1\n")
    .replace(/;\s+/g, ";\n")
    .replace(/\n{3,}/g, "\n\n");

  return solution.trim();
}

// =====================================================
// MATHEMATICS QUESTION GENERATION PROMPT
// =====================================================

function buildPrompt(input) {
  const includeSolutions = input.includeSolutions !== false;

  return `
You are a senior Indian Mathematics examination question setter,
Mathematics professor and question-bank creator.

Generate accurate, original, examination-quality Mathematics questions.

========================
EXAM DETAILS
========================

Exam: ${clean(input.exam, "General")}
Subject: ${clean(input.subject, "Mathematics")}
Chapter: ${clean(input.chapter)}
Topic: ${clean(input.topic)}
Subtopic: ${clean(input.subtopic, "All relevant subtopics")}
Question Count: EXACTLY ${input.count}
Difficulty: ${clean(input.difficulty, "Mixed")}
Question Type: ${clean(input.questionType, "MCQ")}
Marks: ${clean(input.marks, "1")}
Paper Title: ${clean(input.title, "Mathematics Practice Paper")}
Source Style: ${clean(input.sourceStyle, "Original examination-level questions")}

========================
QUESTION GENERATION RULES
========================

1. Generate exactly ${input.count} questions.
2. Every question must belong to the selected chapter.
3. Every question must match the selected topic.
4. Respect the selected subtopic wherever provided.
5. Questions must be mathematically correct.
6. Do not repeat questions or create near-duplicates.
7. Do not generate incomplete or placeholder questions.
8. Verify every answer independently.
9. Match the requested difficulty and question type.
10. Use proper examination-level language.
11. Avoid unrelated chapters and ambiguous questions.
12. Ensure every question has sufficient information.

========================
MATHEMATICAL LATEX RULES
========================

The frontend uses KaTeX.

NEVER return raw LaTeX commands without delimiters.

Inline mathematics MUST use $...$.
Standalone equations MUST use $$...$$.

Correct examples:

$\\frac{x}{2}$

$\\sqrt{x+1}$

$x^2+2x+1$

$\\int f(x)\\,dx$

$\\lim_{x\\to 0}\\frac{\\sin x}{x}$

$$
\\frac{x+1}{x-1}=2
$$

Rules:
1. Use valid KaTeX-compatible LaTeX.
2. Close all braces and delimiters.
3. Preserve subscripts and superscripts.
4. Use proper fractions, roots and mathematical symbols.
5. Do not put normal sentences inside math delimiters.
6. Do not return raw LaTeX commands.
7. Do not put an entire paragraph inside an equation.

========================
QUESTION TYPE RULES
========================

MCQ:
- Exactly four options.
- Exactly one correct option.
- No duplicate options.
- Answer must clearly identify the correct option.

Integer:
- Give a definite numerical answer.
- No unnecessary options.

VSAQ:
- Short-answer examination questions.
- Give concise answers.

SAQ:
- Standard short-answer questions.
- Include relevant calculations.

LAQ:
- Long-answer examination questions.
- Include necessary mathematical working.

Mixed:
- Generate a balanced variety of suitable question types.

========================
SOLUTION REQUIREMENTS
========================

${
  includeSolutions
    ? `
VERY IMPORTANT: SOLUTIONS MUST BE LINE BY LINE.

For EVERY question:

1. Write approximately 6 to 7 short lines.
2. NEVER write the complete solution as one paragraph.
3. Every explanation must be on a separate line.
4. Every calculation must be on a separate line.
5. Every important equation must be on a separate line.
6. Do not use Step 1, Step 2 or any numbered steps.
7. Start with the relevant formula or concept.
8. Show the required substitution.
9. Show important simplification.
10. End with a clear final answer.
11. Use proper LaTeX delimiters.
12. Keep each line short and readable.

OUTPUT FORMAT EXAMPLE:

Using the identity,

$$
(a+b)^2=a^2+2ab+b^2
$$

Substituting the given values,

$$
(2+3)^2=2^2+2(2)(3)+3^2
$$

$$
=4+12+9=25
$$

Therefore, the required answer is $25$.

IMPORTANT:
- Preserve actual newline characters between lines in the solution string.
- Do not combine these lines into a paragraph.
- Do not use HTML tags or <br> tags.
- Do not put numbered steps in the solution.
`
    : `
Return an empty string for every solution.
Do not generate solutions.
`
}

========================
DIFFICULTY LEVEL
========================

Easy:
Basic concepts and direct applications.

Medium:
Standard examination-level applications.

Hard:
Challenging questions involving multiple concepts.

Mixed:
Balanced combination of Easy, Medium and Hard.

========================
FINAL QUALITY CHECK
========================

Before returning JSON, verify:

1. Exact question count.
2. Correct chapter and topic.
3. Mathematical correctness.
4. Correct final answers.
5. Correct MCQ options.
6. No duplicate questions.
7. No incomplete questions.
8. No raw LaTeX commands.
9. All equations use proper delimiters.
10. All mathematical braces are closed.
11. Solutions are line-by-line.
12. Solutions contain approximately 6 to 7 lines.
13. No numbered solution steps.
14. No paragraph-style solutions.

Return ONLY valid JSON matching the supplied schema.
Do not return markdown code fences.
Do not return introductory text.
`;

}

// =====================================================
// RESPONSE PARSER
// =====================================================

function parseModelResponse(raw) {
  if (!raw || typeof raw !== "string") {
    throw new Error("Gemini returned an empty response.");
  }

  const text = raw.trim()
    .replace(/^```json\s*/i, "")
    .replace(/^```\s*/i, "")
    .replace(/\s*```$/, "")
    .trim();

  try {
    return JSON.parse(text);
  } catch {
    throw new Error(
      "Gemini returned malformed JSON. Please generate again."
    );
  }
}

// =====================================================
// QUESTION VALIDATION
// =====================================================

function validateQuestions(data, count, questionType) {
  if (!data || !Array.isArray(data.questions)) {
    throw new Error("Questions array is missing.");
  }

  if (data.questions.length !== count) {
    throw new Error(
      `Expected ${count} questions but received ${data.questions.length}.`
    );
  }

  const seen = new Set();
  const isMCQ = /mcq|multiple.choice/i.test(questionType);

  const questions = data.questions.map((item, index) => {
    const question = clean(item.question);
    const answer = clean(item.answer);
    const solution = formatSolutionLines(item.solution);

    const options = Array.isArray(item.options)
      ? item.options.map(option => clean(option))
      : [];

    if (!question) {
      throw new Error(`Question ${index + 1} is empty.`);
    }

    if (!answer) {
      throw new Error(`Answer missing in question ${index + 1}.`);
    }

    const normalized = question
      .toLowerCase()
      .replace(/\s+/g, " ")
      .replace(/[^\p{L}\p{N}]/gu, "");

    if (seen.has(normalized)) {
      throw new Error(`Duplicate question found at question ${index + 1}.`);
    }

    seen.add(normalized);

    if (isMCQ && options.length !== 4) {
      throw new Error(
        `Question ${index + 1} must contain exactly four options.`
      );
    }

    if (isMCQ && new Set(options).size !== 4) {
      throw new Error(
        `Question ${index + 1} contains duplicate options.`
      );
    }

    return {
      question,
      options,
      answer,
      solution,
      difficulty: clean(item.difficulty, "Medium"),
      marks: Number(item.marks) || 1
    };
  });

  return questions;
}

// =====================================================
// GEMINI API CALL
// =====================================================

async function callOneModel(apiKey, prompt, model) {
  const controller = new AbortController();

  const timeout = setTimeout(() => {
    controller.abort();
  }, 65000);

  try {
    const response = await fetch(getApiUrl(model), {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-goog-api-key": apiKey
      },
      signal: controller.signal,
      body: JSON.stringify({
        systemInstruction: {
          parts: [{
            text:
              "You are an expert Mathematics examination question setter. Return valid structured JSON only. Verify all calculations. Solutions must contain actual newline characters between short lines. Never return paragraph-style solutions. All mathematical expressions must use proper LaTeX delimiters."
          }]
        },
        contents: [{
          role: "user",
          parts: [{ text: prompt }]
        }],
        generationConfig: {
          responseMimeType: "application/json",
          responseJsonSchema: RESPONSE_SCHEMA,
          temperature: 0.2,
          maxOutputTokens: 16000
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
      const error = new Error(
        result?.error?.message ||
        `Gemini API error ${response.status}`
      );

      error.status = response.status;
      throw error;
    }

    const candidate = result?.candidates?.[0];

    if (!candidate) {
      throw new Error("Gemini returned no question candidate.");
    }

    if (candidate.finishReason === "MAX_TOKENS") {
      throw new Error(
        "Gemini output limit reached. Try fewer questions."
      );
    }

    const responseText = candidate.content?.parts
      ?.map(part => part.text || "")
      .join("");

    return parseModelResponse(responseText);

  } finally {
    clearTimeout(timeout);
  }
}

// =====================================================
// MODEL FALLBACK AND RETRY
// =====================================================

async function generateWithFallback(apiKey, prompt) {
  let lastError = null;

  for (const model of MODELS) {
    for (let attempt = 1; attempt <= 2; attempt++) {
      try {
        console.log(`Trying model: ${model}, attempt: ${attempt}`);

        const data = await callOneModel(apiKey, prompt, model);

        console.log("Successful model:", model);

        return data;

      } catch (error) {
        lastError = error;

        console.error(
          `Model ${model}, attempt ${attempt}:`,
          error.message
        );

        const retryable =
          error.name === "AbortError" ||
          !error.status ||
          [429, 500, 502, 503, 504].includes(error.status);

        if (!retryable) break;

        if (attempt < 2) {
          await new Promise(resolve => setTimeout(resolve, 1500));
        }
      }
    }

    console.log("Switching to next model:", model);
  }

  if (lastError?.name === "AbortError") {
    throw new Error(
      "Both Gemini models timed out. Please try fewer questions."
    );
  }

  if (lastError?.status === 429) {
    throw new Error(
      "Gemini API rate limit reached. Please try again later."
    );
  }

  if ([502, 503, 504].includes(lastError?.status)) {
    throw new Error(
      "Gemini services are temporarily busy. Please try again later."
    );
  }

  if (lastError?.status === 404) {
    throw new Error(
      "Both Gemini model requests failed. Check model availability and API access."
    );
  }

  throw lastError || new Error("Question generation failed.");
}

// =====================================================
// VERCEL API HANDLER
// =====================================================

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

      const chapter = clean(input.chapter);
      const topic = clean(input.topic);
      const count = Number(input.count);
      const questionType = clean(input.questionType, "MCQ");

      if (!chapter || !topic) {
        return jsonResponse({
          success: false,
          error: "Please select Chapter and Topic."
        }, 400);
      }

      if (!Number.isInteger(count) || count < 1 || count > 50) {
        return jsonResponse({
          success: false,
          error: "Question count must be between 1 and 50."
        }, 400);
      }

      const allowedTypes = [
        "MCQ",
        "Integer",
        "VSAQ",
        "SAQ",
        "LAQ",
        "Mixed"
      ];

      if (!allowedTypes.includes(questionType)) {
        return jsonResponse({
          success: false,
          error: "Invalid question type."
        }, 400);
      }

      const prompt = buildPrompt({
        ...input,
        count
      });

      const data = await generateWithFallback(apiKey, prompt);

      const questions = validateQuestions(
        data,
        count,
        questionType
      );

      return jsonResponse({
        success: true,
        paperTitle:
          clean(data.paperTitle) ||
          clean(input.title) ||
          "Mathematics Practice Paper",
        questions
      });

    } catch (error) {
      console.error("Question generation failed:", error.message);

      return jsonResponse({
        success: false,
        error:
          error.message ||
          "Question generation failed. Please try again."
      }, 500);
    }
  }
};
