
const MODEL = "gemini-3.8-flash";

const SCHEMA = {
  type: "OBJECT",
  properties: {
    title: { type: "STRING" },
    description: { type: "STRING" },
    scenes: {
      type: "ARRAY",
      items: {
        type: "OBJECT",
        properties: {
          heading: { type: "STRING" },
          narration: { type: "STRING" },
          boardText: {
            type: "ARRAY",
            items: { type: "STRING" }
          },
          durationHint: { type: "STRING" }
        },
        required: [
          "heading",
          "narration",
          "boardText",
          "durationHint"
        ]
      }
    }
  },
  required: ["title", "description", "scenes"]
};

function send(res, status, data) {
  return res.status(status).json(data);
}

export default async function handler(req, res) {
  res.setHeader("Cache-Control", "no-store");

  if (req.method !== "POST") {
    return send(res, 405, {
      success: false,
      error: "POST method required."
    });
  }

  try {
    const key = process.env.GEMINI_API_KEY;

    if (!key) {
      return send(res, 500, {
        success: false,
        error: "GEMINI_API_KEY missing in Vercel Environment Variables."
      });
    }

    const input = typeof req.body === "string"
      ? JSON.parse(req.body)
      : req.body || {};

    const topic = String(input.topic || "").trim();
    const chapter = String(input.chapter || topic).trim();
    const subject = String(input.subject || "Mathematics");
    const className = String(input.className || "Intermediate");
    const language = String(input.language || "English");
    const duration = String(input.duration || "30");

    if (!topic) {
      return send(res, 400, {
        success: false,
        error: "Please enter a lesson topic."
      });
    }

    const prompt = `
You are an expert ${subject} teacher at an Indian EdTech academy.

Create a professional teaching video lesson.

Subject: ${subject}
Class/Batch: ${className}
Chapter: ${chapter}
Topic: ${topic}
Language: ${language}
Target duration: ${duration} minutes

Create 6 to 10 scenes in proper teaching order.

TEACHING REQUIREMENTS:
- Start with a friendly introduction.
- Explain the concept from basics.
- Explain definitions and formulas.
- Include at least two worked examples.
- Show calculations step by step.
- Explain the logic behind important steps.
- End with a recap.
- Use ${language} throughout narration.
- Keep narration natural for AI voice.
- Verify all mathematical calculations.
- Do not invent mathematical facts.

DIGITAL BOARD REQUIREMENTS:
- boardText MUST be an array of individual short lines.
- Each array item must be one separate board line.
- Do not put a complete paragraph in one item.
- Keep lines in the same order as the teacher narration.
- Break definitions into short readable points.
- Break mathematical calculations into separate steps.
- Keep formulas on separate lines.
- Use symbols such as √, π, ∫, ≤, ≥, ² and ³.
- Do not use LaTeX commands.
- Do not use HTML or Markdown.
- Avoid unrelated decorative text.
- Prefer 3 to 10 board lines per scene.
- Narration should explain the board lines in order.

EXAMPLE:
boardText:
[
  "Let A = {1, 2, 3, 4}",
  "A is a finite set",
  "Number of elements = 4",
  "Therefore n(A) = 4"
]

Return only valid JSON matching the supplied schema.
`;

    const controller = new AbortController();
    const timeout = setTimeout(
      () => controller.abort(),
      55000
    );

    let response;

    try {
      response = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/${MODEL}:generateContent`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "x-goog-api-key": key
          },
          body: JSON.stringify({
            contents: [{
              role: "user",
              parts: [{ text: prompt }]
            }],
            generationConfig: {
              responseMimeType: "application/json",
              responseJsonSchema: SCHEMA,
              temperature: 0.3,
              maxOutputTokens: 12000
            }
          }),
          signal: controller.signal
        }
      );
    } finally {
      clearTimeout(timeout);
    }

    const raw = await response.json();

    if (!response.ok) {
      console.error("Gemini API error:", raw);

      return send(res, response.status, {
        success: false,
        error:
          raw?.error?.message ||
          "Gemini API request failed."
      });
    }

    const generatedText =
      raw?.candidates?.[0]?.content?.parts
        ?.map(part => part.text || "")
        .join("");

    if (!generatedText) {
      throw new Error("Gemini returned an empty lesson.");
    }

    const lesson = JSON.parse(generatedText);

    if (
      !Array.isArray(lesson.scenes) ||
      lesson.scenes.length < 2
    ) {
      throw new Error(
        "AI did not generate enough lesson scenes."
      );
    }

    const scenes = lesson.scenes.map((scene, index) => {
      const boardLines = Array.isArray(scene.boardText)
        ? scene.boardText
        : String(scene.boardText || "").split(/\r?\n/);

      return {
        heading: String(
          scene.heading || `Scene ${index + 1}`
        ),
        narration: String(scene.narration || ""),
        boardText: boardLines
          .map(line => String(line).trim())
          .filter(Boolean)
          .slice(0, 18)
          .join("\n"),
        durationHint: String(scene.durationHint || "")
      };
    });

    if (
      scenes.some(scene => !scene.narration.trim())
    ) {
      throw new Error(
        "One or more scenes have empty narration."
      );
    }

    return send(res, 200, {
      success: true,
      title: lesson.title || topic,
      description: lesson.description || "",
      scenes,
      lesson: {
        ...lesson,
        scenes
      },
      model: MODEL
    });

  } catch (error) {
    console.error("AI lesson generation error:", error);

    return send(
      res,
      error.name === "AbortError" ? 504 : 500,
      {
        success: false,
        error: error.name === "AbortError"
          ? "Gemini request timed out. Please try again."
          : error.message || "AI lesson generation failed."
      }
    );
  }
}
