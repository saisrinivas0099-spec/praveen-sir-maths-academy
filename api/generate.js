
const MODELS = [
  "gemini-3.8-flash",
  "gemini-3.5-flash"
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
          chapter: { type: "STRING" },
          topic: { type: "STRING" }
        },
        required: [
          "question",
          "options",
          "answer",
          "solution",
          "difficulty",
          "chapter",
          "topic"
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

function normalize(value) {
  return clean(value)
    .toLowerCase()
    .replace(/&/g, "and")
    .replace(/[^a-z0-9]+/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function formatSolutionLines(value) {
  let solution = String(value || "")
    .replace(/\r\n/g, "\n")
    .replace(/\r/g, "\n")
    .trim();

  if (!solution) return "";

  return solution
    .replace(/[ \t]+/g, " ")
    .replace(/([.!?])\s+(?=[A-Z(])/g, "$1\n")
    .replace(/;\s+/g, ";\n")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}

function normalizeInput(input) {
  // Supports both the old single-selection frontend
  // and the new multiple-selection frontend.

  const chapters = Array.isArray(input.chapters)
    ? input.chapters.map(clean).filter(Boolean)
    : [clean(input.chapter)].filter(Boolean);

  const rawTopics = Array.isArray(input.topics)
    ? input.topics
    : input.topic
      ? [{ chapter: chapters[0] || "", topic: input.topic }]
      : [];

  const topics = rawTopics
    .map(item => {
      if (typeof item === "string") {
        return {
          chapter: chapters[0] || "",
          topic: clean(item)
        };
      }

      return {
        chapter: clean(item.chapter, chapters[0] || ""),
        topic: clean(item.topic)
      };
    })
    .filter(item => item.topic);

  const difficulties = Array.isArray(input.difficulties)
    ? input.difficulties.map(clean).filter(Boolean)
    : [clean(input.difficulty, "Mixed")];

  return {
    ...input,
    chapters: [...new Set(chapters)],
    topics,
    difficulties: [...new Set(difficulties)]
  };
}

function buildPrompt(input) {
  const includeSolutions = input.includeSolutions !== false;

  const chapterList = input.chapters.join(", ");

  const topicList = input.topics.length
    ? input.topics.map(item =>
        `${item.chapter}: ${item.topic}`
      ).join("\n")
    : "All relevant topics from the selected chapters";

  const difficultyList = input.difficulties.join(", ");

  return `
You are a senior Indian Mathematics examination question setter,
Mathematics professor and question-bank creator.

Create accurate, original, examination-quality Mathematics questions.

EXAM DETAILS
------------
Exam: ${clean(input.exam, "General")}
Subject: ${clean(input.subject, "Mathematics")}
Selected Chapters: ${chapterList}
Selected Chapter-Topic Pairs:
${topicList}

Question Count: EXACTLY ${input.count}
Allowed Difficulties: ${difficultyList}
Question Type: ${clean(input.questionType, "MCQ")}
Paper Title: ${clean(input.title, "Mathematics Practice Paper")}
Source Style: ${clean(input.sourceStyle, "Original Questions")}

IMPORTANT SELECTION RULES
-------------------------
1. Generate exactly ${input.count} questions.
2. Every question must belong to one of the selected chapters.
3. Every question must match one of the selected chapter-topic pairs.
4. Do not invent additional chapters or topics.
5. Each question must have a chapter and topic field.
6. Difficulty must be one of: ${difficultyList}.
7. Distribute questions reasonably across selected topics.
8. Do not generate questions outside the selected syllabus.
9. Do not include marks anywhere.
10. Do not repeat questions or create near-duplicates.
11. Verify mathematical correctness and answers.
12. Do not create incomplete or placeholder questions.

MATHEMATICAL LATEX RULES
-------------------------
The frontend uses KaTeX.

Inline mathematics MUST use $...$.
Standalone equations MUST use $$...$$.

Examples:
$\\frac{x}{2}$
$\\sqrt{x+1}$
$x^2+2x+1$
$\\int f(x)\\,dx$
$\\lim_{x\\to 0}\\frac{\\sin x}{x}$

Use valid KaTeX-compatible LaTeX.
Close all braces and delimiters.
Never return raw LaTeX commands without delimiters.

QUESTION TYPE RULES
-------------------
MCQ:
- Exactly four options.
- Exactly one correct option.
- No duplicate options.
- Answer must identify the correct option.

Integer:
- Give a definite numerical answer.
- Options may be empty.

VSAQ:
- Short-answer questions.
- Give concise answers.

SAQ:
- Standard short-answer questions.
- Include relevant calculations.

LAQ:
- Long-answer questions.
- Include necessary mathematical working.

Mixed:
- Generate a balanced variety.

SOLUTION REQUIREMENTS
---------------------
${
  includeSolutions
    ? `
For every question:
1. Explain the mathematical concept.
2. Show substitution and calculations.
3. Use separate lines for important equations.
4. Keep the solution readable and clear.
5. End with the final answer.
6. Use proper LaTeX delimiters.
7. Avoid one long paragraph.
8. Do not use numbered steps.
`
    : `
Return an empty string for every solution.
Do not generate solutions.
`
}

DIFFICULTY LEVELS
-----------------
Easy: Basic concepts and direct applications.
Medium: Standard examination-level applications.
Hard: Challenging questions involving multiple concepts.

FINAL QUALITY CHECK
-------------------
- Exact question count.
- Correct chapter and topic.
- Allowed difficulty only.
- Mathematical correctness.
- Correct final answers.
- Four distinct options for MCQs.
- No duplicate questions.
- No marks field.
- No incomplete questions.
- Valid LaTeX.
- Clear solutions.

Return ONLY valid JSON matching the supplied schema.
Do not return markdown fences or introductory text.
`;
}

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

function validateQuestions(data, input) {
  if (!data || !Array.isArray(data.questions)) {
    throw new Error("Questions array is missing.");
  }

  if (data.questions.length !== input.count) {
    throw new Error(
      `Expected ${input.count} questions but received ${data.questions.length}. Try generating fewer questions.`
    );
  }

  const seen = new Set();
  const isMCQ = /mcq|multiple.choice/i.test(input.questionType);

  const allowedDifficulties = input.difficulties.map(normalize);

  const allowedPairs = input.topics.map(item => ({
    chapter: normalize(item.chapter),
    topic: normalize(item.topic)
  }));

  return data.questions.map((item, index) => {
    const question = clean(item.question);
    const answer = clean(item.answer);
    const solution = formatSolutionLines(item.solution);

    const options = Array.isArray(item.options)
      ? item.options.map(option => clean(option))
      : [];

    const difficulty = clean(item.difficulty, "Medium");
    const chapter = clean(item.chapter);
    const topic = clean(item.topic);

    if (!question) {
      throw new Error(`Question ${index + 1} is empty.`);
    }

    if (!answer) {
      throw new Error(`Answer missing in question ${index + 1}.`);
    }

    const normalizedQuestion = normalize(question);

    if (seen.has(normalizedQuestion)) {
      throw new Error(
        `Duplicate question found at question ${index + 1}.`
      );
    }

    seen.add(normalizedQuestion);

    if (isMCQ && options.length !== 4) {
      throw new Error(
        `Question ${index + 1} must contain exactly four options.`
      );
    }

    if (isMCQ && new Set(options.map(normalize)).size !== 4) {
      throw new Error(
        `Question ${index + 1} contains duplicate options.`
      );
    }

    if (
      allowedDifficulties.length &&
      !allowedDifficulties.includes(normalize(difficulty))
    ) {
      throw new Error(
        `Question ${index + 1} has an unselected difficulty: ${difficulty}.`
      );
    }

    if (
      input.chapters.length &&
      !input.chapters.some(x => normalize(x) === normalize(chapter))
    ) {
      throw new Error(
        `Question ${index + 1} has an invalid chapter: ${chapter}.`
      );
    }

    if (allowedPairs.length) {
      const validPair = allowedPairs.some(pair =>
        pair.chapter === normalize(chapter) &&
        pair.topic === normalize(topic)
      );

      if (!validPair) {
        throw new Error(
          `Question ${index + 1} has an invalid chapter-topic selection.`
        );
      }
    }

    return {
      question,
      options,
      answer,
      solution,
      difficulty,
      chapter,
      topic
    };
  });
}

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
              "You are an expert Mathematics examination question setter. Return valid structured JSON only. Verify calculations. Follow the selected chapters, topics and difficulties exactly."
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

async function generateWithFallback(apiKey, prompt) {
  let lastError = null;

  for (const model of MODELS) {
    for (let attempt = 1; attempt <= 2; attempt++) {
      try {
        console.log(`Trying ${model}, attempt ${attempt}`);

        return await callOneModel(apiKey, prompt, model);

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
          await new Promise(resolve =>
            setTimeout(resolve, 1500)
          );
        }
      }
    }
  }

  if (lastError?.name === "AbortError") {
    throw new Error(
      "Gemini request timed out. Please try fewer questions."
    );
  }

  if (lastError?.status === 429) {
    throw new Error(
      "Gemini API quota or rate limit reached. Please try again later."
    );
  }

  if ([502, 503, 504].includes(lastError?.status)) {
    throw new Error(
      "Gemini services are temporarily busy. Please try again later."
    );
  }

  if (lastError?.status === 404) {
    throw new Error(
      "Gemini model is unavailable for this API key."
    );
  }

  throw lastError || new Error("Question generation failed.");
}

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

      let rawInput;

      try {
        rawInput = await request.json();
      } catch {
        return jsonResponse({
          success: false,
          error: "Invalid request JSON."
        }, 400);
      }

      const input = normalizeInput(rawInput);

      const count = Number(input.count);
      const questionType = clean(input.questionType, "MCQ");

      if (!input.chapters.length) {
        return jsonResponse({
          success: false,
          error: "Please select at least one chapter."
        }, 400);
      }

      if (!Number.isInteger(count) || count < 1 || count > 50) {
        return jsonResponse({
          success: false,
          error: "Question count must be between 1 and 50."
        }, 400);
      }

      if (!input.difficulties.length) {
        return jsonResponse({
          success: false,
          error: "Please select at least one difficulty."
        }, 400);
      }

      const allowedDifficulties = [
        "Easy",
        "Medium",
        "Hard"
      ];

      if (
        input.difficulties.some(
          value => !allowedDifficulties.includes(value)
        )
      ) {
        return jsonResponse({
          success: false,
          error: "Invalid difficulty selection."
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
        count,
        questionType
      });

      const data = await generateWithFallback(
        apiKey,
        prompt
      );

      const questions = validateQuestions(data, {
        ...input,
        count,
        questionType
      });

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

      return jsonResponse({
        success: false,
        error:
          error.message ||
          "Question generation failed. Please try again."
      }, 500);
    }
  }
};
