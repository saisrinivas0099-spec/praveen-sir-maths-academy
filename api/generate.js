
export const maxDuration = 300;

// ======================================================
// MODEL CONFIGURATION
// ======================================================

// One normal generation call.
// Second model is attempted only if the first model fails.
const MODELS = [
  process.env.GEMINI_MODEL || "gemini-3.5-flash-lite",
  process.env.GEMINI_FALLBACK_MODEL || "gemini-3.8-flash"
];

// ======================================================
// JSON SCHEMAS
// ======================================================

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

// ======================================================
// RESPONSE HELPERS
// ======================================================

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

// ======================================================
// INPUT NORMALIZATION
// ======================================================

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
  })).filter(x =>
    x.chapter && x.topic && x.subtopic
  );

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

// ======================================================
// SINGLE-CALL MATHEMATICS GENERATION PROMPT
// ======================================================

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

  const exclusionList = Array.isArray(input.excludeQuestions) && input.excludeQuestions.length
    ? input.excludeQuestions.slice(-25).map((q, i) => `${i + 1}. ${clean(q).slice(0, 220)}`).join("\n")
    : "None";

  return `
ROLE:

You are a senior Mathematics professor, competitive
examination question setter and independent mathematical
quality auditor.

Create a professional Mathematics question paper.

EXAM:
${clean(input.exam, "General")}

SUBJECT:
${clean(input.subject, "Mathematics")}

CHAPTERS:
${input.chapters.join(", ")}

SELECTED TOPICS:
${topicList}

SELECTED SUBTOPICS:
${subtopicList}

NUMBER OF QUESTIONS:
Exactly ${input.count}

QUESTIONS ALREADY GENERATED IN THIS PAPER — DO NOT REPEAT:
${exclusionList}

DIFFICULTIES:
${input.difficulties.join(", ")}

QUESTION TYPE:
${clean(input.questionType, "MCQ")}

SOURCE STYLE:
${clean(input.sourceStyle, "Original Questions")}

INCLUDE SOLUTIONS:
${input.includeSolutions === false ? "No" : "Yes"}

==================================================
1. STRICT SYLLABUS CONTROL
==================================================

- Generate questions only from selected chapters.
- Follow the exact chapter-topic relationship.
- If subtopics are selected, use only those subtopics.
- Never invent chapter or topic names.
- Use exact selected names in output.
- For every question, the chapter field MUST exactly equal one chapter
  listed above.
- For every question, the topic field MUST exactly equal one topic
  listed above for that same chapter. Never invent, abbreviate,
  paraphrase or rename a topic.
- If selected topics are listed, copy the topic name verbatim.
- If selected subtopics are listed, copy the matching subtopic name
  verbatim and keep its exact chapter-topic relationship.
- Distribute questions across selected topics.
- Avoid unrelated concepts.

==================================================
2. QUESTION QUALITY
==================================================

Every question must:

- Test a meaningful mathematical concept.
- Match the selected examination standard.
- Be clear and unambiguous.
- Have all required information.
- Use correct mathematical notation.
- Avoid unnecessary wording.
- Avoid repeated concepts with changed numbers.
- Use meaningful numerical values.
- Have a definite and verifiable answer.

Create a balanced mix of conceptual,
application-based and calculation-based questions.

==================================================
3. DIFFICULTY
==================================================

Easy:
- Fundamental concepts.
- Direct formula applications.
- Basic calculations.

Medium:
- Standard examination-level problems.
- Two or more connected steps.
- Conceptual applications.

Hard:
- Multi-concept problems.
- Advanced applications.
- Challenging calculations.
- Deeper mathematical understanding.

Use ONLY these difficulties:
${input.difficulties.join(", ")}

Do not label an easy question as Hard.

==================================================
4. MCQ RULES
==================================================

For MCQ:

- Exactly four options.
- Exactly one correct option.
- No duplicate options, including mathematically equivalent forms.
- All four options must be genuinely different values/expressions.
- Before finalizing each MCQ, compare every pair of options after simplifying
  expressions and calculating numerical values where possible.
- Do not repeat the correct answer in another format (for example 1/2 and 0.5).
- All distractors must be meaningful.
- Distractors should reflect common student errors.
- Avoid absurd options.
- Do not use All of the Above or None of the Above
  unless genuinely necessary.

Answer must be A, B, C or D.

For Integer questions, options may be an empty array.

For VSAQ, SAQ and LAQ, options may be empty.

For Mixed questions, use appropriate options
depending on the question type.

==================================================
5. MATHEMATICAL SELF-VERIFICATION
==================================================

IMPORTANT:

Before returning the final paper, independently
solve every generated question.

For every question:

1. Solve from the beginning.
2. Recalculate arithmetic.
3. Verify formula selection.
4. Verify signs and powers.
5. Check substitutions.
6. Check roots and domains.
7. Verify the final answer.
8. For MCQ, compare the answer with all options.
9. Ensure exactly one correct option.
10. Verify the solution matches the answer.
11. Check that the question belongs to the selected topic.
12. Check that the difficulty is appropriate.
13. Remove duplicate questions.
14. Repair any error before returning.

Never fabricate a solution.

If a question cannot be verified confidently,
replace it with a new verified question.

==================================================
6. STRICT 6–7 LINE SOLUTION FORMAT (NO STEP NUMBERING)
==================================================

For EVERY requested solution, write exactly 6 or 7 concise, meaningful
lines. This is mandatory.

ABSOLUTE RULES:
- Each line must contain one logical mathematical step or statement.
- NEVER write the solution as a paragraph.
- NEVER use numbered steps or labels such as Step 1, Step 2, (i), (ii).
- Do not use bullets.
- Put a real newline between each line in the JSON solution string.
- Do not insert blank lines between the 6–7 solution lines.
- Use concise teacher-style explanations and show the essential working.
- Keep equations on their own line wherever practical.
- Use LaTeX for mathematical expressions, with valid delimiters.
- Do not skip the key substitution or algebraic transformation.
- The last line must clearly state the final result, prefixed only by
  "Final Answer:".
- Do not count the separate answer field as one of the solution lines.

SUGGESTED 6–7 LINE FLOW (adapt to the question):
Given / required information.
Relevant formula or identity.
Substitute the given values or expressions.
Show the first mathematical transformation.
Show the next simplification or calculation.
Show the final simplification if needed.
Final Answer: [correct result].

For a short problem, use six compact lines without adding irrelevant
working. For a longer problem, use seven lines by combining only
closely related algebraic operations. Never exceed seven lines.

Example style (format only):
Using the identity, ...
$$...$$
Substituting the given values,
$$...$$
Simplifying,
$$...$$
Therefore,
$$...$$
Final Answer: ...

Use readable LaTeX. Never output literal escaped newline text such as \\n;
use actual newline characters in the solution string.

If solutions are not requested, return an empty solution string.

==================================================
7. FINAL CHECK
==================================================

Before returning:

- Exactly ${input.count} questions.
- No duplicate questions.
- Correct answers.
- Correct options.
- Correct chapter and topic mapping.
- Correct difficulty.
- Correct mathematical solutions.
- Valid LaTeX.
- No unrelated questions.

Do not return explanations outside JSON.

Return ONLY valid JSON matching the required schema.
`;
}

