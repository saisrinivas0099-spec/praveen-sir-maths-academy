export const config = { maxDuration: 60 };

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
const send = (res, status, data) => res.status(status).json(data);
const clean = value => String(value ?? "").trim();

function makePrompt(input) {
  return `
You are a highly experienced Indian Mathematics faculty member teaching a real classroom. Create a natural, engaging lesson for Praveen Sir Maths Academy in the selected language.\nSelected teaching language: ${input.language}.\nLanguage rules: If Telugu + English, use conversational Telugu in Telugu script naturally mixed with English math terms. If English, teach entirely in clear spoken Indian English. If Hindi + English, use conversational Hindi in Devanagari naturally mixed with English math terms. If Hindi, use natural spoken Hindi in Devanagari. Keep mathematical notation universal.

Exam: ${input.exam}
Class / batch: ${input.className}
Chapter: ${input.chapter}
Topic: ${input.topic}
Subtopic: ${input.subtopic || "Choose foundational sub-concepts"}
Target duration: ${input.duration} minutes

NATURAL TEACHER VOICE:
- Narration MUST follow the selected teaching language and script defined above. For Telugu + English, use conversational Telugu mixed with standard English maths terms. For English, use clear spoken Indian English. For Hindi options, use natural Hindi in Devanagari mixed with English maths terms.
- Sound like an experienced teacher speaking to students in a classroom, not reading an article or textbook.
- For Telugu + English, speak in natural Telangana-style conversational Telugu, written in Telugu script, with familiar Mathematics terms in English where natural. Telugu-only must be fluent spoken Telugu, not textbook or highly Sanskritized Telugu.
- TELUGU PRONUNCIATION IS CRITICAL: write every Telugu word in Telugu script; NEVER use Roman Telugu or English-letter spellings of Telugu words. Use short, complete spoken sentences that a Telugu TTS voice can pronounce cleanly.
- Prefer natural classroom phrases such as “ఇప్పుడు ఒకసారి గమనించండి”, “ఇక్కడ మనం ఏం చేయాలి?” and “ఇది పరీక్షలో ముఖ్యమైనది” when they fit. Do not repeat phrases mechanically.
- In narration, speak mathematical expressions in words (for example, say “x స్క్వేర్” rather than reading a raw symbolic string). Keep compact mathematical notation on the digital board only.
- Sound like an experienced teacher speaking directly to students, not reading an article or textbook. Vary sentence length and rhythm.
- Use commas, full stops and ellipses for natural pauses. NEVER include literal bracket cues such as [pause] in narration because the voice may read them aloud.
- Avoid robotic repetition, generic filler, long compound sentences, overly formal Telugu, and Roman Telugu.
- Begin with a warm introduction and a motivating real-world / prior-concept connection.
- Teach from basics; explain WHY each formula or step works.
- Include at least TWO fully worked mathematical examples where appropriate. Explain every calculation step in narration and show the same steps on the board.
- Ask short student-check questions and give a short pause before explaining the answer.
- Include common mistakes, exam relevance where appropriate, recap and 2-3 homework questions.
- Ensure every mathematical statement and worked answer is correct. Do not fabricate syllabus details.

DIGITAL BOARD:
- Create 6-10 scenes in teaching order.
- Each scene has a short heading, spoken narration, and boardText array.
- boardText items must be short individual lines in exact teaching order, not paragraphs.
- Use readable Unicode math symbols. Do not use LaTeX commands, HTML or Markdown.
- The teacher narration must explain the board lines in order.
- Keep the spoken narration detailed enough for a real lesson; do not make it a summary.
- Return valid JSON only matching the schema.
`;
}

