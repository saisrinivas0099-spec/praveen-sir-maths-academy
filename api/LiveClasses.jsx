
import React, { useEffect, useRef, useState } from "react";
import { FFmpeg } from "@ffmpeg/ffmpeg";
import { toBlobURL } from "@ffmpeg/util";

const STORAGE_KEY = "psma_live_classes";

const css = `
.live-wrap{width:100%;color:#172554;font-family:inherit}
.live-header{display:flex;justify-content:space-between;align-items:center;gap:12px;flex-wrap:wrap;margin-bottom:22px}
.live-header h2{font-size:25px;margin:0 0 5px;font-weight:800}
.live-header p{font-size:13px;color:#64748b;margin:0}
.live-tabs{display:flex;gap:8px;flex-wrap:wrap;margin-bottom:20px}
.live-tab{padding:10px 16px;border:1px solid #dbeafe;background:white;color:#334155;border-radius:9px;font-weight:700;cursor:pointer}
.live-tab.active{background:#1d4ed8;color:white}
.live-grid{display:grid;grid-template-columns:1fr 1fr;gap:18px}
.live-card{background:white;border:1px solid #e2e8f0;border-radius:15px;padding:19px;min-width:0;box-shadow:0 4px 14px #0f172a08}
.live-card h3{font-size:16px;margin:0 0 15px}
.live-field{margin-bottom:13px}
.live-field label{display:block;font-size:12px;font-weight:700;color:#475569;margin-bottom:6px}
.live-field input,.live-field select,.live-field textarea{width:100%;box-sizing:border-box;padding:11px;border:1px solid #cbd5e1;border-radius:8px;background:white;color:#172554;font:inherit;font-size:13px;outline:none}
.live-field textarea{min-height:100px;resize:vertical;line-height:1.7}
.live-row{display:grid;grid-template-columns:1fr 1fr;gap:12px}
.live-btn{padding:11px 15px;border:0;border-radius:9px;font-size:12px;font-weight:750;cursor:pointer}
.live-btn:disabled{opacity:.5;cursor:not-allowed}
.live-primary{background:#1d4ed8;color:white}
.live-secondary{background:#eff6ff;color:#1d4ed8;border:1px solid #bfdbfe}
.live-dark{background:#172554;color:white}
.live-danger{background:#fee2e2;color:#b91c1c}
.live-actions{display:flex;gap:9px;flex-wrap:wrap;margin-top:13px}
.live-status{padding:11px 13px;border-radius:9px;font-size:12px;margin:12px 0;background:#eff6ff;color:#1d4ed8}
.live-status.error{background:#fef2f2;color:#b91c1c}
.live-status.success{background:#f0fdf4;color:#15803d}
.live-board{background:#101b35;color:white;border-radius:14px;padding:25px;min-height:300px;position:relative;overflow:hidden;background-image:linear-gradient(#ffffff0b 1px,transparent 1px),linear-gradient(90deg,#ffffff0b 1px,transparent 1px);background-size:30px 30px}
.live-board small{color:#93c5fd;font-weight:800;letter-spacing:1px}
.live-board h2{font-size:25px;color:#facc15;margin:18px 0}
.live-board-content{font-size:20px;line-height:1.8;white-space:pre-wrap;overflow-wrap:anywhere}
.live-board-footer{font-size:11px;color:#94a3b8;margin-top:25px}
.live-scene{padding:12px;border:1px solid #e2e8f0;border-radius:10px;margin-bottom:9px;cursor:pointer;background:white}
.live-scene.selected{border:2px solid #2563eb;background:#eff6ff}
.live-scene strong{font-size:13px;display:block;margin-bottom:5px}
.live-scene p{font-size:11px;color:#64748b;margin:0;line-height:1.5}
.live-tag{display:inline-block;background:#eff6ff;color:#1d4ed8;padding:5px 9px;border-radius:20px;font-size:10px;font-weight:800}
.live-progress{height:5px;background:#dbeafe;border-radius:20px;margin:14px 0;overflow:hidden}
.live-progress span{display:block;height:100%;background:#2563eb}
.live-empty{text-align:center;padding:35px;border:1px dashed #cbd5e1;border-radius:12px;color:#64748b}
.live-class{border:1px solid #e2e8f0;border-radius:12px;padding:16px;margin-bottom:12px}
.live-class h3{margin:0 0 7px}
.live-muted{font-size:12px;color:#64748b}
.live-download{background:#f8fbff;border:1px solid #bfdbfe;padding:17px;border-radius:12px;margin-top:16px}
.live-download h3{margin:0 0 8px}
@media(max-width:800px){.live-grid{grid-template-columns:1fr}.live-row{grid-template-columns:1fr}.live-card{padding:14px}}
`;

