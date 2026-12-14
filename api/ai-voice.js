
export default async function handler(req, res) {
  if (req.method !== "POST") {
    return res.status(405).json({
      success: false,
      message: "Method not allowed"
    });
  }

  try {
    const {
      text,
      language = "English"
    } = req.body || {};

    if (!text || !text.trim()) {
      return res.status(400).json({
        success: false,
        message: "Text is required"
      });
    }

    const apiKey = process.env.ELEVENLABS_API_KEY;

    // Telugu -> Bunty
    // English -> Raju
    const selectedLanguage = language.toLowerCase();

    const voiceId =
      selectedLanguage.includes("telugu") || selectedLanguage === "te"
        ? process.env.ELEVENLABS_TELUGU_VOICE_ID
        : selectedLanguage.includes("hindi") || selectedLanguage === "hi"
          ? process.env.ELEVENLABS_HINDI_VOICE_ID
          : process.env.ELEVENLABS_ENGLISH_VOICE_ID;

    if (!apiKey || !voiceId) {
      return res.status(500).json({
        success: false,
        message: "ElevenLabs API key or voice ID is missing"
      });
    }

    const isTelugu = selectedLanguage.includes("telugu") || selectedLanguage === "te";
    const isHindi = selectedLanguage.includes("hindi") || selectedLanguage === "hi";
    const modelId = process.env.ELEVENLABS_MODEL_ID || "eleven_multilingual_v2";
    const voiceSettings = {
      // Lower stability gives a more expressive, less monotonous classroom delivery.
      stability: isTelugu ? 0.40 : 0.45,
      similarity_boost: 0.76,
      // Style and speed are supported by multilingual v2 / v3, not v4.
      ...(modelId === "eleven_v4" ? {} : {
        style: isTelugu ? 0.32 : 0.25,
        speed: isTelugu ? 0.93 : 0.97
      }),
      use_speaker_boost: true
    };

    const response = await fetch(
      `https://api.elevenlabs.io/v1/text-to-speech/${voiceId}?output_format=mp3_44100_128`,
      {
        method: "POST",
        headers: {
          "xi-api-key": apiKey,
          "Content-Type": "application/json",
          "Accept": "audio/mpeg"
        },
        body: JSON.stringify({
          text: text.slice(0, 10000),
          model_id: modelId,
          voice_settings: voiceSettings
        })
      }
    );

    if (!response.ok) {
      const error = await response.text();

      return res.status(response.status).json({
        success: false,
        message: "ElevenLabs voice generation failed",
        error
      });
    }

    const audioBuffer = Buffer.from(
      await response.arrayBuffer()
    );

    res.setHeader("Content-Type", "audio/mpeg");
    res.setHeader(
      "Content-Disposition",
      'inline; filename="academy-voice.mp3"'
    );

    return res.status(200).send(audioBuffer);

  } catch (error) {
    console.error("AI Voice Error:", error);

    return res.status(500).json({
      success: false,
      message: error.message
    });
  }
}
