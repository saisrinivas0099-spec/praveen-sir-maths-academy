
const MODELS = [
  "gemini-3.8-flash",
  "gemini-3.5-flash"
];

export const maxDuration = 300;

const QUESTION_SCHEMA = {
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
    topic: { type: "STRING" },
    subtopic: { type: "STRING" }
  },
  required: [
    "question",
    "options",
    "answer",
    "solution",
    "difficulty",
    "chapter",
    "topic",
    "subtopic"
  ]
};

const GENERATION_SCHEMA = {
  type: "OBJECT",
  properties: {
    paperTitle: { type: "STRING" },
    questions: {
      type: "ARRAY",
      items: QUESTION_SCHEMA
    }
  },
  required: ["paperTitle", "questions"]
};

const REVIEW_SCHEMA = {
  type: "OBJECT",
  properties: {
    approved: { type: "BOOLEAN" },
    issues: {
      type: "ARRAY",
      items: { type: "STRING" }
    },
    questions: {
      type: "ARRAY",
      items: QUESTION_SCHEMA
    }
  },
  required: ["approved", "issues", "questions"]
};

// --------------------------------------------------
// RESPONSE
// --------------------------------------------------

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

function unique(values) {
  return [...new Set(values)];
}

function formatSolution(value) {
  return String(value || "")
    .replace(/\r\n/g, "\n")
    .replace(/\r/g, "\n")
    .replace(/[ \t]+/g, " ")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}

// --------------------------------------------------
// INPUT NORMALIZATION
// --------------------------------------------------

function normalizeInput(input) {
  const chapters = Array.isArray(input.chapters)
    ? input.chapters.map(clean).filter(Boolean)
    : [clean(input.chapter)].filter(Boolean);

  const rawTopics = Array.isArray(input.topicSelections)
    ? input.topicSelections
    : Array.isArray(input.topics)
      ? input.topics
      : [];

  const topics = rawTopics.map(item => {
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
  }).filter(x => x.chapter && x.topic);

  const rawSubtopics = Array.isArray(input.subtopicSelections)
    ? input.subtopicSelections
    : [];

  const subtopics = rawSubtopics.map(item => ({
    chapter: clean(item.chapter),
    topic: clean(item.topic),
    subtopic: clean(item.subtopic)
  })).filter(x => x.chapter && x.topic && x.subtopic);

  const difficulties = Array.isArray(input.difficulties)
    ? input.difficulties.map(clean).filter(Boolean)
    : [clean(input.difficulty, "Medium")];

  return {
    ...input,
    chapters: unique(chapters),
    topics,
    subtopics,
    difficulties: unique(difficulties)
  };
}

// --------------------------------------------------
// QUALITY-FOCUSED GENERATION PROMPT
// --------------------------------------------------