const initialScenes = [{
  heading: "Introduction",
  narration: "Welcome to today's mathematics class.",
  boardText: "Welcome to Mathematics Class"
}];

function readClasses() {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");
  } catch {
    return [];
  }
}

function safeFileName(value) {
  return (value || "maths-class")
    .replace(/[^a-z0-9-_]+/gi, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 70) || "maths-class";
}

function wrapCanvasText(ctx, text, maxWidth, maxLines = 12) {
  const paragraphs = String(text || "").split("\n");
  const lines = [];

  paragraphs.forEach(paragraph => {
    const words = paragraph.split(/\s+/);
    let line = "";

    words.forEach(word => {
      const test = line ? `${line} ${word}` : word;

      if (ctx.measureText(test).width > maxWidth && line) {
        lines.push(line);
        line = word;
      } else {
        line = test;
      }
    });

    if (line) lines.push(line);
  });

  return lines.slice(0, maxLines);
}

function drawBoard(ctx, scene, index, total, className) {
  const W = 1280;
  const H = 720;

  ctx.fillStyle = "#101b35";
  ctx.fillRect(0, 0, W, H);

  ctx.strokeStyle = "rgba(255,255,255,0.07)";
  ctx.lineWidth = 1;

  for (let x = 0; x < W; x += 40) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, H);
    ctx.stroke();
  }

  for (let y = 0; y < H; y += 40) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(W, y);
    ctx.stroke();
  }

  ctx.fillStyle = "#93c5fd";
  ctx.font = "bold 23px Arial";
  ctx.fillText("PRAVEEN SIR MATHS ACADEMY", 65, 65);

  ctx.fillStyle = "#facc15";
  ctx.font = "bold 42px Arial";
  ctx.fillText(String(scene.heading || "Mathematics").slice(0, 42), 65, 145);

  ctx.fillStyle = "#ffffff";
  ctx.font = "29px Arial";

  const lines = wrapCanvasText(
    ctx,
    scene.boardText || scene.narration || "",
    1130,
    12
  );

  let y = 220;

  lines.forEach(line => {
    ctx.fillText(line, 70, y);
    y += 43;
  });

  ctx.fillStyle = "#94a3b8";
  ctx.font = "18px Arial";
  ctx.fillText(className || "Mathematics", 65, 665);
  ctx.fillText(`Scene ${index + 1} / ${total}`, 1090, 665);
}

