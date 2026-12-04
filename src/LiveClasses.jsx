
import React, { useEffect, useState } from "react";

const STORAGE_KEY = "psma_live_classes";

const styles = `
.live-wrap{color:#172554;font-family:inherit;width:100%}
.live-top{display:flex;justify-content:space-between;align-items:center;gap:14px;flex-wrap:wrap;margin-bottom:22px}
.live-heading h2{font-size:25px;margin:0 0 6px;font-weight:800}
.live-heading p{margin:0;color:#64748b;font-size:13px}
.live-tabs{display:flex;gap:8px;flex-wrap:wrap;margin-bottom:20px}
.live-tab{border:1px solid #dbeafe;background:white;color:#334155;padding:10px 16px;border-radius:10px;cursor:pointer;font-weight:700}
.live-tab.active{background:#1d4ed8;color:white;border-color:#1d4ed8}
.live-grid{display:grid;grid-template-columns:minmax(0,1.2fr) minmax(280px,.8fr);gap:18px}
.live-card{background:white;border:1px solid #e2e8f0;border-radius:16px;padding:20px;box-shadow:0 4px 15px #0f172a08;min-width:0}
.live-card h3{font-size:16px;margin:0 0 16px;color:#172554}
.live-field{margin-bottom:14px}
.live-field label{display:block;font-size:12px;font-weight:700;color:#475569;margin-bottom:7px}
.live-field input,.live-field select,.live-field textarea{width:100%;box-sizing:border-box;padding:11px 12px;border:1px solid #cbd5e1;border-radius:9px;background:#fff;color:#0f172a;font:inherit;font-size:14px;outline:none}
.live-field input:focus,.live-field select:focus,.live-field textarea:focus{border-color:#2563eb;box-shadow:0 0 0 3px #dbeafe}
.live-field textarea{min-height:90px;resize:vertical}
.live-row{display:grid;grid-template-columns:1fr 1fr;gap:12px}
.live-btn{border:0;border-radius:10px;padding:11px 16px;font-weight:700;cursor:pointer;font-size:13px;display:inline-flex;align-items:center;justify-content:center;gap:7px}
.live-primary{background:#1d4ed8;color:white}
.live-primary:hover{background:#1e40af}
.live-secondary{background:#eff6ff;color:#1d4ed8;border:1px solid #bfdbfe}
.live-dark{background:#172554;color:white}
.live-danger{background:#fee2e2;color:#b91c1c}
.live-btn:disabled{opacity:.55;cursor:not-allowed}
.live-actions{display:flex;gap:9px;flex-wrap:wrap;margin-top:14px}
.live-board{background:#101b35;color:white;border-radius:15px;padding:24px;min-height:280px;display:flex;flex-direction:column;justify-content:center;position:relative;overflow:hidden}
.live-board:before{content:"";position:absolute;inset:0;background-image:linear-gradient(#ffffff0b 1px,transparent 1px),linear-gradient(90deg,#ffffff0b 1px,transparent 1px);background-size:28px 28px}
.live-board-content{position:relative;z-index:1}
.live-board small{color:#93c5fd;font-weight:700;letter-spacing:1px}
.live-board h2{font-size:23px;color:#facc15;margin:14px 0}
.live-board-text{font-size:19px;line-height:1.8;white-space:pre-wrap;color:#fff}
.live-board-footer{margin-top:22px;color:#94a3b8;font-size:11px}
.live-scene{border:1px solid #e2e8f0;border-radius:11px;padding:13px;margin-bottom:10px;cursor:pointer;background:white}
.live-scene.selected{border:2px solid #2563eb;background:#eff6ff}
.live-scene strong{display:block;font-size:13px;margin-bottom:5px}
.live-scene p{font-size:12px;color:#64748b;margin:0;line-height:1.5}
.live-status{padding:10px 12px;border-radius:9px;font-size:12px;margin:12px 0;background:#eff6ff;color:#1d4ed8}
.live-status.error{background:#fef2f2;color:#b91c1c}
.live-status.success{background:#f0fdf4;color:#15803d}
.live-empty{text-align:center;padding:38px 15px;color:#64748b;border:1px dashed #cbd5e1;border-radius:13px}
.live-empty b{display:block;color:#334155;margin-bottom:7px}
.live-class-card{border:1px solid #e2e8f0;border-radius:13px;padding:16px;background:white;margin-bottom:12px}
.live-class-card h3{margin:0 0 7px;font-size:16px}
.live-meta{font-size:12px;color:#64748b;margin-bottom:12px}
.live-tag{display:inline-block;background:#eff6ff;color:#1d4ed8;padding:4px 8px;border-radius:20px;font-size:10px;font-weight:700;margin-right:5px}
.live-player{display:flex;gap:8px;align-items:center;margin-top:12px;flex-wrap:wrap}
.live-progress{height:5px;background:#dbeafe;border-radius:20px;overflow:hidden;margin:12px 0}
.live-progress span{height:100%;display:block;background:#2563eb}
@media(max-width:800px){.live-grid{grid-template-columns:1fr}.live-row{grid-template-columns:1fr}.live-card{padding:15px}}
`;