function buildGenerationPrompt(input) {
  const topicList = input.topics.length
    ? input.topics.map(x =>
        `${x.chapter} → ${x.topic}`
      ).join("\n")
    : "All topics in selected chapters";

  const subtopicList = input.subtopics.length
    ? input.subtopics.map(x =>
        `${x.chapter} → ${x.topic} → ${x.subtopic}`
      ).join("\n")
    : "No specific subtopics selected";

  return `
ROLE:
You are a senior Mathematics professor, competitive exam
question setter, textbook expert and professional question-bank
creator.

Your work must meet high-quality Indian competitive examination
standards.

EXAM:
${clean(input.exam, "General")}

SUBJECT:
${clean(input.subject, "Mathematics")}

SELECTED CHAPTERS:
${input.chapters.join(", ")}

SELECTED TOPICS:
${topicList}

SELECTED SUBTOPICS:
${subtopicList}

QUESTION COUNT:
Exactly ${input.count}

DIFFICULTIES:
${input.difficulties.join(", ")}

QUESTION TYPE:
${clean(input.questionType, "MCQ")}

SOURCE STYLE:
${clean(input.sourceStyle, "Original Questions")}

--------------------------------------------------
STRICT SYLLABUS CONTROL
--------------------------------------------------

1. Generate questions only from selected chapters.
2. Follow the exact selected chapter-topic relationship.
3. If subtopics are selected, every question must belong
   to one of those exact subtopics.
4. Never invent chapter, topic or subtopic names.
5. Use the exact selected names in the output.
6. Distribute questions across selected topics and subtopics.
7. Do not generate unrelated questions.

--------------------------------------------------
QUESTION QUALITY STANDARDS
--------------------------------------------------

Every question must satisfy these conditions:

1. The question must test a meaningful mathematical concept.
2. It must be suitable for the selected examination.
3. Avoid trivial, vague or incomplete questions.
4. Avoid questions with multiple interpretations.
5. Avoid unnecessary lengthy wording.
6. Use mathematically correct notation.
7. Do not repeat the same concept with only changed numbers.
8. Avoid questions that can be answered by guessing.
9. Do not create artificial or meaningless numerical values.
10. Do not copy a question and merely change its variables.
11. Use a balanced mix of conceptual and application-based
    questions where appropriate.
12. Do not include marks.

--------------------------------------------------
DIFFICULTY DISTRIBUTION
--------------------------------------------------

Easy:
- Basic concept testing.
- Direct formula applications.
- Fundamental calculations.

Medium:
- Standard examination-level questions.
- Two or more connected steps.
- Conceptual application.

Hard:
- Multi-concept problems.
- Advanced applications.
- Challenging calculations.
- Requires deeper mathematical understanding.

Use only these selected difficulties:
${input.difficulties.join(", ")}

Do not label a simple question as Hard.

--------------------------------------------------
MCQ QUALITY
--------------------------------------------------

For MCQ questions:

1. Exactly four options.
2. Exactly one correct answer.
3. All options must be mathematically meaningful.
4. Distractors should reflect common student mistakes.
5. No duplicate options.
6. No absurd or obviously unrelated options.
7. The correct answer must match one option.
8. Do not use "All of the above" or "None of the above"
   unless genuinely required.

Answer should be A, B, C or D.

--------------------------------------------------
MATHEMATICAL VERIFICATION
--------------------------------------------------

Before returning each question:

1. Independently solve the question.
2. Recalculate all important steps.
3. Verify formulas and substitutions.
4. Verify signs, powers, roots and arithmetic.
5. Check domain and restrictions.
6. Check whether the answer is unique.
7. For MCQ, compare the calculated answer with all options.
8. Ensure the answer key is correct.
9. Ensure the explanation leads to the stated answer.
10. Reject any question whose answer cannot be verified.

Do not fabricate a solution.

--------------------------------------------------
SOLUTION FORMAT
--------------------------------------------------

Every solution must contain:

1. Relevant concept or formula.
2. Required substitution.
3. Clear mathematical working.
4. Intermediate calculations.
5. Final answer.

Use readable steps and proper LaTeX.

Inline mathematics: $...$

Display mathematics: $$...$$

Examples:
$\\frac{x}{2}$
$\\sqrt{x+1}$
$\\int f(x)\\,dx$
$\\lim_{x\\to 0}\\frac{\\sin x}{x}$

Do not return malformed LaTeX.

--------------------------------------------------
QUESTION TYPE
--------------------------------------------------

MCQ: Four options and one correct answer.
Integer: Numerical answer.
VSAQ: Very short answer.
SAQ: Short answer with working.
LAQ: Detailed mathematical answer.
Mixed: Balanced question types.

--------------------------------------------------
FINAL SELF-CHECK
--------------------------------------------------

Before returning:

- Check exact question count.
- Check every answer independently.
- Check all options.
- Check chapter-topic-subtopic mapping.
- Check difficulty.
- Check duplicates.
- Check mathematical notation.
- Check solution consistency.
- Remove weak or ambiguous questions.

Return ONLY valid JSON.
`;
}

// --------------------------------------------------
// AI REVIEWER PROMPT
// --------------------------------------------------

function buildReviewPrompt(input, questions) {
  return `
ROLE:
You are a strict senior Mathematics faculty member and
independent examination paper quality auditor.

You are reviewing questions generated by another AI.

Do not approve questions merely because they look correct.

EXAM:
${clean(input.exam, "General")}

SELECTED CHAPTERS:
${input.chapters.join(", ")}

SELECTED TOPICS:
${JSON.stringify(input.topics)}

SELECTED SUBTOPICS:
${JSON.stringify(input.subtopics)}

ALLOWED DIFFICULTIES:
${input.difficulties.join(", ")}

QUESTION TYPE:
${input.questionType}

QUESTIONS TO REVIEW:
${JSON.stringify(questions)}

--------------------------------------------------
REVIEW EACH QUESTION
--------------------------------------------------

For every question:

1. Solve it independently from the beginning.
2. Do not trust the supplied answer.
3. Recalculate the answer.
4. Verify every mathematical step.
5. Verify the answer key.
6. Check all four options for MCQs.
7. Confirm exactly one option is correct.
8. Check for ambiguity.
9. Check for missing information.
10. Check whether the difficulty label is appropriate.
11. Check chapter and topic relevance.
12. Check exact subtopic relevance.
13. Check whether the solution supports the final answer.
14. Check whether the question is a duplicate or near-duplicate.
15. Check mathematical notation and LaTeX.

--------------------------------------------------
REPAIR RULES
--------------------------------------------------

If a question has an error:

- Correct the question if it can be repaired safely.
- Recalculate the correct answer.
- Replace incorrect options.
- Rewrite the complete solution.
- Preserve the selected syllabus.
- Preserve the selected difficulty.
- Do not change the question into an unrelated question.

If it cannot be repaired confidently, do not approve it.

Return the complete reviewed question list in the same order.

Set approved=true only if every question passes.

If any question cannot be corrected confidently:
set approved=false and explain the issue.

Return ONLY valid JSON.
`;
}

