
import React, { useEffect, useRef, useState } from "react";

const DB_NAME = "PSMA_AI_CLASSES";
const STORE = "classes";

function openDB() {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, 1);

    request.onupgradeneeded = () => {
      const db = request.result;
      if (!db.objectStoreNames.contains(STORE)) {
        db.createObjectStore(STORE, { keyPath: "id" });
      }
    };

    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

async function saveClass(item) {
  const db = await openDB();

  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE, "readwrite");
    tx.objectStore(STORE).put(item);
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
}

async function getClasses() {
  const db = await openDB();

  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE, "readonly");
    const request = tx.objectStore(STORE).getAll();

    request.onsuccess = () => resolve(request.result || []);
    request.onerror = () => reject(request.error);
  });
}

const styles = `
.lc { color:#172554; }
.lc button,.lc input,.lc select,.lc textarea { font:inherit; }
.lc button { cursor:pointer; }
.lc .panel { background:white;border:1px solid #e7ebf2;border-radius:14px;padding:18px; }
.lc .field { display:flex;flex-direction:column;gap:7px;margin-bottom:13px; }
.lc label { font-size:12px;font-weight:750;color:#475569; }
.lc input,.lc select,.lc textarea { width:100%;border:1px solid #dce3ee;border-radius:9px;padding:11px;background:white;color:#172554;outline:none; }
.lc input:focus,.lc select:focus,.lc textarea:focus { border-color:#315ceb; }
.lc .primary { background:#315ceb;color:white;border:0;border-radius:9px;padding:11px 16px;font-weight:800; }
.lc .secondary { background:#edf3ff;color:#2455d6;border:0;border-radius:9px;padding:10px 14px;font-weight:750; }
.lc .muted { color:#8996aa;font-size:12px; }
.lc .tabs { display:flex;gap:8px;flex-wrap:wrap;margin:18px 0; }
.lc .tab { padding:10px 14px;border:1px solid #e3e8f1;background:white;border-radius:9px;color:#64748b;font-weight:750; }
.lc .tab.active { background:#172e63;color:white;border-color:#172e63; }
.lc .grid { display:grid;grid-template-columns:minmax(260px,.8fr) minmax(0,1.4fr);gap:16px; }
.lc .board { min-height:390px;background:#101c35;color:#fff;border-radius:15px;padding:28px;display:flex;flex-direction:column;justify-content:center; }
.lc .board h2 { color:#ffd76a;font-size:25px;margin:0 0 24px; }
.lc .boardline { font-size:22px;line-height:1.8;white-space:pre-wrap; }
.lc .scene { padding:12px;border:1px solid #e8edf5;border-radius:10px;margin:8px 0;cursor:pointer; }
.lc .scene.selected { border-color:#315ceb;background:#f3f6ff; }
.lc .scene strong { font-size:13px; }
.lc .scene small { display:block;color:#8996aa;margin-top:5px; }
.lc .video { width:100%;border-radius:12px;background:#0c1730; }
@media(max-width:850px) { .lc .grid { grid-template-columns:1fr; } }
`;

