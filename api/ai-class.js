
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
          boardText: { type: "ARRAY", items: { type: "STRING" } },
          durationHint: { type: "STRING" }
        },
        required: ["heading", "narration", "boardText", "durationHint"]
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
You are an expert Mathematics teacher at an Indian EdTech academy.

Create a complete teaching video lesson.

Subject: ${subject}
Class/Batch: ${className}
Chapter: ${chapter}
Topic: ${topic}
Language: ${language}
Target duration: ${duration} minutes

Create 6 to 10 scenes in proper teaching order.

TEACHING REQUIREMENTS:

- Begin with a friendly introduction.
- Explain the concept from basics.
- Explain definitions and formulas.
- Include at least two worked examples.
- Show calculations step by step.
- Include intermediate mathematical steps.
- Explain the logic behind every important step.
- End with a recap.
- Keep narration natural for AI voice.
- Use ${language} throughout the narration.
- Do not invent mathematical facts.
- Verify all mathematical calculations.

DIGITAL BOARD REQUIREMENTS:

- Each scene must have a short heading.
- boardText must be an array of short individual lines.
- Do not put the entire explanation in one line.
- Use readable mathematical symbols.
- Use symbols like √, π, ∫, ≤, ≥, ² and ³.
- Avoid LaTeX commands.
- Do not use HTML or Markdown.

Return only JSON matching the supplied schema.
`;

    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 55000);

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
        error: raw?.error?.message || "Gemini API request failed."
      });
    }

    const generatedText = raw?.candidates?.[0]?.content?.parts
      ?.map(part => part.text || "")
      .join("");

    if (!generatedText) {
      throw new Error("Gemini returned an empty lesson.");
    }

    const lesson = JSON.parse(generatedText);

    if (!Array.isArray(lesson.scenes) || lesson.scenes.length < 2) {
      throw new Error("AI did not generate enough lesson scenes.");
    }

    const scenes = lesson.scenes.map((scene, index) => ({
      heading: String(scene.heading || `Scene ${index + 1}`),
      narration: String(scene.narration || ""),
      boardText: Array.isArray(scene.boardText)
        ? scene.boardText.join("\n")
        : String(scene.boardText || ""),
      durationHint: String(scene.durationHint || "")
    }));

    if (scenes.some(scene => !scene.narration.trim())) {
      throw new Error("One or more scenes have empty narration.");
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

    return send(res, error.name === "AbortError" ? 504 : 500, {
      success: false,
      error: error.name === "AbortError"
        ? "Gemini request timed out. Please try again."
        : error.message || "AI lesson generation failed."
    });
  }
}