export default function LiveClasses() {
  const [tab, setTab] = useState("teacher");
  const [title, setTitle] = useState("");
  const [subject, setSubject] = useState("Mathematics");
  const [className, setClassName] = useState("Intermediate 1st Year");
  const [topic, setTopic] = useState("");
  const [language, setLanguage] = useState("English");
  const [duration, setDuration] = useState("30");

  const [scenes, setScenes] = useState(initialScenes);
  const [activeScene, setActiveScene] = useState(0);
  const [classes, setClasses] = useState([]);

  const [loading, setLoading] = useState(false);
  const [voiceLoading, setVoiceLoading] = useState(false);
  const [exporting, setExporting] = useState(false);

  const [message, setMessage] = useState("");
  const [messageType, setMessageType] = useState("");

  const [audioUrl, setAudioUrl] = useState("");
  const [videoPreviewUrl, setVideoPreviewUrl] = useState("");
  const [browserSpeaking, setBrowserSpeaking] = useState(false);

  const [exportStatus, setExportStatus] = useState("");
  const [exportProgress, setExportProgress] = useState(0);

  const ffmpegRef = useRef(null);

  useEffect(() => {
    setClasses(readClasses());
  }, []);

  useEffect(() => {
    return () => {
      if (audioUrl && audioUrl.startsWith("blob:")) {
        URL.revokeObjectURL(audioUrl);
      }
    };
  }, [audioUrl]);

  useEffect(() => {
    return () => {
      if (videoPreviewUrl && videoPreviewUrl.startsWith("blob:")) {
        URL.revokeObjectURL(videoPreviewUrl);
      }
    };
  }, [videoPreviewUrl]);

  function clearVideoPreview() {
    setVideoPreviewUrl(oldUrl => {
      if (oldUrl && oldUrl.startsWith("blob:")) {
        URL.revokeObjectURL(oldUrl);
      }
      return "";
    });

    setExportStatus("");
    setExportProgress(0);
  }

  function notify(text, type = "success") {
    setMessage(text);
    setMessageType(type);
  }

  function updateScene(index, key, value) {
    clearVideoPreview();

    setScenes(old => old.map((scene, i) =>
      i === index ? { ...scene, [key]: value } : scene
    ));
  }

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
        throw new Error("AI response lo lesson scenes levu.");
      }

      const formatted = generated.map((scene, index) => ({
        heading: scene.heading || scene.title || `Scene ${index + 1}`,
        narration: scene.narration || scene.script || scene.content || "",
        boardText: scene.boardText || scene.board_text || scene.content || ""
      }));

      clearVideoPreview();
      setScenes(formatted);
      setActiveScene(0);
      setTitle(title || `${topic} - ${className}`);
      setAudioUrl("");

      notify("AI lesson generated successfully!");
    } catch (error) {
      notify(error.message || "Lesson generation failed.", "error");
    } finally {
      setLoading(false);
    }
  }

  async function generateVoice() {
    const narration = scenes.map(s => s.narration).filter(Boolean).join("\n\n");

    if (!narration.trim()) {
      notify("First create lesson narration.", "error");
      return;
    }

    setVoiceLoading(true);
    notify("Generating AI voice...", "info");

    try {
      const response = await fetch("/api/ai-voice", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text: narration, language })
      });

      if (!response.ok) {
        let error = "AI voice generation failed.";

        try {
          const data = await response.json();
          error = data.error || data.message || error;
        } catch {}

        throw new Error(error);
      }

      const type = response.headers.get("content-type") || "";

      if (type.includes("application/json")) {
        const data = await response.json();

        if (!data.audioUrl) {
          throw new Error(data.error || "Audio URL not found.");
        }

        clearVideoPreview();
        setAudioUrl(data.audioUrl);
      } else {
        const blob = await response.blob();

        if (!blob.size) throw new Error("Empty audio response.");

        clearVideoPreview();
        setAudioUrl(URL.createObjectURL(blob));
      }

      notify("AI voice generated successfully!");
    } catch (error) {
      notify(error.message, "error");
    } finally {
      setVoiceLoading(false);
    }
  }

  function browserVoice() {
    const narration = scenes.map(s => s.narration).filter(Boolean).join(". ");

    if (!narration.trim()) {
      notify("Narration is empty.", "error");
      return;
    }

    if (!("speechSynthesis" in window)) {
      notify("Browser voice not supported.", "error");
      return;
    }

    window.speechSynthesis.cancel();

    const utterance = new SpeechSynthesisUtterance(narration);
    utterance.lang = language === "Telugu" ? "te-IN" : "en-IN";
    utterance.rate = 0.9;

    utterance.onstart = () => setBrowserSpeaking(true);
    utterance.onend = () => setBrowserSpeaking(false);
    utterance.onerror = () => setBrowserSpeaking(false);

    window.speechSynthesis.speak(utterance);
  }

  function stopVoice() {
    if ("speechSynthesis" in window) {
      window.speechSynthesis.cancel();
    }

    setBrowserSpeaking(false);
  }

  function publishClass() {
    if (!topic.trim() || !scenes.length) {
      notify("Please create a lesson first.", "error");
      return;
    }

    const item = {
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

    const updated = [item, ...readClasses()];

    localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
    setClasses(updated);

    notify("Class saved in this browser's Student Library.");
  }

  function deleteClass(id) {
    const updated = readClasses().filter(item => item.id !== id);

    localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
    setClasses(updated);

    notify("Class deleted.");
  }

  function addScene() {
    clearVideoPreview();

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

    clearVideoPreview();

    const next = scenes.filter((_, i) => i !== index);

    setScenes(next);
    setActiveScene(Math.min(index, next.length - 1));
  }

  async function loadFFmpeg() {
    if (ffmpegRef.current) return ffmpegRef.current;

    setExportStatus("Loading MP4 converter for the first time...");

    const ffmpeg = new FFmpeg();

    ffmpeg.on("progress", ({ progress }) => {
      setExportProgress(
        Math.max(0, Math.min(100, Math.round(progress * 100)))
      );
    });

    const baseURL =
      "https://cdn.jsdelivr.net/npm/@ffmpeg/core@0.12.10/dist/esm";

    await ffmpeg.load({
      coreURL: await toBlobURL(
        `${baseURL}/ffmpeg-core.js`,
        "text/javascript"
      ),
      wasmURL: await toBlobURL(
        `${baseURL}/ffmpeg-core.wasm`,
        "application/wasm"
      )
    });

    ffmpegRef.current = ffmpeg;

    return ffmpeg;
  }

  async function createVideoPreview() {
    if (!scenes.length) {
      notify("Create a lesson before downloading.", "error");
      return;
    }

    if (
      !window.MediaRecorder ||
      !HTMLCanvasElement.prototype.captureStream
    ) {
      notify("Please use the latest desktop Chrome browser.", "error");
      return;
    }

    setExporting(true);
    setExportProgress(0);
    setExportStatus("Preparing your video...");

    let recorder = null;
    let stream = null;
    let audioElement = null;
    let audioStream = null;
    let recordingPromise = null;

    try {
      const canvas = document.createElement("canvas");

      canvas.width = 1280;
      canvas.height = 720;

      const ctx = canvas.getContext("2d");

      if (!ctx) {
        throw new Error("Canvas is not available.");
      }

      const sceneWeights = scenes.map(scene => {
        const words = (scene.narration || "")
          .trim()
          .split(/\s+/)
          .filter(Boolean).length;

        return Math.max(4, words / 2.4);
      });

      const totalWeight = sceneWeights.reduce((a, b) => a + b, 0);

      let totalDuration = totalWeight;

      if (audioUrl) {
        audioElement = new Audio(audioUrl);
        audioElement.preload = "auto";

        await new Promise((resolve, reject) => {
          audioElement.onloadedmetadata = resolve;

          audioElement.onerror = () => {
            reject(new Error("Could not load generated audio."));
          };

          audioElement.load();
        });

        if (
          Number.isFinite(audioElement.duration) &&
          audioElement.duration > 0
        ) {
          totalDuration = audioElement.duration;
        }
      }

      const sceneDurations = sceneWeights.map(
        weight => totalDuration * weight / totalWeight
      );

      stream = canvas.captureStream(30);

      if (
        audioElement &&
        typeof audioElement.captureStream === "function"
      ) {
        audioStream = audioElement.captureStream();

        audioStream.getAudioTracks().forEach(track => {
          stream.addTrack(track);
        });
      }

      const mimeType = MediaRecorder.isTypeSupported(
        "video/webm;codecs=vp9"
      )
        ? "video/webm;codecs=vp9"
        : "video/webm";

      const chunks = [];

      recorder = new MediaRecorder(stream, {
        mimeType,
        videoBitsPerSecond: 4500000
      });

      recordingPromise = new Promise((resolve, reject) => {
        recorder.ondataavailable = event => {
          if (event.data && event.data.size) {
            chunks.push(event.data);
          }
        };

        recorder.onerror = () => {
          reject(new Error("Browser video recording failed."));
        };

        recorder.onstop = () => {
          resolve(
            new Blob(chunks, { type: "video/webm" })
          );
        };
      });

      recorder.start(1000);

      if (audioElement) {
        await audioElement.play();
      }

      const startedAt = performance.now();

      let sceneIndex = 0;
      let sceneStartedAt = 0;

      await new Promise(resolve => {
        function render(now) {
          const elapsed = (now - startedAt) / 1000;

          while (
            sceneIndex < sceneDurations.length - 1 &&
            elapsed >=
              sceneStartedAt + sceneDurations[sceneIndex]
          ) {
            sceneStartedAt += sceneDurations[sceneIndex];
            sceneIndex += 1;
          }

          drawBoard(
            ctx,
            scenes[sceneIndex],
            sceneIndex,
            scenes.length,
            className
          );

          setExportStatus(
            `Creating video: Scene ${sceneIndex + 1} of ${scenes.length}`
          );

          if (elapsed < totalDuration) {
            requestAnimationFrame(render);
          } else {
            resolve();
          }
        }

        requestAnimationFrame(render);
      });

      if (audioElement) {
        audioElement.pause();
      }

      recorder.stop();

      const webmBlob = await recordingPromise;

      if (!webmBlob.size) {
        throw new Error("Video recording produced an empty file.");
      }

      setExportStatus("Converting WebM to MP4...");

      const ffmpeg = await loadFFmpeg();

      await ffmpeg.writeFile(
        "input.webm",
        new Uint8Array(await webmBlob.arrayBuffer())
      );

      const hasAudio = stream.getAudioTracks().length > 0;

      const args = [
        "-i", "input.webm",
        "-c:v", "libx264",
        "-preset", "ultrafast",
        "-crf", "25",
        "-pix_fmt", "yuv420p"
      ];

      if (hasAudio) {
        args.push(
          "-c:a", "aac",
          "-b:a", "128k",
          "-shortest"
        );
      } else {
        args.push("-an");
      }

      args.push(
        "-movflags",
        "+faststart",
        "output.mp4"
      );

      await ffmpeg.exec(args);

      const output = await ffmpeg.readFile("output.mp4");

      const mp4Blob = new Blob(
        [output],
        { type: "video/mp4" }
      );

      if (!mp4Blob.size) {
        throw new Error("MP4 conversion returned an empty file.");
      }

      const url = URL.createObjectURL(mp4Blob);

      setVideoPreviewUrl(oldUrl => {
        if (oldUrl && oldUrl.startsWith("blob:")) {
          URL.revokeObjectURL(oldUrl);
        }

        return url;
      });

      setExportStatus(
        "Video preview is ready. Play it before downloading."
      );

      setExportProgress(100);

      try {
        await ffmpeg.deleteFile("input.webm");
        await ffmpeg.deleteFile("output.mp4");
      } catch {}
    } catch (error) {
      console.error("MP4 export error:", error);

      setExportStatus(
        error.message || "MP4 export failed."
      );
    } finally {
      if (recorder && recorder.state !== "inactive") {
        try {
          recorder.stop();
        } catch {}
      }

      if (audioElement) {
        audioElement.pause();
        audioElement.src = "";
      }

      if (stream) {
        stream.getTracks().forEach(track => track.stop());
      }

      if (audioStream) {
        audioStream.getTracks().forEach(track => track.stop());
      }

      setExporting(false);
    }
  }

  function downloadPreviewMP4() {
    if (!videoPreviewUrl) {
      notify("First create the video preview.", "error");
      return;
    }

    const anchor = document.createElement("a");

    anchor.href = videoPreviewUrl;
    anchor.download = `${safeFileName(title || topic)}.mp4`;

    document.body.appendChild(anchor);
    anchor.click();
    anchor.remove();

    setExportStatus("MP4 download started.");
  }

  const currentScene = scenes[activeScene] || scenes[0];

  return (
    <div className="live-wrap">
      <style>{css}</style>

      <div className="live-header">
        <div>
          <h2>Live Classes</h2>
          <p>AI-powered Mathematics Video Class Creator</p>
        </div>

        <span className="live-tag">
          PRAVEEN SIR MATHS ACADEMY
        </span>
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
        <div
          className={`live-status ${
            messageType === "error"
              ? "error"
              : messageType === "success"
                ? "success"
                : ""
          }`}
        >
          {message}
        </div>
      )}

      {tab === "teacher" ? (
        <>
          <div className="live-grid">
            <section className="live-card">
              <h3>🎓 Create Mathematics Video Class</h3>

              <div className="live-field">
                <label>Video Class Title</label>
                <input
                  value={title}
                  onChange={e => setTitle(e.target.value)}
                  placeholder="Example: Introduction to Sets"
                />
              </div>

              <div className="live-row">
                <div className="live-field">
                  <label>Subject</label>
                  <select
                    value={subject}
                    onChange={e => setSubject(e.target.value)}
                  >
                    <option>Mathematics</option>
                    <option>Physics</option>
                    <option>Other</option>
                  </select>
                </div>

                <div className="live-field">
                  <label>Class / Batch</label>
                  <select
                    value={className}
                    onChange={e => setClassName(e.target.value)}
                  >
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
                  placeholder="Example: Sets and Subsets"
                />
              </div>

              <div className="live-row">
                <div className="live-field">
                  <label>Language</label>
                  <select
                    value={language}
                    onChange={e => setLanguage(e.target.value)}
                  >
                    <option>English</option>
                    <option>Telugu</option>
                  </select>
                </div>

                <div className="live-field">
                  <label>Duration</label>
                  <select
                    value={duration}
                    onChange={e => setDuration(e.target.value)}
                  >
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
                {loading
                  ? "Generating..."
                  : "✨ Generate Lesson with AI"}
              </button>

              <div style={{ marginTop: 22 }}>
                <h3>🎙️ AI Voice Studio</h3>

                <div className="live-actions">
                  <button
                    className="live-btn live-primary"
                    onClick={generateVoice}
                    disabled={voiceLoading}
                  >
                    {voiceLoading
                      ? "Generating Voice..."
                      : "Generate AI Voice"}
                  </button>

                  <button
                    className="live-btn live-secondary"
                    onClick={browserVoice}
                  >
                    {browserSpeaking
                      ? "Playing..."
                      : "Browser Voice Preview"}
                  </button>

                  <button
                    className="live-btn live-danger"
                    onClick={stopVoice}
                  >
                    Stop
                  </button>
                </div>

                {audioUrl && (
                  <audio
                    controls
                    src={audioUrl}
                    style={{ width: "100%", marginTop: 12 }}
                  />
                )}
              </div>

              <div className="live-actions">
                <button
                  className="live-btn live-dark"
                  onClick={publishClass}
                >
                  Publish to Student Library
                </button>
              </div>

              {/* VIDEO PREVIEW AND DOWNLOAD */}

              <div className="live-download">
                <h3>🎬 Video Preview & MP4 Download</h3>

                <p className="live-muted">
                  Create the final video, watch the preview and download
                  the same MP4 file.
                </p>

                <button
                  className="live-btn live-primary"
                  style={{ width: "100%", marginTop: 8 }}
                  onClick={createVideoPreview}
                  disabled={exporting || !scenes.length}
                >
                  {exporting
                    ? "Creating Video Preview..."
                    : "▶ Create Video Preview"}
                </button>

                {exportStatus && (
                  <div
                    className="live-status"
                    style={{ marginBottom: 0 }}
                  >
                    {exportStatus}

                    {exporting && (
                      <div className="live-progress">
                        <span
                          style={{
                            width: `${exportProgress}%`
                          }}
                        />
                      </div>
                    )}
                  </div>
                )}

                {videoPreviewUrl && (
                  <div style={{ marginTop: 18 }}>
                    <h3>Your Final Video Preview</h3>

                    <video
                      key={videoPreviewUrl}
                      controls
                      playsInline
                      preload="metadata"
                      src={videoPreviewUrl}
                      style={{
                        width: "100%",
                        maxHeight: 460,
                        display: "block",
                        background: "#000",
                        borderRadius: 12
                      }}
                    />

                    <div className="live-actions">
                      <button
                        className="live-btn live-primary"
                        onClick={downloadPreviewMP4}
                      >
                        ⬇ Download This MP4
                      </button>

                      <button
                        className="live-btn live-secondary"
                        onClick={() => {
                          const player = document.querySelector(
                            ".live-download video"
                          );

                          if (player) {
                            player.currentTime = 0;
                            player.play();
                          }
                        }}
                      >
                        ↻ Replay
                      </button>

                      <button
                        className="live-btn live-danger"
                        onClick={clearVideoPreview}
                      >
                        Clear Preview
                      </button>
                    </div>
                  </div>
                )}

                <p
                  className="live-muted"
                  style={{
                    marginBottom: 0,
                    marginTop: 10
                  }}
                >
                  Previewలో చూసిన అదే MP4 ఫైల్ డౌన్‌లోడ్ అవుతుంది.
                  First conversion may take time and memory.
                </p>
              </div>
            </section>

            <section className="live-card">
              <h3>🖥️ Digital Board Preview</h3>

              <div className="live-board">
                <small>PRAVEEN SIR MATHS ACADEMY</small>

                <h2>
                  {currentScene?.heading || "Lesson Preview"}
                </h2>

                <div className="live-board-content">
                  {currentScene?.boardText ||
                    "Your digital board content will appear here."}
                </div>

                <div className="live-board-footer">
                  {subject} • {className}
                </div>
              </div>

              <div
                className="live-actions"
                style={{ alignItems: "center" }}
              >
                <button
                  className="live-btn live-secondary"
                  disabled={activeScene === 0}
                  onClick={() =>
                    setActiveScene(v => Math.max(0, v - 1))
                  }
                >
                  ← Previous
                </button>

                <span className="live-muted">
                  Scene {activeScene + 1} / {scenes.length}
                </span>

                <button
                  className="live-btn live-primary"
                  disabled={activeScene >= scenes.length - 1}
                  onClick={() =>
                    setActiveScene(v =>
                      Math.min(scenes.length - 1, v + 1)
                    )
                  }
                >
                  Next →
                </button>
              </div>

              <div className="live-progress">
                <span
                  style={{
                    width: `${
                      ((activeScene + 1) / scenes.length) * 100
                    }%`
                  }}
                />
              </div>
            </section>
          </div>

          <section
            className="live-card"
            style={{ marginTop: 18 }}
          >
            <div className="live-header">
              <div>
                <h3 style={{ marginBottom: 5 }}>
                  📚 Lesson Scene Editor
                </h3>
                <p>Edit board content and teacher narration.</p>
              </div>

              <button
                className="live-btn live-secondary"
                onClick={addScene}
              >
                + Add Scene
              </button>
            </div>

            <div className="live-grid">
              <div>
                {scenes.map((scene, index) => (
                  <div
                    key={index}
                    className={`live-scene ${
                      activeScene === index ? "selected" : ""
                    }`}
                    onClick={() => setActiveScene(index)}
                  >
                    <strong>
                      {index + 1}. {scene.heading}
                    </strong>

                    <p>
                      {scene.narration?.slice(0, 120) ||
                        "No narration"}
                    </p>

                    <button
                      className="live-btn live-danger"
                      style={{
                        marginTop: 9,
                        padding: "6px 10px"
                      }}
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
                    onChange={e =>
                      updateScene(
                        activeScene,
                        "heading",
                        e.target.value
                      )
                    }
                  />
                </div>

                <div className="live-field">
                  <label>Teacher Narration</label>

                  <textarea
                    value={currentScene?.narration || ""}
                    onChange={e =>
                      updateScene(
                        activeScene,
                        "narration",
                        e.target.value
                      )
                    }
                    placeholder="Teacher explanation..."
                  />
                </div>

                <div className="live-field">
                  <label>Digital Board Content</label>

                  <textarea
                    value={currentScene?.boardText || ""}
                    onChange={e =>
                      updateScene(
                        activeScene,
                        "boardText",
                        e.target.value
                      )
                    }
                    placeholder="Enter definitions, examples and formulas..."
                    style={{ minHeight: 140 }}
                  />
                </div>
              </div>
            </div>
          </section>
        </>
      ) : (
        <section className="live-card">
          <div className="live-header">
            <div>
              <h3>🎓 Student Library</h3>
              <p>Classes published in this browser.</p>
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
              <strong>No published classes yet</strong>
              <p>
                Teacher/Admin publish chesina classes ikkada
                display avutayi.
              </p>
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
        </section>
      )}
    </div>
  );
}

function StudentClass({ item, onDelete }) {
  const [index, setIndex] = useState(0);

  const scenes = item.scenes || [];
  const scene = scenes[index];

  return (
    <div className="live-class">
      <h3>{item.title}</h3>

      <p className="live-muted">
        {item.subject} • {item.className} • {item.duration} minutes
      </p>

      <span className="live-tag">{item.language}</span>
      <span className="live-tag">{scenes.length} Scenes</span>

      {scene && (
        <>
          <div
            className="live-board"
            style={{ marginTop: 14 }}
          >
            <small>PRAVEEN SIR MATHS ACADEMY</small>

            <h2>{scene.heading}</h2>

            <div className="live-board-content">
              {scene.boardText}
            </div>
          </div>

          <div style={{ marginTop: 14 }}>
            <strong style={{ fontSize: 12 }}>
              Teacher Explanation
            </strong>

            <p
              style={{
                fontSize: 14,
                lineHeight: 1.8,
                whiteSpace: "pre-wrap"
              }}
            >
              {scene.narration}
            </p>
          </div>

          <div className="live-actions">
            <button
              className="live-btn live-secondary"
              disabled={index === 0}
              onClick={() => setIndex(v => v - 1)}
            >
              ← Previous
            </button>

            <span className="live-muted">
              {index + 1} / {scenes.length}
            </span>

            <button
              className="live-btn live-primary"
              disabled={index >= scenes.length - 1}
              onClick={() => setIndex(v => v + 1)}
            >
              Next →
            </button>

            <button
              className="live-btn live-secondary"
              onClick={() => {
                if (!("speechSynthesis" in window)) return;

                window.speechSynthesis.cancel();

                const speech = new SpeechSynthesisUtterance(
                  scene.narration || ""
                );

                speech.lang =
                  item.language === "Telugu"
                    ? "te-IN"
                    : "en-IN";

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
        <button
          className="live-btn live-danger"
          onClick={onDelete}
        >
          Delete Class
        </button>
      </div>
    </div>
  );
}
