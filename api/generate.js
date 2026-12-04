
const GEMINI_API_KEY = process.env.GEMINI_API_KEY;

const MODELS = [
  "gemini-2.5-flash",
  "gemini-2.0-flash"
];

const sleep = (ms) =>
  new Promise((resolve) => setTimeout(resolve, ms));

async function callGemini(model, prompt) {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 45000);

  try {
    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${GEMINI_API_KEY}`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          contents: [
            {
              parts: [{ text: prompt }]
            }
          ],
          generationConfig: {
            temperature: 0.7,
            maxOutputTokens: 8192
          }
        }),
        signal: controller.signal
      }
    );

    const data = await response.json();

    if (!response.ok) {
      const error = new Error(
        data?.error?.message || `Gemini API Error ${response.status}`
      );
      error.status = response.status;
      throw error;
    }

    const result =
      data?.candidates?.[0]?.content?.parts
        ?.map((part) => part.text || "")
        .join("\n") || "";

    if (!result.trim()) {
      throw new Error("Gemini returned an empty response.");
    }

    return result;
  } finally {
    clearTimeout(timeout);
  }
}

export default async function handler(req, res) {
  if (req.method !== "POST") {
    return res.status(405).json({
      success: false,
      error: "Method not allowed"
    });
  }

  if (!GEMINI_API_KEY) {
    return res.status(500).json({
      success: false,
      error: "GEMINI_API_KEY is missing in Vercel Environment Variables."
    });
  }

  try {
    const body = req.body || {};

    // Supports a prompt directly or common frontend field names.
    const prompt =
      body.prompt ||
      body.questionPrompt ||
      body.input ||
      body.userPrompt;

    if (!prompt || typeof prompt !== "string") {
      return res.status(400).json({
        success: false,
        error: "Prompt is missing."
      });
    }

    let lastError;

    for (const model of MODELS) {
      for (let attempt = 0; attempt < 2; attempt++) {
        try {
          const text = await callGemini(model, prompt);

          return res.status(200).json({
            success: true,
            text,
            result: text,
            model
          });
        } catch (error) {
          lastError = error;

          const retryable =
            error.name === "AbortError" ||
            [429, 500, 502, 503, 504].includes(error.status);

          if (!retryable) break;

          if (attempt === 0) {
            await sleep(1500);
          }
        }
      }
    }

    console.error("Gemini generation failed:", lastError);

    const status = lastError?.status === 429 ? 429 : 503;

    return res.status(status).json({
      success: false,
      error:
        status === 429
          ? "Gemini API quota or rate limit reached. Please try again later."
          : "Gemini is temporarily busy. Please try again in a minute.",
      details: lastError?.message || "Unknown API error"
    });
  } catch (error) {
    console.error("Generate API error:", error);

    return res.status(500).json({
      success: false,
      error: "Question generation failed.",
      details: error.message
    });
  }
}