export default function LiveClasses() {
  const [tab, setTab] = useState("studio");
  const [chapter, setChapter] = useState("");
  const [topic, setTopic] = useState("");
  const [level, setLevel] = useState("JEE Main");
  const [language, setLanguage] = useState("English");
  const [voice, setVoice] = useState("Kore");
  const [teacherStyle, setTeacherStyle] = useState("Friendly Mathematics Professor");
  const [lesson, setLesson] = useState(null);
  const [selected, setSelected] = useState(0);
  const [loading, setLoading] = useState(false);
  const [voiceLoading, setVoiceLoading] = useState(false);
  const [videoLoading, setVideoLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [library, setLibrary] = useState([]);
  const [videoUrl, setVideoUrl] = useState("");
  const [videoTitle, setVideoTitle] = useState("");

  const audioRef = useRef(null);
  const canvasRef = useRef(null);

  const scene = lesson?.scenes?.[selected];

  useEffect(() => {
    loadLibrary();
  }, []);

  async function loadLibrary() {
    try {
      setLibrary(await getClasses());
    } catch (e) {
      console.error(e);
    }
  }

  async function generateLesson() {
    if (!chapter.trim() || !topic.trim()) {
      setMessage("Please enter Chapter and Topic.");
      return;
    }

    setLoading(true);
    setMessage("");
    setLesson(null);
    setVideoUrl("");

    try {
      const response = await fetch("/api/ai-class", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          chapter,
          topic,
          level,
          language,
          teacherStyle
        })
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.error || "Lesson generation failed.");
      }

      setLesson(data.lesson);
      setSelected(0);
      setMessage("AI lesson generated successfully.");
    } catch (e) {
      setMessage(e.message);
    } finally {
      setLoading(false);
    }
  }

  async function createVoice(text) {
    const response = await fetch("/api/ai-voice", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        text,
        voice,
        style: teacherStyle
      })
    });

    if (!response.ok) {
      let err = {};
      try { err = await response.json(); } catch {}
      throw new Error(err.error || "Voice generation failed.");
    }

    return await response.blob();
  }

  async function previewVoice() {
    if (!scene?.narration) return;

    setVoiceLoading(true);
    setMessage("");

    try {
      const blob = await createVoice(scene.narration);

      if (audioRef.current) {
        audioRef.current.pause();
      }

      const url = URL.createObjectURL(blob);
      const audio = new Audio(url);
      audioRef.current = audio;
      await audio.play();

      audio.onended = () => URL.revokeObjectURL(url);
      setMessage("AI voice preview is playing.");
    } catch (e) {
      setMessage(e.message);
    } finally {
      setVoiceLoading(false);
    }
  }

  function drawBoard(ctx, item, index, total) {
    const canvas = ctx.canvas;
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    const gradient = ctx.createLinearGradient(0, 0, canvas.width, canvas.height);
    gradient.addColorStop(0, "#101c35");
    gradient.addColorStop(1, "#172e63");

    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    ctx.fillStyle = "#ffd76a";
    ctx.font = "bold 28px Arial";
    ctx.fillText("PRAVEEN SIR MATHS ACADEMY", 65, 65);

    ctx.fillStyle = "#ffffff";
    ctx.font = "bold 36px Arial";
    ctx.fillText(item.heading || "Mathematics", 65, 145);

    ctx.strokeStyle = "#49628f";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(65, 175);
    ctx.lineTo(1215, 175);
    ctx.stroke();

    ctx.fillStyle = "#f1f5ff";
    ctx.font = "30px Arial";

    const lines = item.boardText || [];
    let y = 245;

    lines.forEach(line => {
      const words = String(line).split(" ");
      let current = "";

      words.forEach(word => {
        const test = current ? current + " " + word : word;

        if (ctx.measureText(test).width > 1080) {
          ctx.fillText(current, 75, y);
          current = word;
          y += 58;
        } else {
          current = test;
        }
      });

      if (current) {
        ctx.fillText(current, 75, y);
        y += 65;
      }
    });

    ctx.fillStyle = "#a9bddf";
    ctx.font = "18px Arial";
    ctx.fillText(`Lesson scene ${index + 1} / ${total}`, 65, 675);
  }

  async function exportVideo() {
    if (!lesson?.scenes?.length) return;

    if (!window.MediaRecorder || !window.AudioContext) {
      setMessage("Video export is not supported in this browser.");
      return;
    }

    setVideoLoading(true);
    setMessage("Generating AI voice for all scenes...");

    let audioContext;

    try {
      const audioBuffers = [];

      for (let i = 0; i < lesson.scenes.length; i++) {
        setMessage(`Generating AI voice: ${i + 1}/${lesson.scenes.length}`);

        const blob = await createVoice(lesson.scenes[i].narration);
        const arrayBuffer = await blob.arrayBuffer();

        if (!audioContext) {
          audioContext = new AudioContext();
        }

        const decoded = await audioContext.decodeAudioData(arrayBuffer);
        audioBuffers.push(decoded);
      }

      const canvas = canvasRef.current;
      const ctx = canvas.getContext("2d");

      const sampleRate = audioContext.sampleRate;
      const gap = 0.35;

      const totalDuration = audioBuffers.reduce(
        (sum, buffer) => sum + buffer.duration + gap, 0
      );

      const totalSamples = Math.ceil(totalDuration * sampleRate);
      const combined = audioContext.createBuffer(1, totalSamples, sampleRate);
      const output = combined.getChannelData(0);

      let offset = 0;

      audioBuffers.forEach(buffer => {
        const input = buffer.getChannelData(0);
        output.set(input, offset);
        offset += input.length + Math.floor(gap * sampleRate);
      });

      const canvasStream = canvas.captureStream(25);
      const destination = audioContext.createMediaStreamDestination();

      const source = audioContext.createBufferSource();
      source.buffer = combined;
      source.connect(destination);

      const stream = new MediaStream([
        ...canvasStream.getVideoTracks(),
        ...destination.stream.getAudioTracks()
      ]);

      const mime = MediaRecorder.isTypeSupported("video/webm;codecs=vp9,opus")
        ? "video/webm;codecs=vp9,opus"
        : "video/webm";

      const recorder = new MediaRecorder(stream, { mimeType: mime });
      const chunks = [];

      recorder.ondataavailable = e => {
        if (e.data.size > 0) chunks.push(e.data);
      };

      const finished = new Promise((resolve, reject) => {
        recorder.onstop = () => resolve(
          new Blob(chunks, { type: "video/webm" })
        );
        recorder.onerror = e => reject(e.error || new Error("Recording failed."));
      });

      let currentScene = 0;
      let elapsed = 0;
      let lastTime = null;

      function animate(timestamp) {
        if (lastTime !== null) {
          elapsed += (timestamp - lastTime) / 1000;
        }
        lastTime = timestamp;

        while (
          currentScene < audioBuffers.length - 1 &&
          elapsed >= audioBuffers
            .slice(0, currentScene + 1)
            .reduce((sum, b) => sum + b.duration + gap, 0)
        ) {
          currentScene++;
        }

        drawBoard(ctx, lesson.scenes[currentScene], currentScene, lesson.scenes.length);

        if (elapsed < totalDuration) {
          requestAnimationFrame(animate);
        }
      }

      drawBoard(ctx, lesson.scenes[0], 0, lesson.scenes.length);

      recorder.start(500);
      await audioContext.resume();

      requestAnimationFrame(animate);
      source.start();

      setMessage("Recording the AI video class...");

      await new Promise(resolve => setTimeout(resolve, totalDuration * 1000 + 700));
      recorder.stop();

      const blob = await finished;
      const url = URL.createObjectURL(blob);

      setVideoUrl(url);
      setVideoTitle(lesson.title || topic);
      setMessage("Video created. Preview it and publish when ready.");

      stream.getTracks().forEach(track => track.stop());
      source.disconnect();
      await audioContext.close();

    } catch (e) {
      console.error(e);
      setMessage(e.message || "Video export failed.");
      if (audioContext && audioContext.state !== "closed") {
        await audioContext.close();
      }
    } finally {
      setVideoLoading(false);
    }
  }

  async function publishClass() {
    if (!videoUrl || !lesson) return;

    try {
      const response = await fetch(videoUrl);
      const blob = await response.blob();

      const item = {
        id: crypto.randomUUID(),
        title: lesson.title || topic,
        description: lesson.description || "",
        chapter,
        topic,
        level,
        language,
        createdAt: new Date().toISOString(),
        video: blob
      };

      await saveClass(item);
      await loadLibrary();
      setMessage("Class published to this browser's Student Library.");
      setTab("students");
    } catch (e) {
      setMessage("Could not publish class: " + e.message);
    }
  }

  function playClass(item) {
    const url = URL.createObjectURL(item.video);
    setVideoUrl(url);
    setVideoTitle(item.title);
  }

  return (
    <div className="lc">
      <style>{styles}</style>

      <canvas
        ref={canvasRef}
        width="1280"
        height="720"
        style={{ display: "none" }}
      />

      <div style={{
        display: "flex",
        justifyContent: "space-between",
        gap: 12,
        flexWrap: "wrap",
        alignItems: "center"
      }}>
        <div>
          <h2 style={{ margin: 0, fontSize: 23 }}>AI Video Classroom</h2>
          <p className="muted">
            Create narrated Mathematics lessons with an animated digital board.
          </p>
        </div>
        <span style={{
          background: "#eaf8f0",
          color: "#16864f",
          padding: "7px 11px",
          borderRadius: 20,
          fontSize: 11,
          fontWeight: 800
        }}>
          GEMINI AI
        </span>
      </div>

      <div className="tabs">
        <button className={`tab ${tab === "studio" ? "active" : ""}`}
          onClick={() => setTab("studio")}>
          <span>✦</span> Teacher / Admin Studio
        </button>
        <button className={`tab ${tab === "students" ? "active" : ""}`}
          onClick={() => { setTab("students"); loadLibrary(); }}>
          <span>▶</span> Student Video Library
        </button>
      </div>

      {message && (
        <div style={{
          padding: 12,
          background: "#edf3ff",
          color: "#2455d6",
          borderRadius: 9,
          marginBottom: 15,
          fontSize: 12
        }}>
          {message}
        </div>
      )}

      {tab === "studio" && (
        <>
          <div className="grid">
            <section className="panel">
              <h3 style={{ marginTop: 0 }}>Create AI Video Class</h3>

              <div className="field">
                <label>Exam / Course</label>
                <select value={level} onChange={e => setLevel(e.target.value)}>
                  <option>JEE Main</option>
                  <option>JEE Advanced</option>
                  <option>AP EAPCET</option>
                  <option>TG EAPCET</option>
                  <option>AP Intermediate</option>
                  <option>TG Intermediate</option>
                  <option>Foundation Maths</option>
                </select>
              </div>

              <div className="field">
                <label>Chapter</label>
                <input value={chapter}
                  onChange={e => setChapter(e.target.value)}
                  placeholder="Example: Integration" />
              </div>

              <div className="field">
                <label>Topic</label>
                <input value={topic}
                  onChange={e => setTopic(e.target.value)}
                  placeholder="Example: Integration by Substitution" />
              </div>

              <div className="field">
                <label>Teaching Language</label>
                <select value={language} onChange={e => setLanguage(e.target.value)}>
                  <option>English</option>
                  <option>Telugu</option>
                  <option>Hindi</option>
                </select>
              </div>

              <div className="field">
                <label>AI Voice</label>
                <select value={voice} onChange={e => setVoice(e.target.value)}>
                  <option value="Kore">Kore</option>
                  <option value="Puck">Puck</option>
                  <option value="Charon">Charon</option>
                  <option value="Fenrir">Fenrir</option>
                  <option value="Aoede">Aoede</option>
                </select>
              </div>

              <div className="field">
                <label>Teaching Style</label>
                <select value={teacherStyle}
                  onChange={e => setTeacherStyle(e.target.value)}>
                  <option>Friendly Mathematics Professor</option>
                  <option>Energetic exam preparation teacher</option>
                  <option>Slow and detailed classroom explanation</option>
                  <option>Professional academic lecture</option>
                </select>
              </div>

              <button className="primary" style={{ width: "100%" }}
                disabled={loading}
                onClick={generateLesson}>
                {loading ? "Generating Lesson..." : "✦ Generate AI Lesson"}
              </button>

              <p className="muted">
                AI prepares a lesson script and scene-wise board content.
              </p>
            </section>

            <section className="panel">
              <div style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                gap: 10
              }}>
                <h3 style={{ margin: 0 }}>Digital Board Preview</h3>
                <span className="muted">
                  {lesson ? `Scene ${selected + 1} / ${lesson.scenes.length}` : "Preview"}
                </span>
              </div>

              <div className="board" style={{ marginTop: 15 }}>
                <h2>{scene?.heading || "Your Mathematics Classroom"}</h2>
                {scene?.boardText?.length ? scene.boardText.map((line, i) => (
                  <div className="boardline" key={i}>{line}</div>
                )) : (
                  <div className="boardline">
                    Generate a lesson to see the digital board here.
                  </div>
                )}
                <div style={{
                  marginTop: "auto",
                  paddingTop: 22,
                  color: "#a9bddf",
                  fontSize: 12
                }}>
                  PRAVEEN SIR MATHS ACADEMY
                </div>
              </div>

              {scene && (
                <>
                  <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginTop: 13 }}>
                    <button className="secondary"
                      onClick={() => setSelected(Math.max(0, selected - 1))}
                      disabled={selected === 0}>
                      Previous
                    </button>
                    <button className="secondary"
                      onClick={() => setSelected(Math.min(lesson.scenes.length - 1, selected + 1))}
                      disabled={selected === lesson.scenes.length - 1}>
                      Next Scene
                    </button>
                    <button className="primary"
                      onClick={previewVoice}
                      disabled={voiceLoading}>
                      {voiceLoading ? "Generating Voice..." : "▶ Preview AI Voice"}
                    </button>
                  </div>

                  <div style={{ marginTop: 16 }}>
                    <strong style={{ fontSize: 12 }}>Teacher Narration</strong>
                    <p style={{
                      fontSize: 13,
                      color: "#475569",
                      lineHeight: 1.8,
                      whiteSpace: "pre-wrap"
                    }}>
                      {scene.narration}
                    </p>
                  </div>
                </>
              )}
            </section>
          </div>

          {lesson && (
            <section className="panel" style={{ marginTop: 16 }}>
              <h3 style={{ marginTop: 0 }}>Lesson Scenes</h3>
              {lesson.scenes.map((item, i) => (
                <div key={i}
                  className={`scene ${selected === i ? "selected" : ""}`}
                  onClick={() => setSelected(i)}>
                  <strong>{i + 1}. {item.heading}</strong>
                  <small>{item.narration.slice(0, 150)}...</small>
                </div>
              ))}

              <div style={{
                display: "flex",
                gap: 10,
                flexWrap: "wrap",
                marginTop: 18
              }}>
                <button className="primary"
                  onClick={exportVideo}
                  disabled={videoLoading}>
                  {videoLoading ? "Creating Video..." : "Create Complete Video"}
                </button>

                {videoUrl && (
                  <>
                    <button className="secondary" onClick={publishClass}>
                      Publish to Students
                    </button>
                    <a className="secondary"
                      href={videoUrl}
                      download={`${videoTitle || "Maths-Class"}.webm`}
                      style={{ textDecoration: "none" }}>
                      Download Video
                    </a>
                  </>
                )}
              </div>
            </section>
          )}

          {videoUrl && (
            <section className="panel" style={{ marginTop: 16 }}>
              <h3>Video Preview: {videoTitle}</h3>
              <video className="video" src={videoUrl} controls />
              <p className="muted">
                Export format: WebM video with AI voice narration.
              </p>
            </section>
          )}
        </>
      )}

      {tab === "students" && (
        <section className="panel">
          <h3 style={{ marginTop: 0 }}>Student Video Library</h3>
          <p className="muted">
            Published Mathematics video classes.
          </p>

          {library.length === 0 ? (
            <div style={{
              padding: 35,
              textAlign: "center",
              background: "#f7f9fc",
              borderRadius: 12
            }}>
              <h3>No published classes yet</h3>
              <p className="muted">
                Teacher/Admin can publish AI video classes here.
              </p>
              <button className="primary" onClick={() => setTab("studio")}>
                Open Teacher Studio
              </button>
            </div>
          ) : (
            <div style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fill,minmax(250px,1fr))",
              gap: 14
            }}>
              {library.map(item => (
                <div className="panel" key={item.id}>
                  <div style={{
                    background: "#172e63",
                    borderRadius: 9,
                    padding: 25,
                    color: "white",
                    textAlign: "center"
                  }}>
                    <div style={{ fontSize: 32 }}>▶</div>
                    <strong>Mathematics Video Class</strong>
                  </div>
                  <h4>{item.title}</h4>
                  <p className="muted">
                    {item.level} · {item.chapter}
                  </p>
                  <p style={{ fontSize: 12, color: "#64748b" }}>
                    {item.description}
                  </p>
                  <button className="primary"
                    onClick={() => playClass(item)}>
                    Watch Class
                  </button>
                </div>
              ))}
            </div>
          )}

          {videoUrl && (
            <div style={{ marginTop: 20 }}>
              <h3>{videoTitle}</h3>
              <video className="video" src={videoUrl} controls />
            </div>
          )}
        </section>
      )}
    </div>
  );
}