async function callGemini(key, model, prompt) {
  const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`, {
    method: "POST",
    headers: { "Content-Type": "application/json", "x-goog-api-key": key },
    body: JSON.stringify({
      systemInstruction: { parts: [{ text: "You are a senior Mathematics teacher. Return valid JSON only. Verify all calculations." }] },
      contents: [{ role: "user", parts: [{ text: prompt }] }],
      generationConfig: { responseMimeType: "application/json", responseJsonSchema: SCHEMA, temperature: 0.45, maxOutputTokens: 10000 }
    }),
    signal: AbortSignal.timeout(50000)
  });
  const raw = await response.text();
  let data;
  try { data = JSON.parse(raw); } catch { throw new Error("Gemini returned an unreadable response."); }
  if (!response.ok) {
    const error = new Error(data?.error?.message || `Gemini API error ${response.status}`);
    error.status = response.status;
    throw error;
  }
  const output = data?.candidates?.[0]?.content?.parts?.map(part => part.text || "").join("");
  if (!output) throw new Error("Gemini returned an empty lesson.");
  return JSON.parse(output);
}

async function callGroq(key, model, prompt) {
  const response = await fetch("https://api.groq.com/openai/v1/chat/completions", {
    method: "POST",
    headers: { "Content-Type": "application/json", Authorization: `Bearer ${key}` },
    body: JSON.stringify({
      model,
      messages: [
        { role: "system", content: "You are a senior Mathematics teacher. Return one valid JSON object only. Verify all calculations." },
        { role: "user", content: prompt }
      ],
      response_format: { type: "json_object" },
      temperature: 0.45,
      max_completion_tokens: 10000
    }),
    signal: AbortSignal.timeout(110000)
  });
  const raw = await response.text();
  let data;
  try { data = JSON.parse(raw); } catch { throw new Error("Groq returned an unreadable response."); }
  if (!response.ok) {
    const error = new Error(data?.error?.message || `Groq API error ${response.status}`);
    error.status = response.status;
    throw error;
  }
  const output = data?.choices?.[0]?.message?.content;
  if (!output) throw new Error("Groq returned an empty lesson.");
  return JSON.parse(output);
}

function normalizeLesson(lesson, topic) {
  if (!lesson || !Array.isArray(lesson.scenes) || lesson.scenes.length < 4) {
    throw new Error("AI lesson structure is incomplete. Please generate again.");
  }
  const scenes = lesson.scenes.slice(0, 10).map((scene, index) => {
    const lines = Array.isArray(scene.boardText) ? scene.boardText : String(scene.boardText || "").split(/\r?\n/);
    return {
      heading: clean(scene.heading) || `Scene ${index + 1}`,
      narration: clean(scene.narration),
      boardText: lines.map(clean).filter(Boolean).slice(0, 18),
      durationHint: clean(scene.durationHint)
    };
  });
  if (scenes.some(scene => !scene.narration || !scene.boardText.length)) {
    throw new Error("One or more scenes are missing narration or board steps.");
  }
  return { title: clean(lesson.title) || topic, description: clean(lesson.description), scenes };
}

export default async function handler(req, res) {
  res.setHeader("Cache-Control", "no-store");
  if (req.method !== "POST") return send(res, 405, { success: false, error: "POST method required." });
  try {
    const input = typeof req.body === "string" ? JSON.parse(req.body) : req.body || {};
    const topic = clean(input.topic);
    const chapter = clean(input.chapter) || topic;
    const exam = clean(input.exam) || "General Mathematics";
    const className = clean(input.className) || "Intermediate";
    const subtopic = clean(input.subtopic);
    const duration = Math.max(5, Math.min(45, Number(input.duration) || 15));
    if (!topic) return send(res, 400, { success: false, error: "Please enter a lesson topic." });
    const language = clean(input.language) || "Telugu + English";
    const prompt = makePrompt({ topic, chapter, exam, className, subtopic, duration, language });
    const geminiKey = clean(process.env.GEMINI_API_KEY);
    const groqKey = clean(process.env.GROQ_API_KEY);
    let lesson = null;
    let provider = "";
    let lastError = null;
    if (geminiKey) {
      const models = [process.env.GEMINI_MODEL || "gemini-2.5-flash", process.env.GEMINI_FALLBACK_MODEL || "gemini-2.0-flash"];
      for (const model of [...new Set(models)]) {
        try { lesson = await callGemini(geminiKey, model, prompt); provider = "Gemini"; break; }
        catch (error) { lastError = error; if (![429, 408, 500, 502, 503, 504].includes(error.status)) break; }
      }
    }
    if (!lesson && groqKey) {
      try { lesson = await callGroq(groqKey, process.env.GROQ_MODEL || "openai/gpt-oss-120b", prompt); provider = "Groq"; }
      catch (error) { lastError = error; }
    }
    if (!lesson) throw lastError || new Error("Add GEMINI_API_KEY or GROQ_API_KEY in Vercel Environment Variables.");
    const normalized = normalizeLesson(lesson, topic);
    return send(res, 200, { success: true, provider, language, ...normalized });
  } catch (error) {
    console.error("AI class generation error:", error);
    return send(res, error.status || 500, { success: false, error: error.message || "AI lesson generation failed." });
  }
}