const defaultScenes = [
  {
    heading: "Introduction",
    narration: "Welcome to today's mathematics class.",
    boardText: "Welcome to Mathematics Class"
  }
];

function readClasses() {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");
  } catch {
    return [];
  }
}

export default function LiveClasses() {
  const [tab, setTab] = useState("teacher");
  const [title, setTitle] = useState("");
  const [subject, setSubject] = useState("Mathematics");
  const [className, setClassName] = useState("Intermediate 1st Year");
  const [topic, setTopic] = useState("");
  const [language, setLanguage] = useState("English");
  const [duration, setDuration] = useState("30");
  const [scenes, setScenes] = useState(defaultScenes);
  const [activeScene, setActiveScene] = useState(0);
  const [classes, setClasses] = useState([]);
  const [loading, setLoading] = useState(false);
  const [voiceLoading, setVoiceLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [messageType, setMessageType] = useState("");
  const [audioUrl, setAudioUrl] = useState("");
  const [playing, setPlaying] = useState(false);

  useEffect(() => {
    setClasses(readClasses());
  }, []);

  useEffect(() => {
    return () => {
      if (audioUrl) URL.revokeObjectURL(audioUrl);
    };
  }, [audioUrl]);

  const notify = (text, type = "success") => {
    setMessage(text);
    setMessageType(type);
  };

  const updateScene = (index, key, value) => {
    setScenes(old =>
      old.map((scene, i) =>
        i === index ? { ...scene, [key]: value } : scene
      )
    );
  };

  async function generateLesson() {
    if (!topic.trim()) {
      notify("Please enter a lesson topic.", "error");
      return;
    }

    setLoading(true);
    notify("AI is preparing your lesson...", "info");

    try {
      const response = await fetch("/api/ai-class", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          topic,
          subject,
          className,
          language,
          duration
        })
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || data.message || "Lesson generation failed.");
      }

      const generated = Array.isArray(data.scenes)
        ? data.scenes
        : Array.isArray(data.lesson?.scenes)
          ? data.lesson.scenes
          : [];

      if (!generated.length) {
        throw new Error("AI response lo scenes levu. API response check cheyyandi.");
      }

      const formatted = generated.map((scene, index) => ({
        heading: scene.heading || scene.title || `Scene ${index + 1}`,
        narration: scene.narration || scene.script || scene.content || "",
        boardText: scene.boardText || scene.board_text || scene.content || ""
      }));

      setScenes(formatted);
      setActiveScene(0);
      setTitle(title || `${topic} - ${className}`);
      notify("Lesson successfully generated!", "success");
    } catch (error) {
      notify(error.message || "Unable to generate lesson.", "error");
    } finally {
      setLoading(false);
    }
  }

  async function generateVoice() {
    const narration = scenes
      .map(scene => scene.narration)
      .filter(Boolean)
      .join("\n\n");

    if (!narration.trim()) {
      notify("First generate or enter lesson narration.", "error");
      return;
    }

    setVoiceLoading(true);
    notify("Generating AI voice...", "info");

    try {
      const response = await fetch("/api/ai-voice", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          text: narration,
          language
        })
      });

      if (!response.ok) {
        let errorMessage = "AI voice generation failed.";
        try {
          const errorData = await response.json();
          errorMessage = errorData.error || errorData.message || errorMessage;
        } catch {}
        throw new Error(errorMessage);
      }

      const contentType = response.headers.get("content-type") || "";
      if (contentType.includes("application/json")) {
        const data = await response.json();
        if (data.audioUrl) {
          setAudioUrl(data.audioUrl);
          notify("Voice generated successfully!", "success");
          return;
        }
        throw new Error(data.error || "Audio data not found in API response.");
      }

      const blob = await response.blob();
      if (!blob.size) throw new Error("Received empty audio file.");

      const url = URL.createObjectURL(blob);
      setAudioUrl(url);
      notify("AI voice generated successfully!", "success");
    } catch (error) {
      notify(error.message + " Browser voice option use cheyyandi.", "error");
    } finally {
      setVoiceLoading(false);
    }
  }

  function browserVoice() {
    const narration = scenes
      .map(scene => scene.narration)
      .filter(Boolean)
      .join(". ");

    if (!narration.trim()) {
      notify("Narration is empty.", "error");
      return;
    }

    if (!("speechSynthesis" in window)) {
      notify("Browser voice is not supported in this browser.", "error");
      return;
    }

    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(narration);
    utterance.lang = language === "Telugu" ? "te-IN" : "en-IN";
    utterance.rate = 0.9;
    utterance.onstart = () => setPlaying(true);
    utterance.onend = () => setPlaying(false);
    utterance.onerror = () => setPlaying(false);
    window.speechSynthesis.speak(utterance);
  }

  function stopVoice() {
    if ("speechSynthesis" in window) window.speechSynthesis.cancel();
    setPlaying(false);
  }

  function publishClass() {
    if (!topic.trim() || !scenes.length) {
      notify("Please generate a lesson before publishing.", "error");
      return;
    }

    const newClass = {
      id: Date.now(),
      title: title.trim() || `${topic} - ${className}`,
      topic,
      subject,
      className,
      language,
      duration,
      scenes,
      publishedAt: new Date().toISOString()
    };

    const updated = [newClass, ...readClasses()];
    localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
    setClasses(updated);
    notify("Class published to Student Library on this browser!", "success");
  }

  function deleteClass(id) {
    const updated = readClasses().filter(item => item.id !== id);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
    setClasses(updated);
    notify("Class deleted.", "success");
  }

  function addScene() {
    const next = [
      ...scenes,
      {
        heading: `Scene ${scenes.length + 1}`,
        narration: "",
        boardText: ""
      }
    ];
    setScenes(next);
    setActiveScene(next.length - 1);
  }

  function removeScene(index) {
    if (scenes.length <= 1) {
      notify("At least one scene is required.", "error");
      return;
    }
    const updated = scenes.filter((_, i) => i !== index);
    setScenes(updated);
    setActiveScene(Math.max(0, Math.min(index, updated.length - 1)));
  }

  const currentScene = scenes[activeScene] || scenes[0];

  return (
    <div className="live-wrap">
      <style>{styles}</style>

      <div className="live-top">
        <div className="live-heading">
          <h2>Live Classes</h2>
          <p>AI-powered Mathematics teaching studio</p>
        </div>
        <span className="live-tag">PRAVEEN SIR MATHS ACADEMY</span>
      </div>

      <div className="live-tabs">
        <button
          className={`live-tab ${tab === "teacher" ? "active" : ""}`}
          onClick={() => setTab("teacher")}
        >
          Teacher / Admin Studio
        </button>
        <button
          className={`live-tab ${tab === "students" ? "active" : ""}`}
          onClick={() => {
            setClasses(readClasses());
            setTab("students");
          }}
        >
          Student Library ({classes.length})
        </button>
      </div>

      {message && (
        <div className={`live-status ${messageType === "error" ? "error" : messageType === "success" ? "success" : ""}`}>
          {message}
        </div>
      )}

      {tab === "teacher" ? (
        <>
          <div className="live-grid">
            <div className="live-card">
              <h3>🎓 Create AI Live Class</h3>

              <div className="live-field">
                <label>Class Title</label>
                <input
                  value={title}
                  onChange={e => setTitle(e.target.value)}
                  placeholder="Example: Introduction to Sets"
                />
              </div>

              <div className="live-row">
                <div className="live-field">
                  <label>Subject</label>
                  <select value={subject} onChange={e => setSubject(e.target.value)}>
                    <option>Mathematics</option>
                    <option>Physics</option>
                    <option>Other</option>
                  </select>
                </div>
                <div className="live-field">
                  <label>Class / Batch</label>
                  <select value={className} onChange={e => setClassName(e.target.value)}>
                    <option>Intermediate 1st Year</option>
                    <option>Intermediate 2nd Year</option>
                    <option>JEE Main</option>
                    <option>JEE Advanced</option>
                    <option>AP EAPCET</option>
                    <option>TG EAPCET</option>
                    <option>Foundation</option>
                  </select>
                </div>
              </div>

              <div className="live-field">
                <label>Lesson Topic</label>
                <input
                  value={topic}
                  onChange={e => setTopic(e.target.value)}
                  placeholder="Enter topic, e.g. Sets and Subsets"
                />
              </div>

              <div className="live-row">
                <div className="live-field">
                  <label>Language</label>
                  <select value={language} onChange={e => setLanguage(e.target.value)}>
                    <option>English</option>
                    <option>Telugu</option>
                  </select>
                </div>
                <div className="live-field">
                  <label>Duration (minutes)</label>
                  <select value={duration} onChange={e => setDuration(e.target.value)}>
                    <option value="10">10 Minutes</option>
                    <option value="20">20 Minutes</option>
                    <option value="30">30 Minutes</option>
                    <option value="45">45 Minutes</option>
                    <option value="60">60 Minutes</option>
                  </select>
                </div>
              </div>

              <button
                className="live-btn live-primary"
                style={{ width: "100%" }}
                onClick={generateLesson}
                disabled={loading}
              >
                {loading ? "Generating Lesson..." : "✨ Generate Lesson with AI"}
              </button>

              <div style={{ marginTop: 22 }}>
                <h3>🎙️ AI Voice Studio</h3>
                <p style={{ fontSize: 12, color: "#64748b", lineHeight: 1.6 }}>
                  Generate narration audio using the AI voice API or use your browser's built-in voice.
                </p>
                <div className="live-actions">
                  <button
                    className="live-btn live-primary"
                    onClick={generateVoice}
                    disabled={voiceLoading}
                  >
                    {voiceLoading ? "Generating..." : "Generate AI Voice"}
                  </button>
                  <button className="live-btn live-secondary" onClick={browserVoice}>
                    Browser Voice Preview
                  </button>
                  <button className="live-btn live-danger" onClick={stopVoice}>
                    Stop Voice
                  </button>
                </div>

                {audioUrl && (
                  <div style={{ marginTop: 14 }}>
                    <audio controls src={audioUrl} style={{ width: "100%" }} />
                  </div>
                )}
              </div>

              <div className="live-actions">
                <button className="live-btn live-dark" onClick={publishClass}>
                  Publish to Student Library
                </button>
              </div>
            </div>

            <div className="live-card">
              <h3>🖥️ Digital Board Preview</h3>

              <div className="live-board">
                <div className="live-board-content">
                  <small>PRAVEEN SIR MATHS ACADEMY</small>
                  <h2>{currentScene?.heading || "Lesson Preview"}</h2>
                  <div className="live-board-text">
                    {currentScene?.boardText || "Your digital board content will appear here."}
                  </div>
                  <div className="live-board-footer">
                    MATHEMATICS • {className}
                  </div>
                </div>
              </div>

              <div className="live-player">
                <button
                  className="live-btn live-secondary"
                  onClick={() => setActiveScene(Math.max(0, activeScene - 1))}
                  disabled={activeScene === 0}
                >
                  ← Previous
                </button>
                <span style={{ fontSize: 12, color: "#64748b" }}>
                  Scene {activeScene + 1} / {scenes.length}
                </span>
                <button
                  className="live-btn live-primary"
                  onClick={() => setActiveScene(Math.min(scenes.length - 1, activeScene + 1))}
                  disabled={activeScene === scenes.length - 1}
                >
                  Next →
                </button>
              </div>

              <div className="live-progress">
                <span style={{ width: `${((activeScene + 1) / scenes.length) * 100}%` }} />
              </div>
            </div>
          </div>

          <div className="live-card" style={{ marginTop: 18 }}>
            <div className="live-top" style={{ marginBottom: 14 }}>
              <div>
                <h3 style={{ marginBottom: 5 }}>📚 Lesson Scenes & Board Editor</h3>
                <p style={{ fontSize: 12, color: "#64748b", margin: 0 }}>
                  Edit headings, narration and digital board content.
                </p>
              </div>
              <button className="live-btn live-secondary" onClick={addScene}>
                + Add Scene
              </button>
            </div>

            <div className="live-grid">
              <div>
                {scenes.map((scene, index) => (
                  <div
                    key={index}
                    className={`live-scene ${activeScene === index ? "selected" : ""}`}
                    onClick={() => setActiveScene(index)}
                  >
                    <strong>{index + 1}. {scene.heading || `Scene ${index + 1}`}</strong>
                    <p>{scene.narration?.slice(0, 110) || "No narration added yet."}</p>
                    <button
                      className="live-btn live-danger"
                      style={{ marginTop: 9, padding: "6px 10px" }}
                      onClick={e => {
                        e.stopPropagation();
                        removeScene(index);
                      }}
                    >
                      Delete Scene
                    </button>
                  </div>
                ))}
              </div>

              <div>
                <div className="live-field">
                  <label>Scene Heading</label>
                  <input
                    value={currentScene?.heading || ""}
                    onChange={e => updateScene(activeScene, "heading", e.target.value)}
                  />
                </div>
                <div className="live-field">
                  <label>Teacher Narration</label>
                  <textarea
                    value={currentScene?.narration || ""}
                    onChange={e => updateScene(activeScene, "narration", e.target.value)}
                    placeholder="Enter what the teacher should explain..."
                  />
                </div>
                <div className="live-field">
                  <label>Digital Board Content</label>
                  <textarea
                    value={currentScene?.boardText || ""}
                    onChange={e => updateScene(activeScene, "boardText", e.target.value)}
                    placeholder="Enter formulas, definitions and examples..."
                    style={{ minHeight: 130 }}
                  />
                </div>
              </div>
            </div>
          </div>
        </>
      ) : (
        <div className="live-card">
          <div className="live-top">
            <div>
              <h3 style={{ margin: 0 }}>🎓 Student Class Library</h3>
              <p style={{ color: "#64748b", fontSize: 12, margin: "6px 0 0" }}>
                Published lessons available in this browser.
              </p>
            </div>
            <button
              className="live-btn live-secondary"
              onClick={() => setClasses(readClasses())}
            >
              ↻ Refresh
            </button>
          </div>

          {classes.length === 0 ? (
            <div className="live-empty">
              <b>No classes published yet</b>
              Teacher/Admin publish chesina classes ikkada display avutayi.
            </div>
          ) : (
            classes.map(item => (
              <StudentClass
                key={item.id}
                item={item}
                onDelete={() => deleteClass(item.id)}
              />
            ))
          )}
        </div>
      )}
    </div>
  );
}

