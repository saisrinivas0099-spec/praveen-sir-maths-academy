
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
    paperTitle: {
      type: "STRING"
    },
    questions: {
      type: "ARRAY",
      items: {
        type: "OBJECT",
        properties: {
          question: {
            type: "STRING"
          },
          options: {
            type: "ARRAY",
            items: {
              type: "STRING"
            }
          },
          answer: {
            type: "STRING"
          },
          solution: {
            type: "STRING"
          },
          difficulty: {
            type: "STRING"
          },
          marks: {
            type: "INTEGER"
          }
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
  required: [
    "paperTitle",
    "questions"
  ]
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
  if (value === undefined || value === null) {
    return fallback;
  }

  return String(value).trim();
}

// =====================================================
// MATHEMATICS QUESTION GENERATION PROMPT
// =====================================================

function buildPrompt(input) {
  const includeSolutions = input.includeSolutions !== false;

  return `
You are a senior Indian Mathematics examination question setter,
Mathematics professor and question-bank creator.

Your task is to generate accurate, original, examination-quality
Mathematics questions.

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
6. Do not repeat questions.
7. Do not create near-duplicate questions.
8. Do not generate incomplete questions.
9. Do not generate placeholder questions.
10. Do not invent mathematical formulas.
11. Verify every answer independently.
12. Match the requested difficulty.
13. Match the requested question type.
14. Use proper examination-level language.
15. Avoid unnecessary theory.
16. Do not include unrelated chapters.
17. Do not generate ambiguous questions.
18. Ensure every question has sufficient information.

========================
MATHEMATICAL LATEX RULES
========================

THIS SECTION IS VERY IMPORTANT.

The frontend uses KaTeX to render mathematical equations.

NEVER return raw LaTeX commands without mathematical delimiters.

Every inline mathematical expression MUST be enclosed in $...$.

Every standalone mathematical equation MUST be enclosed in $$...$$.

CORRECT EXAMPLES:

Fraction:
$\\frac{x}{2}$

Square root:
$\\sqrt{x+1}$

Power:
$x^{2}+2x+1$

Integration:
$\\int f(x)\\,dx$

Summation:
$\\sum_{i=1}^{n}i$

Limit:
$\\lim_{x\\to 0}\\frac{\\sin x}{x}$

Trigonometry:
$\\sin^{2}\\theta+\\cos^{2}\\theta=1$

Matrix:
$\\begin{bmatrix}a&b\\\\c&d\\end{bmatrix}$

Display equation:

$$
\\frac{x+1}{x-1}=2
$$

WRONG EXAMPLES:

\\frac{x}{2}

\\sqrt{x+1}

\\int f(x)dx

These commands MUST NOT appear without delimiters.

ADDITIONAL LATEX RULES:

1. Use valid KaTeX-compatible LaTeX.
2. Always close braces correctly.
3. Always close mathematical delimiters.
4. Never omit mathematical symbols.
5. Do not replace equations with plain-text descriptions.
6. Do not put normal explanatory sentences inside math delimiters.
7. Use $...$ for inline expressions.
8. Use $$...$$ for standalone equations.
9. Use \\left and \\right only when needed.
10. Avoid unsupported LaTeX packages and commands.
11. Preserve all subscripts and superscripts.
12. Preserve fractions, roots, matrices and calculus notation.
13. Use proper mathematical spacing.
14. Do not put an entire paragraph inside an equation.
15. Check every equation before returning JSON.

========================
QUESTION TYPE RULES
========================

MCQ:
- Exactly four options.
- Exactly one correct option.
- Options must be mathematically meaningful.
- No duplicate options.
- Answer must clearly identify the correct option.

Integer:
- Provide a definite numerical answer.
- Do not provide unnecessary options.

VSAQ:
- Short-answer examination questions.
- Provide concise answers.

SAQ:
- Standard short-answer questions.
- Include relevant calculations.

LAQ:
- Long-answer examination questions.
- Include all necessary mathematical working.

Mixed:
- Generate a balanced variety of suitable question types.
- Follow the selected examination pattern.

========================
SOLUTION REQUIREMENTS
========================

${
  includeSolutions
    ? `
For EVERY question:

1. Provide a mathematically correct solution.
2. Keep the solution approximately 6 to 7 short lines.
3. Do not write Step 1, Step 2, Step 3.
4. Do not use numbered solution steps.
5. Start with the relevant formula or concept.
6. Show the necessary substitutions.
7. Show important calculations.
8. Use proper LaTeX delimiters for every equation.
9. End with a clear final answer.
10. Avoid unnecessary explanations.
11. Do not skip important mathematical reasoning.
12. Keep the solution readable for students.

Example:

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

Before returning the response, verify:

1. Exact question count.
2. Correct chapter.
3. Correct topic.
4. Correct subtopic relevance.
5. Mathematical correctness.
6. Correct final answers.
7. Correct MCQ options.
8. No duplicate questions.
9. No incomplete questions.
10. No raw LaTeX commands.
11. All inline equations use $...$.
12. All display equations use $$...$$.
13. All mathematical braces are closed.
14. Solutions contain no numbered steps.
15. Solutions are approximately 6 to 7 short lines.

Return ONLY valid JSON matching the supplied response schema.

Do not return markdown code fences.
Do not return introductory text.
Do not return explanations outside JSON.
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
    const solution = clean(item.solution);

    const options = Array.isArray(item.options)
      ? item.options.map(option => clean(option))
      : [];

    if (!question) {
      throw new Error(
        `Question ${index + 1} is empty.`
      );
    }

    if (!answer) {
      throw new Error(
        `Answer missing in question ${index + 1}.`
      );
    }

    const normalized = question
      .toLowerCase()
      .replace(/\s+/g, " ")
      .replace(/[^\p{L}\p{N}]/gu, "");

    if (seen.has(normalized)) {
      throw new Error(
        `Duplicate question found at question ${index + 1}.`
      );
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
          parts: [
            {
              text:
                "You are an expert Mathematics examination question setter. Return valid structured JSON only. Verify mathematical calculations. All mathematical expressions must use proper LaTeX delimiters."
            }
          ]
        },

        contents: [
          {
            role: "user",
            parts: [
              {
                text: prompt
              }
            ]
          }
        ],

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
      throw new Error(
        "Gemini returned an invalid server response."
      );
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
      throw new Error(
        "Gemini returned no question candidate."
      );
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
        console.log(
          `Trying model: ${model}, attempt: ${attempt}`
        );

        const data = await callOneModel(
          apiKey,
          prompt,
          model
        );

        console.log(
          "Successful model:",
          model
        );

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

        if (!retryable) {
          break;
        }

        if (attempt < 2) {
          await new Promise(resolve =>
            setTimeout(resolve, 1500)
          );
        }
      }
    }

    console.log(
      "Switching to next model:",
      model
    );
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

  throw lastError || new Error(
    "Question generation failed."
  );
}

