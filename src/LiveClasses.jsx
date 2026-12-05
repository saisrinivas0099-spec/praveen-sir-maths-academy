
import React, { useEffect, useRef, useState } from "react";
import { FFmpeg } from "@ffmpeg/ffmpeg";
import { toBlobURL } from "@ffmpeg/util";

const STORAGE_KEY = "psma_live_classes";

const css = `
* { box-sizing: border-box; }

.live-wrap {
  width: 100%;
  max-width: 1600px;
  margin: auto;
  padding: 10px;
  color: #374151;
  background: #f3f4f6;
  font-family: Inter, Arial, sans-serif;
}

.live-layout {
  display: grid;
  grid-template-columns: 225px minmax(0, 1fr);
  gap: 20px;
  align-items: start;
}

.live-sidebar {
  background: #2563eb;
  color: white;
  border-radius: 16px;
  padding: 20px 12px;
  position: sticky;
  top: 15px;
  min-height: calc(100vh - 40px);
}

.live-brand {
  padding: 5px 12px 22px;
  border-bottom: 1px solid #ffffff40;
  margin-bottom: 15px;
}

.live-brand strong {
  font-size: 17px;
  display: block;
}

.live-brand span {
  font-size: 9px;
  color: #dbeafe;
  letter-spacing: 2px;
}

.live-nav-label {
  font-size: 9px;
  color: #dbeafe;
  font-weight: 800;
  letter-spacing: 1.5px;
  padding: 12px;
}

.live-tab {
  display: flex;
  align-items: center;
  gap: 10px;
  width: 100%;
  text-align: left;
  padding: 12px;
  border: 0;
  background: transparent;
  color: white;
  border-radius: 9px;
  font-size: 12px;
  font-weight: 700;
  cursor: pointer;
  margin: 3px 0;
}

.live-tab:hover {
  background: #4682b4;
}

.live-tab.active {
  background: white;
  color: #2563eb;
}

.live-main { min-width: 0; }

.live-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 12px;
  flex-wrap: wrap;
  background: white;
  border: 1px solid #e5e7eb;
  border-radius: 14px;
  padding: 19px 22px;
  margin-bottom: 18px;
}

.live-header h2 {
  font-size: 23px;
  margin: 0 0 5px;
  color: #2563eb;
}

.live-header p {
  font-size: 12px;
  color: #6b7280;
  margin: 0;
}

.live-tag {
  display: inline-block;
  background: #eff6ff;
  color: #4682b4;
  padding: 6px 10px;
  border-radius: 20px;
  font-size: 10px;
  font-weight: 800;
  border: 1px solid #dbeafe;
}

.live-card,
.live-preview-panel {
  background: white;
  border: 1px solid #d1d5db;
  border-radius: 15px;
  padding: 20px;
  min-width: 0;
}

.live-card h3,
.live-preview-panel h3 {
  font-size: 15px;
  margin: 0;
  color: #374151;
}

.live-section-title {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  margin-bottom: 15px;
}

.live-workspace {
  display: grid;
  grid-template-columns: minmax(280px, .85fr) minmax(0, 1.35fr);
  gap: 18px;
}

.live-field { margin-bottom: 14px; }

.live-field label {
  display: block;
  font-size: 11px;
  font-weight: 800;
  color: #4b5563;
  margin-bottom: 7px;
}

.live-field input,
.live-field select,
.live-field textarea {
  width: 100%;
  padding: 11px 12px;
  border: 1px solid #d1d5db;
  border-radius: 9px;
  background: #f9fafb;
  color: #111827;
  font: inherit;
  font-size: 13px;
  outline: none;
}

.live-field input:focus,
.live-field select:focus,
.live-field textarea:focus {
  border-color: #4682b4;
  background: white;
  box-shadow: 0 0 0 3px #4682b418;
}

.live-field textarea {
  min-height: 100px;
  resize: vertical;
  line-height: 1.7;
}

.live-row {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 10px;
}

.live-btn {
  padding: 11px 15px;
  border: 1px solid transparent;
  border-radius: 9px;
  font-size: 11px;
  font-weight: 800;
  cursor: pointer;
  transition: .18s;
}

.live-btn:hover:not(:disabled) {
  transform: translateY(-1px);
}

.live-btn:disabled {
  opacity: .5;
  cursor: not-allowed;
}

.live-primary {
  background: #2563eb;
  color: white;
}

.live-secondary {
  background: #f3f4f6;
  color: #374151;
  border-color: #d1d5db;
}

.live-danger {
  background: #f3f4f6;
  color: #6b7280;
  border-color: #d1d5db;
}

.live-actions {
  display: flex;
  gap: 8px;
  flex-wrap: wrap;
  margin-top: 12px;
}

.live-status {
  padding: 11px 13px;
  border-radius: 9px;
  font-size: 12px;
  margin: 12px 0;
  background: #eff6ff;
  color: #374151;
  border: 1px solid #dbeafe;
}

.live-status.error {
  background: #fef2f2;
  color: #b91c1c;
  border-color: #fecaca;
}

.live-status.success {
  background: #f0fdf4;
  color: #166534;
  border-color: #bbf7d0;
}

.live-preview-panel {
  box-shadow: 0 5px 20px #11182708;
}

.live-preview-screen {
  width: 100%;
  aspect-ratio: 16 / 9;
  background: #4682b4;
  border-radius: 12px;
  overflow: hidden;
  display: flex;
  align-items: center;
  justify-content: center;
  color: white;
}

.live-preview-screen video {
  width: 100%;
  height: 100%;
  object-fit: contain;
  background: #4682b4;
}

.live-preview-placeholder {
  text-align: center;
  padding: 20px;
}

.live-play-icon {
  width: 60px;
  height: 60px;
  border-radius: 50%;
  border: 1px solid white;
  display: grid;
  place-items: center;
  margin: 0 auto 15px;
  font-size: 25px;
}

.live-preview-placeholder strong {
  font-size: 16px;
  display: block;
}

.live-preview-placeholder p {
  font-size: 11px;
  color: #e5e7eb;
}

.live-preview-meta {
  display: flex;
  justify-content: space-between;
  gap: 10px;
  align-items: center;
  margin-top: 12px;
  color: #6b7280;
  font-size: 11px;
}

.live-progress {
  height: 6px;
  background: #e5e7eb;
  border-radius: 20px;
  margin: 12px 0;
  overflow: hidden;
}

.live-progress span {
  display: block;
  height: 100%;
  background: #4682b4;
  border-radius: 20px;
  transition: width .25s;
}

.live-board {
  background: #4682b4;
  color: white;
  border-radius: 13px;
  padding: 22px;
  min-height: 260px;
  background-image:
    linear-gradient(#ffffff18 1px, transparent 1px),
    linear-gradient(90deg, #ffffff18 1px, transparent 1px);
  background-size: 30px 30px;
}

.live-board small {
  color: #e5e7eb;
  font-weight: 800;
  letter-spacing: 1px;
}

.live-board h2 {
  font-size: 23px;
  color: white;
  margin: 18px 0;
}

.live-board-content {
  font-size: 18px;
  line-height: 1.8;
  white-space: pre-wrap;
  overflow-wrap: anywhere;
  color: white;
}

.live-board-footer {
  font-size: 10px;
  color: #e5e7eb;
  margin-top: 22px;
}

.live-scene {
  padding: 13px;
  border: 1px solid #e5e7eb;
  border-radius: 11px;
  margin-bottom: 8px;
  cursor: pointer;
  background: white;
}

.live-scene.selected {
  border-color: #4682b4;
  background: #eff6ff;
  box-shadow: inset 3px 0 #2563eb;
}

.live-scene strong {
  font-size: 12px;
  display: block;
  margin-bottom: 5px;
}

.live-scene p {
  font-size: 11px;
  color: #6b7280;
  margin: 0;
  line-height: 1.5;
}

.live-muted {
  font-size: 11px;
  color: #6b7280;
  line-height: 1.6;
}

.live-timeline {
  display: flex;
  gap: 10px;
  overflow-x: auto;
  padding: 5px 2px 12px;
}

.live-timeline-item {
  min-width: 145px;
  max-width: 190px;
  flex: 1;
  padding: 13px;
  border: 1px solid #e5e7eb;
  background: #f9fafb;
  border-radius: 11px;
  text-align: left;
  cursor: pointer;
}

.live-timeline-item.selected {
  border: 2px solid #4682b4;
  background: #eff6ff;
}

.live-timeline-item strong {
  font-size: 11px;
  display: block;
  color: #111827;
}

.live-timeline-item span {
  font-size: 10px;
  color: #6b7280;
}

.live-class {
  border: 1px solid #e5e7eb;
  border-radius: 13px;
  padding: 17px;
  margin-bottom: 12px;
  background: white;
}

.live-class h3 { margin: 0 0 7px; }

.live-empty {
  text-align: center;
  padding: 35px;
  border: 1px dashed #d1d5db;
  border-radius: 12px;
  color: #6b7280;
  background: #f9fafb;
}

.live-wrap audio {
  width: 100%;
  margin-top: 12px;
}

.live-subsection {
  margin-top: 18px;
  padding: 17px;
  background: #f9fafb;
  border: 1px solid #e5e7eb;
  border-radius: 12px;
}

.live-subsection h3 { margin: 0 0 13px; }

.live-collapsible {
  margin-top: 18px;
  padding: 0;
  overflow: hidden;
  background: white;
  border: 1px solid #d1d5db;
  border-radius: 14px;
}

.live-collapsible > summary {
  list-style: none;
  cursor: pointer;
  padding: 17px 20px;
  font-weight: 800;
  color: #374151;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
}

.live-collapsible > summary::-webkit-details-marker {
  display: none;
}

.live-collapsible > summary:after {
  content: "+";
  color: #4682b4;
  font-size: 20px;
}

.live-collapsible[open] > summary:after {
  content: "−";
}

.live-collapsible-body {
  padding: 0 20px 20px;
}

@media(max-width:1050px) {
  .live-workspace { grid-template-columns: 1fr; }
  .live-sidebar { position: static; min-height: 0; }
  .live-layout { grid-template-columns: 1fr; }
  .live-sidebar {
    display: flex;
    flex-wrap: wrap;
    gap: 5px;
    align-items: center;
  }
  .live-brand {
    width: 100%;
    padding-bottom: 12px;
    margin-bottom: 5px;
  }
  .live-nav-label { display: none; }
  .live-tab {
    width: auto;
    flex: 1;
    justify-content: center;
    white-space: nowrap;
  }
}

@media(max-width:650px) {
  .live-wrap { padding: 3px; }
  .live-sidebar {
    padding: 10px;
    border-radius: 13px;
    overflow-x: auto;
    flex-wrap: nowrap;
  }
  .live-brand { display: none; }
  .live-tab {
    font-size: 10px;
    padding: 11px 9px;
    flex: 0 0 auto;
  }
  .live-header {
    padding: 15px;
    border-radius: 13px;
  }
  .live-header h2 { font-size: 20px; }
  .live-card,
  .live-preview-panel { padding: 14px; }
  .live-row { grid-template-columns: 1fr; }
  .live-board { padding: 17px; min-height: 230px; }
  .live-board-content { font-size: 16px; }
  .live-actions .live-btn { flex: 1; }
  .live-preview-meta { font-size: 10px; }
}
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
  const lines = [];

  String(text || "").split("\n").forEach(paragraph => {
    let line = "";

    paragraph.split(/\s+/).forEach(word => {
      const test = line ? line + " " + word : word;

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

  ctx.fillStyle = "#4682b4";
  ctx.fillRect(0, 0, W, H);

  ctx.strokeStyle = "rgba(255,255,255,0.10)";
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

  ctx.fillStyle = "#e5e7eb";
  ctx.font = "bold 23px Arial";
  ctx.fillText("PRAVEEN SIR MATHS ACADEMY", 65, 65);

  ctx.fillStyle = "#ffffff";
  ctx.font = "bold 42px Arial";
  ctx.fillText(
    String(scene.heading || "Mathematics").slice(0, 42),
    65,
    145
  );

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

  ctx.fillStyle = "#e5e7eb";
  ctx.font = "18px Arial";
  ctx.fillText(className || "Mathematics", 65, 665);
  ctx.fillText("Scene " + (index + 1) + " / " + total, 1090, 665);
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

  function notify(text, type = "success") {
    setMessage(text);
    setMessageType(type);
  }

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

  function updateScene(index, key, value) {
    clearVideoPreview();

    setScenes(old =>
      old.map((scene, i) =>
        i === index ? { ...scene, [key]: value } : scene
      )
    );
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
        throw new Error(
          data.error || data.message || "Lesson generation failed."
        );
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
        heading: scene.heading || scene.title || "Scene " + (index + 1),
        narration: scene.narration || scene.script || scene.content || "",
        boardText:
          scene.boardText ||
          scene.board_text ||
          scene.content ||
          ""
      }));

      clearVideoPreview();
      setScenes(formatted);
      setActiveScene(0);
      setTitle(title || topic + " - " + className);
      setAudioUrl("");

      notify("AI lesson generated successfully!");
    } catch (error) {
      notify(error.message || "Lesson generation failed.", "error");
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

        if (!blob.size) {
          throw new Error("Empty audio response.");
        }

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
    const narration = scenes
      .map(scene => scene.narration)
      .filter(Boolean)
      .join(". ");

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
      title: title.trim() || topic + " - " + className,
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
        heading: "Scene " + (scenes.length + 1),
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
    if (ffmpegRef.current) {
      return ffmpegRef.current;
    }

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
        baseURL + "/ffmpeg-core.js",
        "text/javascript"
      ),
      wasmURL: await toBlobURL(
        baseURL + "/ffmpeg-core.wasm",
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
          audioElement.onerror = () =>
            reject(new Error("Could not load generated audio."));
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
          resolve(new Blob(chunks, { type: "video/webm" }));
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
            "Creating video: Scene " +
              (sceneIndex + 1) +
              " of " +
              scenes.length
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
      setExportStatus(error.message || "MP4 export failed.");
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
    anchor.download = safeFileName(title || topic) + ".mp4";

    document.body.appendChild(anchor);
    anchor.click();
    anchor.remove();

    setExportStatus("MP4 download started.");
  }

  const currentScene = scenes[activeScene] || scenes[0];

  function goTo(id) {
    document.getElementById(id)?.scrollIntoView({
      behavior: "smooth",
      block: "start"
    });
  }

  return (
    <div className="live-wrap">
      <style>{css}</style>

      <div className="live-layout">
        <aside className="live-sidebar">
          <div className="live-brand">
            <strong>PRAVEEN SIR</strong>
            <span>MATHS ACADEMY</span>
          </div>

          <div className="live-nav-label">WORKSPACE</div>

          <button
            className={
              "live-tab " +
              (tab === "teacher" ? "active" : "")
            }
            onClick={() => setTab("teacher")}
          >
            ◈ Teacher Studio
          </button>

          <button
            className="live-tab"
            onClick={() => {
              setTab("teacher");
              setTimeout(() => goTo("lesson-setup"), 50);
            }}
          >
            01 &nbsp; Lesson Setup
          </button>

          <button
            className="live-tab"
            onClick={() => {
              setTab("teacher");
              setTimeout(() => goTo("ai-voice"), 50);
            }}
          >
            02 &nbsp; AI Voice Studio
          </button>

          <button
            className="live-tab"
            onClick={() => {
              setTab("teacher");
              setTimeout(() => {
                document.getElementById("digital-board")?.open &&
                  (document.getElementById("digital-board").open = true);
                goTo("digital-board");
              }, 50);
            }}
          >
            03 &nbsp; Digital Board
          </button>

          <button
            className="live-tab"
            onClick={() => {
              setTab("teacher");
              setTimeout(() => {
                document.getElementById("scene-timeline")?.open &&
                  (document.getElementById("scene-timeline").open = true);
                goTo("scene-timeline");
              }, 50);
            }}
          >
            04 &nbsp; Scene Timeline
          </button>

          <div className="live-nav-label">LIBRARY</div>

          <button
            className={
              "live-tab " +
              (tab === "students" ? "active" : "")
            }
            onClick={() => {
              setClasses(readClasses());
              setTab("students");
            }}
          >
            ▣ Student Library ({classes.length})
          </button>
        </aside>

        <main className="live-main">
          <header className="live-header">
            <div>
              <h2>
                {tab === "teacher"
                  ? "Video Creation Studio"
                  : "Student Library"}
              </h2>
              <p>AI-powered Mathematics Teaching Workspace</p>
            </div>

            <span className="live-tag">VIDEO STUDIO</span>
          </header>

          {message && (
            <div
              className={
                "live-status " +
                (messageType === "error"
                  ? "error"
                  : messageType === "success"
                    ? "success"
                    : "")
              }
            >
              {message}
            </div>
          )}

          {tab === "teacher" ? (
            <>
              <div className="live-workspace">
                <section
                  className="live-card"
                  id="lesson-setup"
                >
                  <div className="live-section-title">
                    <h3>01 / Lesson Setup</h3>
                    <span className="live-tag">AI LESSON</span>
                  </div>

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
                      placeholder="Enter your lesson topic"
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
                      ? "Generating Lesson..."
                      : "✦ Generate Lesson with AI"}
                  </button>

                  <div
                    className="live-subsection"
                    id="ai-voice"
                  >
                    <h3>02 / AI Voice Studio</h3>

                    <p className="live-muted">
                      Generate narration for your complete lesson.
                    </p>

                    <div className="live-actions">
                      <button
                        className="live-btn live-primary"
                        onClick={generateVoice}
                        disabled={voiceLoading}
                      >
                        {voiceLoading
                          ? "Generating..."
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
                      <audio controls src={audioUrl} />
                    )}
                  </div>

                  <div className="live-actions">
                    <button
                      className="live-btn live-secondary"
                      onClick={publishClass}
                    >
                      Publish to Student Library
                    </button>
                  </div>
                </section>

                <section className="live-preview-panel">
                  <div className="live-section-title">
                    <h3>Video Preview</h3>
                    <span className="live-tag">16:9 HD</span>
                  </div>

                  <div className="live-preview-screen">
                    {videoPreviewUrl ? (
                      <video
                        key={videoPreviewUrl}
                        controls
                        playsInline
                        preload="metadata"
                        src={videoPreviewUrl}
                      />
                    ) : (
                      <div className="live-preview-placeholder">
                        <div className="live-play-icon">▶</div>
                        <strong>Your Mathematics Video</strong>
                        <p>
                          Create your video to preview the final MP4 here.
                        </p>
                      </div>
                    )}
                  </div>

                  <div className="live-preview-meta">
                    <span>
                      {title || topic || "Untitled Mathematics Lesson"}
                    </span>
                    <span>MP4 • HD</span>
                  </div>

                  <button
                    className="live-btn live-primary"
                    style={{
                      width: "100%",
                      marginTop: 14
                    }}
                    onClick={createVideoPreview}
                    disabled={exporting || !scenes.length}
                  >
                    {exporting
                      ? "Creating Video Preview..."
                      : "▶ Create Video Preview"}
                  </button>

                  {exportStatus && (
                    <div className="live-status">
                      {exportStatus}

                      {exporting && (
                        <div className="live-progress">
                          <span
                            style={{
                              width: exportProgress + "%"
                            }}
                          />
                        </div>
                      )}
                    </div>
                  )}

                  {/* Download option only inside Preview */}
                  {videoPreviewUrl && (
                    <div className="live-actions">
                      <button
                        className="live-btn live-primary"
                        onClick={downloadPreviewMP4}
                      >
                        ↓ Download MP4
                      </button>

                      <button
                        className="live-btn live-secondary"
                        onClick={clearVideoPreview}
                      >
                        Clear Preview
                      </button>
                    </div>
                  )}

                  <div className="live-preview-meta">
                    <span>{scenes.length} Scenes</span>
                    <span>{language} • {className}</span>
                  </div>
                </section>
              </div>

              {/* 03 Digital Board - Collapsed by default */}
              <details
                className="live-collapsible"
                id="digital-board"
              >
                <summary>
                  <span>03 / Digital Board</span>
                  <span className="live-tag">LIVE SCENE PREVIEW</span>
                </summary>

                <div className="live-collapsible-body">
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

                  <div className="live-actions">
                    <button
                      className="live-btn live-secondary"
                      disabled={activeScene === 0}
                      onClick={() =>
                        setActiveScene(v => Math.max(0, v - 1))
                      }
                    >
                      ← Previous Scene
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
                      Next Scene →
                    </button>
                  </div>

                  <div className="live-progress">
                    <span
                      style={{
                        width:
                          ((activeScene + 1) / scenes.length) * 100 + "%"
                      }}
                    />
                  </div>
                </div>
              </details>

              {/* 04 Scene Timeline - Collapsed by default */}
              <details
                className="live-collapsible"
                id="scene-timeline"
              >
                <summary>
                  <span>04 / Scene Timeline</span>
                  <span className="live-tag">SCENE EDITOR</span>
                </summary>

                <div className="live-collapsible-body">
                  <div className="live-section-title">
                    <p className="live-muted">
                      Select a scene to edit its narration and board content.
                    </p>

                    <button
                      className="live-btn live-primary"
                      onClick={addScene}
                    >
                      + Add Scene
                    </button>
                  </div>

                  <div className="live-timeline">
                    {scenes.map((scene, index) => (
                      <button
                        key={index}
                        className={
                          "live-timeline-item " +
                          (activeScene === index ? "selected" : "")
                        }
                        onClick={() => setActiveScene(index)}
                      >
                        <strong>
                          {String(index + 1).padStart(2, "0")} /{" "}
                          {scene.heading}
                        </strong>

                        <span>
                          {scene.narration?.slice(0, 55) ||
                            "No narration yet"}
                        </span>
                      </button>
                    ))}
                  </div>

                  <div
                    className="live-workspace"
                    style={{ marginTop: 12 }}
                  >
                    <div>
                      {scenes.map((scene, index) => (
                        <div
                          key={index}
                          className={
                            "live-scene " +
                            (activeScene === index ? "selected" : "")
                          }
                          onClick={() => setActiveScene(index)}
                        >
                          <strong>
                            {index + 1}. {scene.heading}
                          </strong>

                          <p>
                            {scene.narration?.slice(0, 100) ||
                              "No narration"}
                          </p>

                          <button
                            className="live-btn live-danger"
                            style={{
                              marginTop: 8,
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
                          placeholder="Definitions, examples and formulas..."
                          style={{ minHeight: 140 }}
                        />
                      </div>
                    </div>
                  </div>
                </div>
              </details>
            </>
          ) : (
            <section className="live-card">
              <div className="live-section-title">
                <div>
                  <h3>Student Library</h3>
                  <p className="live-muted">
                    Published Mathematics video lessons.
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
                  <strong>No published classes yet</strong>
                  <p>
                    Teacher/Admin publish chesina classes ikkada display avutayi.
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
        </main>
      </div>
    </div>
  );
}

function StudentClass({ item, onDelete }) {
  const [index, setIndex] = useState(0);
  const [speaking, setSpeaking] = useState(false);

  const scenes = item.scenes || [];
  const scene = scenes[index];

  function listen() {
    if (
      !("speechSynthesis" in window) ||
      !scene?.narration
    ) {
      return;
    }

    window.speechSynthesis.cancel();

    const speech = new SpeechSynthesisUtterance(scene.narration);

    speech.lang = item.language === "Telugu"
      ? "te-IN"
      : "en-IN";

    speech.rate = 0.9;
    speech.onstart = () => setSpeaking(true);
    speech.onend = () => setSpeaking(false);
    speech.onerror = () => setSpeaking(false);

    window.speechSynthesis.speak(speech);
  }

  return (
    <div className="live-class">
      <div className="live-section-title">
        <div>
          <h3>{item.title}</h3>

          <p className="live-muted">
            {item.subject} • {item.className} • {item.duration} minutes
          </p>
        </div>

        <span className="live-tag">{item.language}</span>
      </div>

      <span className="live-tag">
        {scenes.length} Scenes
      </span>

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
                fontSize: 13,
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
              onClick={listen}
            >
              {speaking ? "Playing..." : "🔊 Listen"}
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