// --------------------------------------------------
// GEMINI API
// --------------------------------------------------

async function callGemini(apiKey, model, prompt, schema) {
  const controller = new AbortController();

  const timeout = setTimeout(() => controller.abort(), 65000);

  try {
    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-goog-api-key": apiKey
        },
        signal: controller.signal,
        body: JSON.stringify({
          systemInstruction: {
            parts: [{
              text: "You are a professional Mathematics expert. Follow all instructions exactly. Return valid JSON only."
            }]
          },
          contents: [{
            role: "user",
            parts: [{ text: prompt }]
          }],
          generationConfig: {
            responseMimeType: "application/json",
            responseJsonSchema: schema,
            temperature: 0.15,
            maxOutputTokens: 16000
          }
        })
      }
    );

    const raw = await response.text();

    let data;

    try {
      data = JSON.parse(raw);
    } catch {
      throw new Error("Invalid Gemini response.");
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
      throw new Error("Gemini returned no response.");
    }

    if (candidate.finishReason === "MAX_TOKENS") {
      throw new Error("AI output limit reached. Reduce question count.");
    }

    const text = candidate.content?.parts
      ?.map(part => part.text || "")
      .join("");

    if (!text) {
      throw new Error("Empty AI response.");
    }

    return JSON.parse(text);

  } finally {
    clearTimeout(timeout);
  }
}

// --------------------------------------------------
// MODEL FALLBACK
// --------------------------------------------------

async function generateWithFallback(apiKey, prompt, schema) {
  let lastError;

  for (const model of MODELS) {
    try {
      return await callGemini(apiKey, model, prompt, schema);
    } catch (error) {
      lastError = error;

      console.error(
        "Gemini model failed:",
        model,
        error.message
      );

      if (error.status === 429) {
        throw new Error(
          "Gemini quota exceeded. Please try again later."
        );
      }

      if (error.status === 400) {
        throw error;
      }
    }
  }

  throw lastError || new Error("AI generation failed.");
}

// --------------------------------------------------
// ANSWER VALIDATION
// --------------------------------------------------

function isValidMCQAnswer(answer, options) {
  const value = normalize(answer);

  const letter = value.match(/^(?:option )?([a-d])$/);

  if (letter) {
    const index = letter[1].charCodeAt(0) - 97;
    return index >= 0 && index < 4;
  }

  return options.some(option => normalize(option) === value);
}

// --------------------------------------------------
// QUESTION VALIDATION
// --------------------------------------------------