// =====================================================
// VERCEL API HANDLER
// =====================================================

export default {
  async fetch(request) {

    if (request.method !== "POST") {
      return jsonResponse(
        {
          success: false,
          error: "Only POST requests are allowed."
        },
        405
      );
    }

    try {

      const apiKey = process.env.GEMINI_API_KEY;

      if (!apiKey) {
        return jsonResponse(
          {
            success: false,
            error:
              "GEMINI_API_KEY is missing in Vercel Environment Variables."
          },
          500
        );
      }

      let input;

      try {
        input = await request.json();
      } catch {
        return jsonResponse(
          {
            success: false,
            error: "Invalid request JSON."
          },
          400
        );
      }

      const chapter = clean(input.chapter);
      const topic = clean(input.topic);
      const count = Number(input.count);
      const questionType = clean(
        input.questionType,
        "MCQ"
      );

      if (!chapter || !topic) {
        return jsonResponse(
          {
            success: false,
            error: "Please select Chapter and Topic."
          },
          400
        );
      }

      if (
        !Number.isInteger(count) ||
        count < 1 ||
        count > 50
      ) {
        return jsonResponse(
          {
            success: false,
            error: "Question count must be between 1 and 50."
          },
          400
        );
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
        return jsonResponse(
          {
            success: false,
            error: "Invalid question type."
          },
          400
        );
      }

      const prompt = buildPrompt({
        ...input,
        count
      });

      const data = await generateWithFallback(
        apiKey,
        prompt
      );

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

      console.error(
        "Question generation failed:",
        error.message
      );

      return jsonResponse(
        {
          success: false,

          error:
            error.message ||
            "Question generation failed. Please try again."
        },
        500
      );
    }
  }
};