function StudentClass({ item, onDelete }) {
  const [sceneIndex, setSceneIndex] = useState(0);
  const scenes = item.scenes || [];
  const scene = scenes[sceneIndex];

  return (
    <div className="live-class-card">
      <h3>{item.title}</h3>
      <div className="live-meta">
        {item.subject} • {item.className} • {item.duration} minutes
      </div>
      <div>
        <span className="live-tag">{item.language}</span>
        <span className="live-tag">{scenes.length} Scenes</span>
      </div>

      {scene && (
        <>
          <div className="live-board" style={{ marginTop: 15, minHeight: 190 }}>
            <div className="live-board-content">
              <small>PRAVEEN SIR MATHS ACADEMY</small>
              <h2>{scene.heading}</h2>
              <div className="live-board-text">{scene.boardText}</div>
            </div>
          </div>

          <div className="live-field" style={{ marginTop: 14 }}>
            <label>Teacher Explanation</label>
            <div style={{ fontSize: 14, lineHeight: 1.8, color: "#334155", whiteSpace: "pre-wrap" }}>
              {scene.narration}
            </div>
          </div>

          <div className="live-player">
            <button
              className="live-btn live-secondary"
              disabled={sceneIndex === 0}
              onClick={() => setSceneIndex(v => v - 1)}
            >
              ← Previous
            </button>
            <span style={{ fontSize: 12, color: "#64748b" }}>
              {sceneIndex + 1} / {scenes.length}
            </span>
            <button
              className="live-btn live-primary"
              disabled={sceneIndex >= scenes.length - 1}
              onClick={() => setSceneIndex(v => v + 1)}
            >
              Next →
            </button>
            <button
              className="live-btn live-secondary"
              onClick={() => {
                if (!("speechSynthesis" in window)) return;
                window.speechSynthesis.cancel();
                const speech = new SpeechSynthesisUtterance(scene.narration || "");
                speech.lang = item.language === "Telugu" ? "te-IN" : "en-IN";
                speech.rate = 0.9;
                window.speechSynthesis.speak(speech);
              }}
            >
              🔊 Listen
            </button>
          </div>
        </>
      )}

      <div className="live-actions">
        <button className="live-btn live-danger" onClick={onDelete}>
          Delete Class
        </button>
      </div>
    </div>
  );
}

