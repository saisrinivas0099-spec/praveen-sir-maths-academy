
export default async function handler(req, res) {
  // Only POST requests are allowed
  if (req.method !== "POST") {
    return res.status(405).json({
      success: false,
      error: "Method not allowed"
    });
  }

  try {
    const apiKey = process.env.GEMINI_API_KEY;
    const model = process.env.GEMINI_MODEL || "gemini-3.8-flash";

    if (!apiKey) {
      return res.status(500).json({
        success: false,
        error: "Gemini API key is not configured in Vercel."
      });
    }

    const {
      mode = "DPP",
      exam,
      year,
      subject = "Mathematics",
      chapter,
      topic,
      subtopic,
      count = 10,
      difficulty = "Mixed",
      questionType = "MCQ",
      marks = 1,
      title = "",
      sourceStyle = "Original Questions",
      includeSolutions = true
    } = req.body || {};

    if (!exam || !chapter || !topic) {
      return res.status(400).json({
        success: false,
        error: "Please select Exam, Chapter and Topic."
      });
    }

    const questionCount = Math.min(
      Math.max(Number(count) || 10, 1),
      50
    );

    const questionMarks = Math.min(
      Math.max(Number(marks) || 1, 1),
      20
    );

    const prompt = `
You are an expert Mathematics question paper setter
for Indian Intermediate and competitive examinations.

Create a high-quality Mathematics question set.

CONFIGURATION:
Mode: ${mode}
Exam: ${exam}
Year: ${year || "Not specified"}
Subject: ${subject}
Chapter: ${chapter}
Topic: ${topic}
Subtopic: ${subtopic || "All relevant subtopics"}
Number of Questions: ${questionCount}
Difficulty: ${difficulty}
Question Type: ${questionType}
Marks per Question: ${questionMarks}
Title: ${title || mode + " Mathematics Practice Set"}
Source Style: ${sourceStyle}
Include Detailed Solutions: ${includeSolutions}

IMPORTANT RULES:
1. Questions must be mathematically correct.
2. Use correct mathematical notation and LaTeX.
3. Do not repeat questions.
4. Give clear step-by-step solutions.
5. MCQ questions must have exactly four options.
6. Give the correct answer.
7. Do not invent previous-year question references.
8. Never label generated questions as verified PYQs.
9. For PYQ-style requests, use the tag:
   "AI-generated PYQ-style practice (not verified PYQ)".
10. Return only valid JSON. No Markdown fences.

Return this exact JSON structure:

{
  "paperTitle": "Title",
  "exam": "Exam",
  "chapter": "Chapter",
  "topic": "Topic",
  "questions": [
    {
      "questionNumber": 1,
      "question": "Question text with LaTeX where needed",
      "questionType": "MCQ",
      "options": [
        "Option A",
        "Option B",
        "Option C",
        "Option D"
      ],
      "correctAnswer": "Correct answer",
      "solution": "Detailed step-by-step solution",
      "difficulty": "Easy",
      "sourceTag": "AI-generated practice",
      "marks": ${questionMarks}
    }
  ]
}

Generate exactly ${questionCount} questions.
`;

    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${apiKey}`,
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
            responseMimeType: "application/json"
          }
        })
      }
    );

    const data = await response.json();

    if (!response.ok) {
      return res.status(response.status).json({
        success: false,
        error:
          data?.error?.message ||
          "Gemini API request failed."
      });
    }

    const generatedText =
      data?.candidates?.[0]?.content?.parts
        ?.map(part => part.text || "")
        .join("");

    if (!generatedText) {
      return res.status(502).json({
        success: false,
        error: "Gemini returned an empty response."
      });
    }

    let result;

    try {
      result = JSON.parse(
        generatedText
          .replace(/^```json\s*/i, "")
          .replace(/^```\s*/i, "")
          .replace(/\s*```$/, "")
          .trim()
      );
    } catch {
      return res.status(502).json({
        success: false,
        error: "Could not read Gemini's JSON response. Please try again."
      });
    }

    if (!Array.isArray(result.questions)) {
      return res.status(502).json({
        success: false,
        error: "Gemini response does not contain a valid question list."
      });
    }

    return res.status(200).json({
      success: true,
      ...result
    });

  } catch (error) {
    console.error("Generation error:", error);

    return res.status(500).json({
      success: false,
      error: "Something went wrong while generating questions."
    });
  }
}
