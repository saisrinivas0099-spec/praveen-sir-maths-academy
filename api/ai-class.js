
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
        required: ["heading", "narration", "boardText", "durationHint"]
      }
    }
  },
  required: ["title", "description", "scenes"]
};

function json(data, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "Cache-Control": "no-store"
    }
  });
}

export default {
  async fetch(request) {
    if (request.method !== "POST") {
      return json({ success: false, error: "POST only" }, 405);
    }

    try {
      const key = process.env.GEMINI_API_KEY;

      if (!key) {
        return json({
          success: false,
          error: "GEMINI_API_KEY is missing in Vercel."
        }, 500);
      }

      const input = await request.json();

      const chapter = String(input.chapter || "").trim();
      const topic = String(input.topic || "").trim();
      const language = String(input.language || "English");
      const level = String(input.level || "EAPCET");
      const teacherStyle = String(input.teacherStyle || "Friendly Mathematics Professor");

      if (!chapter || !topic) {
        return json({
          success: false,
          error: "Chapter and Topic are required."
        }, 400);
      }

      const prompt = `
You are an expert Indian Mathematics teacher and educational video script writer.

Create a complete Mathematics video lesson.

Exam/Level: ${level}
Chapter: ${chapter}
Topic: ${topic}
Teaching language: ${language}
Teacher style: ${teacherStyle}

Return 6 to 10 scenes in teaching order.

Each scene must contain:
- heading: short slide heading
- narration: natural teacher speech in ${language}
- boardText: 2 to 5 short lines for a digital blackboard
- durationHint: approximate seconds as text

Teaching requirements:
1. Start with a friendly introduction.
2. Explain the concept clearly.
3. Show formulas and their meaning.
4. Include at least two worked mathematical examples.
5. Explain every calculation in logical order.
6. End with a short recap.
7. Do not invent mathematical formulas.
8. Verify all calculations.
9. Keep narration suitable for spoken teaching.
10. Do not include markdown or HTML.
11. Do not put LaTeX commands in boardText.
12. Use readable mathematical symbols such as √, π, ∫, ≤, ≥, ² and ³.
13. Keep each boardText line short.
14. Do not use numbered steps.
15. Never skip important intermediate calculations.

Return only JSON matching the response schema.
`;

      const response = await fetch(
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
          })
        }
      );

      const raw = await response.json();

      if (!response.ok) {
        return json({
          success: false,
          error: raw?.error?.message || "Gemini API request failed."
        }, response.status);
      }

      const text = raw?.candidates?.[0]?.content?.parts
        ?.map(p => p.text || "")
        .join("");

      if (!text) {
        throw new Error("Gemini returned an empty lesson.");
      }

      const lesson = JSON.parse(text);

      if (!Array.isArray(lesson.scenes) || lesson.scenes.length < 2) {
        throw new Error("Lesson scenes are incomplete.");
      }

      return json({
        success: true,
        lesson
      });

    } catch (error) {
      console.error("AI class generation:", error);

      return json({
        success: false,
        error: error.message || "AI class generation failed."
      }, 500);
    }
  }
};