function validateQuestions(data, input) {
  if (!Array.isArray(data?.questions)) {
    throw new Error("AI did not return a valid question list.");
  }

  if (data.questions.length !== input.count) {
    throw new Error(
      `Expected ${input.count} questions but received ${data.questions.length}.`
    );
  }

  const seen = new Set();

  const allowedDifficulties = input.difficulties.map(normalize);

  const allowedPairs = input.topics.map(x => ({
    chapter: normalize(x.chapter),
    topic: normalize(x.topic)
  }));

  const allowedSubtopics = input.subtopics.map(x => ({
    chapter: normalize(x.chapter),
    topic: normalize(x.topic),
    subtopic: normalize(x.subtopic)
  }));

  const isMCQ = input.questionType === "MCQ";

  return data.questions.map((item, index) => {
    const question = clean(item.question);
    const answer = clean(item.answer);
    const solution = formatSolution(item.solution);

    const options = Array.isArray(item.options)
      ? item.options.map(clean)
      : [];

    const chapter = clean(item.chapter);
    const topic = clean(item.topic);
    const subtopic = clean(item.subtopic);
    const difficulty = clean(item.difficulty);

    if (!question || question.length < 8) {
      throw new Error(`Question ${index + 1} is incomplete.`);
    }

    if (!answer) {
      throw new Error(`Question ${index + 1} has no answer.`);
    }

    if (!solution && input.includeSolutions !== false) {
      throw new Error(`Question ${index + 1} has no solution.`);
    }

    const key = normalize(question);

    if (seen.has(key)) {
      throw new Error(`Duplicate question ${index + 1}.`);
    }

    seen.add(key);

    if (isMCQ) {
      if (options.length !== 4) {
        throw new Error(
          `Question ${index + 1} must have four options.`
        );
      }

      if (new Set(options.map(normalize)).size !== 4) {
        throw new Error(
          `Question ${index + 1} has duplicate options.`
        );
      }

      if (!isValidMCQAnswer(answer, options)) {
        throw new Error(
          `Question ${index + 1} has an invalid answer option.`
        );
      }
    }

    if (!allowedDifficulties.includes(normalize(difficulty))) {
      throw new Error(
        `Question ${index + 1} has an unselected difficulty.`
      );
    }

    if (!input.chapters.some(x => normalize(x) === normalize(chapter))) {
      throw new Error(
        `Question ${index + 1} has an invalid chapter.`
      );
    }

    if (allowedPairs.length) {
      const validTopic = allowedPairs.some(x =>
        x.chapter === normalize(chapter) &&
        x.topic === normalize(topic)
      );

      if (!validTopic) {
        throw new Error(
          `Question ${index + 1} is outside selected topics.`
        );
      }
    }

    if (allowedSubtopics.length) {
      const validSubtopic = allowedSubtopics.some(x =>
        x.chapter === normalize(chapter) &&
        x.topic === normalize(topic) &&
        x.subtopic === normalize(subtopic)
      );

      if (!validSubtopic) {
        throw new Error(
          `Question ${index + 1} is outside selected subtopics.`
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
      topic,
      subtopic
    };
  });
}

// --------------------------------------------------
// MAIN HANDLER
// --------------------------------------------------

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
          error: "GEMINI_API_KEY is missing in Vercel."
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

      input.count = Number(input.count);
      input.questionType = clean(input.questionType, "MCQ");

      if (!input.chapters.length) {
        return jsonResponse({
          success: false,
          error: "Select at least one chapter."
        }, 400);
      }

      if (
        !Number.isInteger(input.count) ||
        input.count < 1 ||
        input.count > 50
      ) {
        return jsonResponse({
          success: false,
          error: "Question count must be between 1 and 50."
        }, 400);
      }

      const allowedDifficulties = ["Easy", "Medium", "Hard"];

      if (
        !input.difficulties.length ||
        input.difficulties.some(x => !allowedDifficulties.includes(x))
      ) {
        return jsonResponse({
          success: false,
          error: "Select valid difficulties."
        }, 400);
      }

      const allowedTypes = [
        "MCQ", "Integer", "VSAQ", "SAQ", "LAQ", "Mixed"
      ];

      if (!allowedTypes.includes(input.questionType)) {
        return jsonResponse({
          success: false,
          error: "Invalid question type."
        }, 400);
      }

      // STEP 1: GENERATE QUESTIONS
      const generationPrompt = buildGenerationPrompt(input);

      const generated = await generateWithFallback(
        apiKey,
        generationPrompt,
        GENERATION_SCHEMA
      );

      // STEP 2: INITIAL VALIDATION
      const initialQuestions = validateQuestions(
        generated,
        input
      );

      // STEP 3: SECOND-PASS AI QUALITY REVIEW
      const reviewPrompt = buildReviewPrompt(
        input,
        initialQuestions
      );

      const reviewed = await generateWithFallback(
        apiKey,
        reviewPrompt,
        REVIEW_SCHEMA
      );

      if (!Array.isArray(reviewed.questions)) {
        throw new Error("AI Quality Reviewer returned invalid data.");
      }

      // STEP 4: VALIDATE REVIEWED QUESTIONS AGAIN
      const finalQuestions = validateQuestions(
        { questions: reviewed.questions },
        input
      );

      if (reviewed.approved !== true) {
        console.warn(
          "Reviewer reported issues:",
          reviewed.issues
        );
      }

      return jsonResponse({
        success: true,
        title:
          clean(generated.paperTitle) ||
          clean(input.title) ||
          "Mathematics Practice Paper",
        paperTitle:
          clean(generated.paperTitle) ||
          clean(input.title) ||
          "Mathematics Practice Paper",
        questions: finalQuestions,
        qualityChecked: true,
        reviewerApproved: reviewed.approved === true,
        reviewIssues: reviewed.issues || [],
        totalQuestions: finalQuestions.length
      });

    } catch (error) {
      console.error("Question generation error:", error);

      return jsonResponse({
        success: false,
        error:
          error.message ||
          "Question generation failed. Please try again."
      }, 500);
    }
  }
};