// ======================================================
// GEMINI API CALL
// ======================================================

async function callGemini(apiKey, model, prompt) {
  const controller = new AbortController();

  // Leave enough time for a second model attempt within Vercel's
  // configured 300-second function duration.
  const timeout = setTimeout(() => {
    controller.abort();
  }, 45000);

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
              text:
                "You are an expert Mathematics professor. " +
                "Follow the mathematical verification instructions. " +
                "Return valid JSON only."
            }]
          },

          contents: [{
            role: "user",
            parts: [{ text: prompt }]
          }],

          generationConfig: {
            responseMimeType: "application/json",
            responseJsonSchema: GENERATION_SCHEMA,
            temperature: 0.15,
            // Keep reasoning efficient for question-paper generation.
            thinkingConfig: {
              thinkingLevel: model.includes("flash-lite") ? "minimal" : "low"
            },
            maxOutputTokens: 6000
          }
        })
      }
    );

    const raw = await response.text();

    let data;

    try {
      data = JSON.parse(raw);
    } catch {
      throw new Error("Gemini returned invalid JSON.");
    }

    if (!response.ok) {
      const error = new Error(
        data?.error?.message ||
        `Gemini API error ${response.status}`
      );

      error.status = response.status;

      const details = Array.isArray(data?.error?.details)
        ? data.error.details
        : [];

      const retryInfo = details.find(item =>
        String(item["@type"] || "").includes("RetryInfo")
      );

      const quotaFailure = details.find(item =>
        String(item["@type"] || "").includes("QuotaFailure")
      );

      error.retryDelay = retryInfo?.retryDelay || "";
      error.quotaDescription = Array.isArray(quotaFailure?.violations)
        ? quotaFailure.violations
            .map(item => item.description)
            .filter(Boolean)
            .join(" ")
        : "";

      throw error;
    }

    const candidate = data?.candidates?.[0];

    if (!candidate) {
      throw new Error("Gemini returned no questions.");
    }

    if (candidate.finishReason === "MAX_TOKENS") {
      throw new Error(
        "AI output limit reached. Reduce the number of questions."
      );
    }

    if (
      candidate.finishReason &&
      !["STOP"].includes(candidate.finishReason)
    ) {
      throw new Error(
        `Gemini stopped generation: ${candidate.finishReason}`
      );
    }

    const output = candidate.content?.parts
      ?.map(part => part.text || "")
      .join("");

    if (!output) {
      throw new Error("Gemini returned an empty response.");
    }

    try {
      return JSON.parse(output);
    } catch {
      throw new Error(
        "Gemini output could not be parsed. Please reduce question count."
      );
    }

  } finally {
    clearTimeout(timeout);
  }
}

