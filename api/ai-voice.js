
function json(data, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      "Content-Type": "application/json",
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
          error: "GEMINI_API_KEY is missing."
        }, 500);
      }

      const input = await request.json();
      const text = String(input.text || "").trim();
      const voice = String(input.voice || "Kore");
      const style = String(input.style || "Clear, friendly Indian mathematics teacher");

      if (!text) {
        return json({
          success: false,
          error: "Narration text is empty."
        }, 400);
      }

      if (text.length > 7000) {
        return json({
          success: false,
          error: "Narration is too long. Generate shorter scenes."
        }, 400);
      }

      const response = await fetch(
        "https://generativelanguage.googleapis.com/v1beta/models/gemini-3.8-flash-tts:generateContent",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "x-goog-api-key": key
          },
          body: JSON.stringify({
            contents: [{
              role: "user",
              parts: [{
                text,
                speechMetadata: { style }
              }]
            }],
            generationConfig: {
              responseModalities: ["AUDIO"],
              speechConfig: {
                voiceConfig: {
                  prebuiltVoiceConfig: {
                    voiceName: voice
                  }
                }
              }
            }
          })
        }
      );

      const result = await response.json();

      if (!response.ok) {
        return json({
          success: false,
          error: result?.error?.message || "Gemini voice generation failed."
        }, response.status);
      }

      const audioPart = result?.candidates?.[0]?.content?.parts
        ?.find(part => part.inlineData?.data);

      if (!audioPart) {
        throw new Error("Gemini did not return audio.");
      }

      const audioBytes = Buffer.from(
        audioPart.inlineData.data,
        "base64"
      );

      return new Response(audioBytes, {
        status: 200,
        headers: {
          "Content-Type": audioPart.inlineData.mimeType || "audio/wav",
          "Content-Length": String(audioBytes.length),
          "Cache-Control": "no-store"
        }
      });

    } catch (error) {
      console.error("AI voice error:", error);

      return json({
        success: false,
        error: error.message || "Voice generation failed."
      }, 500);
    }
  }
};