// ======================================================
// GROQ API CALL (AUTOMATIC FALLBACK)
// ======================================================

async function callGroq(apiKey, model, prompt) {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 45000);

  try {
    const response = await fetch(
      "https://api.groq.com/openai/v1/chat/completions",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${apiKey}`
        },
        signal: controller.signal,
        body: JSON.stringify({
          model,
          messages: [
            {
              role: "system",
              content: "You are an expert Mathematics professor and question setter. Follow all mathematical verification instructions. Return one valid JSON object only."
            },
            { role: "user", content: prompt }
          ],
          response_format: { type: "json_object" },
          max_completion_tokens: 6000
        })
      }
    );

    const raw = await response.text();
    let data;

    try {
      data = JSON.parse(raw);
    } catch {
      throw new Error("Groq returned an unreadable API response.");
    }

    if (!response.ok) {
      const error = new Error(
        data?.error?.message || `Groq API error ${response.status}`
      );
      error.status = response.status;
      error.provider = "Groq";
      error.retryDelay =
        response.headers.get("retry-after") ||
        response.headers.get("x-ratelimit-reset-requests") ||
        "";
      throw error;
    }

    const output = data?.choices?.[0]?.message?.content;
    if (!output) {
      throw new Error("Groq returned an empty response.");
    }

    try {
      return JSON.parse(output);
    } catch {
      throw new Error("Groq output was not valid JSON. Please retry this batch.");
    }
  } finally {
    clearTimeout(timeout);
  }
}

// ======================================================
// MODEL FALLBACK
// ======================================================

async function generateWithFallback(apiKey, groqApiKey, prompt) {
  let lastError = null;
  const geminiModels = unique(MODELS);
  const attempts = [];

  if (apiKey) {
    for (const model of geminiModels) {
      attempts.push({
        provider: "Gemini",
        model,
        run: () => callGemini(apiKey, model, prompt)
      });
    }
  }

  if (groqApiKey) {
    attempts.push({
      provider: "Groq",
      model: process.env.GROQ_MODEL || "openai/gpt-oss-120b",
      run: () => callGroq(
        groqApiKey,
        process.env.GROQ_MODEL || "openai/gpt-oss-120b",
        prompt
      )
    });
  }

  if (!attempts.length) {
    const error = new Error(
      "No AI provider configured. Add GEMINI_API_KEY and/or GROQ_API_KEY in Vercel Environment Variables."
    );
    error.status = 500;
    throw error;
  }

  for (const attempt of attempts) {
    try {
      console.log(
        "Trying question generation provider:",
        attempt.provider,
        attempt.model,
        "promptChars:",
        prompt.length
      );
      const startedAt = Date.now();
      const result = await attempt.run();
      console.log(
        "Question generation succeeded:",
        attempt.provider,
        attempt.model,
        "durationMs:",
        Date.now() - startedAt
      );
      return result;
    } catch (error) {
      lastError = error;
      console.error(
        "Question generation provider failed:",
        attempt.provider,
        attempt.model,
        error.status,
        error.message
      );

      const retryable =
        error.status === 429 ||
        error.status === 408 ||
        error.status === 500 ||
        error.status === 502 ||
        error.status === 503 ||
        error.status === 504 ||
        error.name === "AbortError";

      if (!retryable) throw error;
    }
  }

  const error = new Error(
    lastError?.message ||
    "All configured AI providers failed. Check provider quota and API logs."
  );
  error.status = lastError?.status || 503;
  error.retryDelay = lastError?.retryDelay || "";
  error.quotaDescription = lastError?.quotaDescription || "";
  error.provider = lastError?.provider || "AI providers";
  throw error;
}

// ======================================================
// ANSWER VALIDATION
// ======================================================

function isValidMCQAnswer(answer, options) {
  const value = normalize(answer);

  const letter = value.match(
    /^(?:option )?([a-d])$/
  );

  if (letter) {
    const index =
      letter[1].charCodeAt(0) - 97;

    return index >= 0 && index < 4;
  }

  return options.some(option =>
    normalize(option) === value
  );
}

// ======================================================
// QUESTION VALIDATION
// ======================================================

function validateQuestions(data, input) {
  if (!Array.isArray(data?.questions)) {
    throw new Error(
      "AI did not return a valid question list."
    );
  }

  if (data.questions.length !== input.count) {
    throw new Error(
      `Expected ${input.count} questions but received ${data.questions.length}.`
    );
  }

  const seen = new Set();

  const allowedDifficulties =
    input.difficulties.map(normalize);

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

  // Resolve AI-generated labels to the exact syllabus labels selected
  // by the user. This handles harmless wording/capitalization variations
  // without allowing questions from an unselected chapter or topic.
  function resolveSelectedLabel(value, allowedValues) {
    const candidate = normalize(value);
    if (!candidate) return null;

    const exact = allowedValues.find(x =>
      normalize(x) === candidate
    );
    if (exact) return exact;

    const partial = allowedValues.filter(x => {
      const allowed = normalize(x);
      return allowed && (
        allowed.includes(candidate) ||
        candidate.includes(allowed)
      );
    });

    return partial.length === 1 ? partial[0] : null;
  }

  return data.questions.map((item, index) => {
    const question = clean(item.question);
    const answer = clean(item.answer);
    const solution = formatSolution(item.solution);

    const options = Array.isArray(item.options)
      ? item.options.map(clean)
      : [];

    const rawChapter = clean(item.chapter);
    const rawTopic = clean(item.topic);
    const rawSubtopic = clean(item.subtopic);
    const difficulty = clean(item.difficulty);

    const chapter = resolveSelectedLabel(
      rawChapter,
      input.chapters
    ) || rawChapter;

    const chapterTopics = input.topics
      .filter(x => normalize(x.chapter) === normalize(chapter))
      .map(x => x.topic);

    let topic = rawTopic;
    if (chapterTopics.length) {
      topic = resolveSelectedLabel(rawTopic, chapterTopics) ||
        (chapterTopics.length === 1 ? chapterTopics[0] : rawTopic);
    }

    const chapterTopicSubtopics = input.subtopics
      .filter(x =>
        normalize(x.chapter) === normalize(chapter) &&
        normalize(x.topic) === normalize(topic)
      )
      .map(x => x.subtopic);

    let subtopic = rawSubtopic;
    if (chapterTopicSubtopics.length) {
      subtopic = resolveSelectedLabel(rawSubtopic, chapterTopicSubtopics) ||
        (chapterTopicSubtopics.length === 1
          ? chapterTopicSubtopics[0]
          : rawSubtopic);
    }

    const number = index + 1;

    if (!question || question.length < 8) {
      throw new Error(
        `Question ${number} is incomplete.`
      );
    }

    if (!answer) {
      throw new Error(
        `Question ${number} has no answer.`
      );
    }

    if (
      input.includeSolutions !== false &&
      !solution
    ) {
      throw new Error(
        `Question ${number} has no solution.`
      );
    }

    const key = normalize(question);

    if (seen.has(key)) {
      throw new Error(
        `Duplicate question ${number} detected.`
      );
    }

    seen.add(key);

    if (isMCQ) {
      if (options.length !== 4) {
        throw new Error(
          `Question ${number} must have four options.`
        );
      }

      if (
        new Set(options.map(normalize)).size !== 4
      ) {
        throw new Error(
          `Question ${number} has duplicate options.`
        );
      }

      if (!isValidMCQAnswer(answer, options)) {
        throw new Error(
          `Question ${number} has an invalid answer.`
        );
      }
    }

    if (
      !allowedDifficulties.includes(
        normalize(difficulty)
      )
    ) {
      throw new Error(
        `Question ${number} has an invalid difficulty.`
      );
    }

    if (
      !input.chapters.some(
        x => normalize(x) === normalize(chapter)
      )
    ) {
      throw new Error(
        `Question ${number} has an invalid chapter.`
      );
    }

    if (allowedPairs.length) {
      const validTopic = allowedPairs.some(x =>
        x.chapter === normalize(chapter) &&
        x.topic === normalize(topic)
      );

      if (!validTopic) {
        throw new Error(
          `Question ${number} is outside selected topics. AI returned "${rawTopic}" for chapter "${rawChapter}". Selected topics: ${input.topics.filter(x => normalize(x.chapter) === normalize(chapter)).map(x => x.topic).join(", ")}.`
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
          `Question ${number} is outside selected subtopics.`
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

// ======================================================
// MAIN API HANDLER
// ======================================================

export default {
  async fetch(request) {
    if (request.method !== "POST") {
      return jsonResponse({
        success: false,
        error: "Only POST requests are allowed."
      }, 405);
    }

    try {
      const apiKey = process.env.GEMINI_API_KEY || "";
      const groqApiKey = process.env.GROQ_API_KEY || "";

      if (!apiKey && !groqApiKey) {
        return jsonResponse({
          success: false,
          error: "No AI API key configured. Add GEMINI_API_KEY and/or GROQ_API_KEY in Vercel Environment Variables."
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

      input.questionType = clean(
        input.questionType,
        "MCQ"
      );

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

      const allowedDifficulties = [
        "Easy",
        "Medium",
        "Hard"
      ];

      if (
        !input.difficulties.length ||
        input.difficulties.some(
          x => !allowedDifficulties.includes(x)
        )
      ) {
        return jsonResponse({
          success: false,
          error: "Select valid difficulties."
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

      if (!allowedTypes.includes(input.questionType)) {
        return jsonResponse({
          success: false,
          error: "Invalid question type."
        }, 400);
      }

      // STEP 1: Generate and validate. If MCQ options are duplicated,
      // ask the model once more for a fresh, fully checked paper.
      const prompt = buildGenerationPrompt(input);

      let generated = await generateWithFallback(
        apiKey,
        groqApiKey,
        prompt
      );

      let finalQuestions;

      try {
        finalQuestions = validateQuestions(generated, input);
      } catch (validationError) {
        const duplicateOptions =
          /has duplicate options/i.test(validationError.message || "");

        if (!duplicateOptions || input.questionType !== "MCQ") {
          throw validationError;
        }

        console.warn(
          "Duplicate MCQ options detected. Retrying generation once."
        );

        const retryPrompt = prompt + `

IMPORTANT CORRECTION — PREVIOUS OUTPUT FAILED VALIDATION:
At least one question contained duplicate or equivalent answer options.
Generate a completely fresh paper of exactly ${input.count} questions.
For EVERY MCQ, ensure all four options are distinct in meaning and value.
Check equivalent forms such as fractions, decimals, signs, and simplified
expressions. Recalculate the correct answer and solution after checking
the options. Never copy an option twice. Return JSON only.
`;

        generated = await generateWithFallback(
          apiKey,
          groqApiKey,
          retryPrompt
        );

        // The second result must pass every original validation rule.
        finalQuestions = validateQuestions(generated, input);
      }

      // STEP 2: SERVER-SIDE VALIDATION COMPLETED

      const title =
        clean(generated.paperTitle) ||
        clean(input.title) ||
        "Mathematics Practice Paper";

      // STEP 3: RESPONSE
      return jsonResponse({
        success: true,
        title,
        paperTitle: title,
        questions: finalQuestions,
        totalQuestions: finalQuestions.length,

        // One-pass AI self-check plus backend validation.
        // This is NOT an independent second AI review.
        qualityChecked: true,
        reviewerApproved: null,
        reviewIssues: []
      });

    } catch (error) {
      console.error(
        "Question generation error:",
        error
      );

      const status = error.status || 500;

      let message =
        error.message ||
        "Question generation failed. Please try again.";

      if (status === 429) {
        const quotaDetail = error.quotaDescription || error.message;
        const retryDetail = error.retryDelay
          ? ` Google suggested retry delay: ${error.retryDelay}.`
          : " Check the model's RPM, TPM and daily request limits in Google AI Studio.";

        message =
          `${error.provider || "AI provider"} quota/rate limit reached. ${quotaDetail}${retryDetail}`;
      }

      if (status === 503) {
        message =
          `${error.provider || "AI provider"} service is temporarily busy. Please try again.`;
      }

      if (error.name === "AbortError") {
        message =
          "All configured AI providers timed out. Please retry a smaller batch and check Vercel Function Logs.";
      }

      return jsonResponse({
        success: false,
        error: message,
        code:
          status === 429
            ? "QUOTA_EXCEEDED"
            : "GENERATION_ERROR"
      }, status);
    }
  }
};
