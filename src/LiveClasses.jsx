
import React, { useEffect, useRef, useState } from "react";
import { FFmpeg } from "@ffmpeg/ffmpeg";
import { toBlobURL } from "@ffmpeg/util";
import JSZip from "jszip";

const STORAGE_KEY = "psma_live_classes";

const css = `
*{box-sizing:border-box}
.live-wrap{width:100%;max-width:1600px;margin:auto;padding:12px;background:#F5F6FA;color:#1F2937;font-family:Inter,Arial,sans-serif}
.live-layout{display:grid;grid-template-columns:225px minmax(0,1fr);gap:18px;align-items:start}
.live-sidebar{background:linear-gradient(155deg,#6655E8,#4435B5);color:white;border-radius:16px;padding:20px 12px;position:sticky;top:15px;min-height:calc(100vh - 40px);box-shadow:0 12px 30px #5142c52b}
.live-brand{padding:5px 12px 22px;border-bottom:1px solid #ffffff40;margin-bottom:15px}
.live-brand strong{font-size:18px;display:block}
.live-brand span{font-size:10px;color:#FBDE47;letter-spacing:2px}
.live-nav-label{font-size:9px;color:#E7E5FF;font-weight:800;letter-spacing:1.5px;padding:12px}
.live-tab{display:flex;align-items:center;gap:9px;width:100%;text-align:left;padding:12px;border:0;background:transparent;color:white;border-radius:9px;font-size:12px;font-weight:700;cursor:pointer;margin:3px 0}
.live-tab:hover,.live-tab.active{background:white;color:#5142C5}
.live-main{min-width:0}
.live-header{display:flex;justify-content:space-between;align-items:center;gap:12px;flex-wrap:wrap;background:white;border:1px solid #E5E7EB;border-radius:14px;padding:19px 22px;margin-bottom:18px;box-shadow:0 5px 20px #11182708}
.live-header h2{font-size:23px;margin:0 0 5px;color:#5A4BDA}
.live-header p{font-size:12px;color:#667085;margin:0}
.live-tag{display:inline-block;background:#F1F0FF;color:#5A4BDA;padding:6px 10px;border-radius:20px;font-size:10px;font-weight:800;border:1px solid #E7E5FF}
.live-card,.live-preview-panel{background:white;border:1px solid #E5E7EB;border-radius:15px;padding:20px;min-width:0;box-shadow:0 5px 20px #11182708}
.live-card h3,.live-preview-panel h3{font-size:15px;margin:0;color:#1F2937}
.live-section-title{display:flex;align-items:center;justify-content:space-between;gap:10px;margin-bottom:15px}
.live-workspace{display:grid;grid-template-columns:minmax(280px,.9fr) minmax(0,1.1fr);gap:18px}
.live-field{margin-bottom:14px}
.live-field label{display:block;font-size:11px;font-weight:800;color:#475467;margin-bottom:7px}
.live-field input,.live-field select{width:100%;padding:12px;border:1px solid #D0D5DD;border-radius:9px;background:#FAFAFC;color:#182230;font:inherit;font-size:13px;outline:none}
.live-field input:focus,.live-field select:focus{border-color:#5A4BDA;box-shadow:0 0 0 3px #5A4BDA18;background:white}
.live-btn{padding:11px 15px;border:1px solid transparent;border-radius:9px;font-size:11px;font-weight:800;cursor:pointer;transition:.18s}
.live-btn:hover:not(:disabled){transform:translateY(-1px);box-shadow:0 5px 14px #5142c522}
.live-btn:disabled{opacity:.5;cursor:not-allowed}
.live-primary{background:linear-gradient(120deg,#6555E8,#4939BD);color:white}
.live-secondary{background:#F1F0FF;color:#4338A8;border-color:#E7E5FF}
.live-danger{background:#FFF1F2;color:#BE123C;border-color:#FECDD3}
.live-actions{display:flex;gap:8px;flex-wrap:wrap;margin-top:12px}
.live-status{padding:11px 13px;border-radius:9px;font-size:12px;margin:12px 0;background:#F1F0FF;color:#344054;border:1px solid #E7E5FF;overflow-wrap:anywhere}
.live-status.error{background:#FEF2F2;color:#B91C1C;border-color:#FECACA}
.live-status.success{background:#ECFDF3;color:#027A48;border-color:#ABEFC6}
.live-preview-panel{box-shadow:0 8px 28px #1118270c}
.live-preview-screen{width:100%;aspect-ratio:16/9;background:#10152D;border-radius:12px;overflow:hidden;display:flex;align-items:center;justify-content:center;color:white}
.live-preview-screen video{width:100%;height:100%;object-fit:contain;background:#10152D}
.live-preview-placeholder{text-align:center;padding:20px}
.live-play-icon{width:60px;height:60px;border-radius:50%;border:1px solid #ffffff90;display:grid;place-items:center;margin:0 auto 15px;font-size:25px;background:#ffffff12}
.live-preview-placeholder strong{font-size:16px;display:block}
.live-preview-placeholder p{font-size:11px;color:#C7C9D5}
.live-preview-meta{display:flex;justify-content:space-between;gap:10px;align-items:center;margin-top:12px;color:#667085;font-size:11px}
.live-progress{height:6px;background:#E5E7EB;border-radius:20px;margin:12px 0;overflow:hidden}
.live-progress span{display:block;height:100%;background:#5A4BDA;border-radius:20px;transition:width .25s}
.live-muted{font-size:11px;color:#667085;line-height:1.7}
.live-upload{border:2px dashed #B9B2F4;background:linear-gradient(145deg,#F8F7FF,#F0EEFF);border-radius:14px;padding:25px 16px;text-align:center;margin:14px 0}
.live-upload-icon{width:52px;height:52px;border-radius:15px;background:#E5E1FF;color:#5A4BDA;display:grid;place-items:center;font-size:25px;margin:0 auto 12px}
.live-upload strong{display:block;font-size:14px;color:#312E63;margin-bottom:5px}
.live-upload input{max-width:100%;margin-top:14px;font-size:11px}
.live-slide-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(145px,1fr));gap:10px;margin-top:14px}
.live-slide{border:1px solid #E5E7EB;background:#FAFAFC;border-radius:10px;padding:12px;min-width:0}
.live-slide-number{font-size:9px;font-weight:900;color:#5A4BDA;letter-spacing:1px;margin-bottom:7px}
.live-slide strong{font-size:11px;display:block;line-height:1.5;color:#344054;overflow-wrap:anywhere}
.live-slide p{font-size:10px;color:#667085;line-height:1.5;margin:6px 0 0;overflow-wrap:anywhere}
.live-subsection{margin-top:18px;padding:17px;background:#FAFAFC;border:1px solid #E5E7EB;border-radius:12px}
.live-subsection h3{margin:0 0 9px}
.live-class{border:1px solid #E5E7EB;border-radius:13px;padding:17px;margin-bottom:12px;background:white}
.live-class h3{margin:0 0 7px}
.live-empty{text-align:center;padding:35px;border:1px dashed #D0D5DD;border-radius:12px;color:#667085;background:#FAFAFC}
.live-board{background:#024148;color:white;border-radius:13px;padding:22px;min-height:220px;background-image:linear-gradient(#ffffff18 1px,transparent 1px),linear-gradient(90deg,#ffffff18 1px,transparent 1px);background-size:30px 30px}
.live-board small{color:#FBDE47;font-weight:800;letter-spacing:1px}
.live-board h2{font-size:21px;color:white;margin:18px 0}
.live-board-content{font-size:15px;line-height:1.8;white-space:pre-wrap;overflow-wrap:anywhere;color:white}
.live-wrap audio{width:100%;margin-top:12px}
@media(max-width:1050px){.live-workspace{grid-template-columns:1fr}.live-sidebar{position:static;min-height:0}.live-layout{grid-template-columns:1fr}.live-sidebar{display:flex;flex-wrap:wrap;gap:5px;align-items:center}.live-brand{width:100%;padding-bottom:12px;margin-bottom:5px}.live-nav-label{display:none}.live-tab{width:auto;flex:1;justify-content:center;white-space:nowrap}}
@media(max-width:650px){.live-wrap{padding:3px}.live-sidebar{padding:10px;border-radius:13px;overflow-x:auto;flex-wrap:nowrap}.live-brand{display:none}.live-tab{font-size:10px;padding:11px 9px;flex:0 0 auto}.live-header{padding:15px;border-radius:13px}.live-header h2{font-size:20px}.live-card,.live-preview-panel{padding:14px}.live-upload{padding:20px 10px}.live-actions .live-btn{flex:1}.live-preview-meta{font-size:10px}}
`;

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

async function readPptxSlides(file) {
  const zip = await JSZip.loadAsync(file);
  const presentationFile = zip.file("ppt/presentation.xml");
  const relsFile = zip.file("ppt/_rels/presentation.xml.rels");

  if (!presentationFile || !relsFile) {
    throw new Error("This is not a valid .pptx file.");
  }

  const [presentationXml, relsXml] = await Promise.all([
    presentationFile.async("text"),
    relsFile.async("text")
  ]);

  const parser = new DOMParser();
  const presentation = parser.parseFromString(presentationXml, "application/xml");
  const rels = parser.parseFromString(relsXml, "application/xml");

  const relNs = "http://schemas.openxmlformats.org/package/2006/relationships";
  const pNs = "http://schemas.openxmlformats.org/presentationml/2006/main";
  const aNs = "http://schemas.openxmlformats.org/drawingml/2006/main";

  const relMap = {};

  Array.from(rels.getElementsByTagNameNS(relNs, "Relationship")).forEach(rel => {
    relMap[rel.getAttribute("Id")] = rel.getAttribute("Target");
  });

  const slideIds = Array.from(presentation.getElementsByTagNameNS(pNs, "sldId"));
  const slides = [];

  for (let i = 0; i < slideIds.length; i += 1) {
    const relationId = slideIds[i].getAttributeNS(
      "http://schemas.openxmlformats.org/officeDocument/2006/relationships",
      "id"
    );

    const target = relMap[relationId];
    if (!target) continue;

    const slidePath = target.startsWith("/")
      ? target.slice(1)
      : "ppt/" + target.replace(/^\.\//, "");

    const slideFile = zip.file(slidePath);
    if (!slideFile) continue;

    const xml = await slideFile.async("text");
    const doc = parser.parseFromString(xml, "application/xml");

    const paragraphs = Array.from(doc.getElementsByTagNameNS(aNs, "p"));

    const lines = paragraphs.map(paragraph =>
      Array.from(paragraph.getElementsByTagNameNS(aNs, "t"))
        .map(node => node.textContent || "")
        .join("")
        .trim()
    ).filter(Boolean);

    slides.push({
      heading: (lines[0] || "Slide " + (i + 1)).slice(0, 90),
      narration: lines.join(". ") || "Please add an explanation for this slide.",
      boardText: lines.join("\n") || "Visual slide — add teacher explanation.",
      slideNumber: i + 1
    });
  }

  if (!slides.length) {
    throw new Error("No readable slides found. Use a PPTX with editable text.");
  }

  return slides;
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

function drawBoard(ctx, scene, index, total, elapsed = 0) {
  const W = 1280;
  const H = 720;

  ctx.fillStyle = "#024148";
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

  ctx.fillStyle = "#FBDE47";
  ctx.font = "bold 23px Arial";
  ctx.fillText("PRAVEEN SIR MATHS ACADEMY", 65, 65);

  ctx.fillStyle = "#FFFFFF";
  ctx.font = "bold 42px Arial";

  const heading = String(scene.heading || "Mathematics").slice(0, 42);
  const headingAlpha = Math.min(1, elapsed / 0.8);

  ctx.globalAlpha = headingAlpha;
  ctx.fillText(heading, 65, 145);
  ctx.globalAlpha = 1;

  ctx.font = "29px Arial";

  const lines = wrapCanvasText(
    ctx,
    scene.boardText || scene.narration || "",
    1130,
    12
  );

  let y = 220;
  const visibleCount = Math.min(
    lines.length,
    Math.max(1, Math.floor(elapsed / 0.7) + 1)
  );

  lines.slice(0, visibleCount).forEach((line, lineIndex) => {
    ctx.globalAlpha = Math.min(1, Math.max(0, (elapsed - lineIndex * 0.7) / 0.35));
    ctx.fillText(line, 70, y);
    y += 43;
  });

  ctx.globalAlpha = 1;

  ctx.fillStyle = "#FBDE47";
  ctx.font = "18px Arial";
  ctx.fillText("PRAVEEN SIR MATHS ACADEMY", 65, 665);
  ctx.fillText("Slide " + (index + 1) + " / " + total, 1090, 665);
}

export default function LiveClasses() {
  const [tab, setTab] = useState("teacher");
  const [title, setTitle] = useState("");
  const [language, setLanguage] = useState("English");
  const [scenes, setScenes] = useState([]);
  const [classes, setClasses] = useState([]);

  const [pptLoading, setPptLoading] = useState(false);
  const [pptFileName, setPptFileName] = useState("");
  const [voiceLoading, setVoiceLoading] = useState(false);
  const [exporting, setExporting] = useState(false);

  const [message, setMessage] = useState("");
  const [messageType, setMessageType] = useState("");
  const [audioUrl, setAudioUrl] = useState("");
  const [videoPreviewUrl, setVideoPreviewUrl] = useState("");
  const [videoFormat, setVideoFormat] = useState("");
  const [exportStatus, setExportStatus] = useState("");
  const [exportProgress, setExportProgress] = useState(0);

  const ffmpegRef = useRef(null);
  const previewUrlRef = useRef("");
  const audioUrlRef = useRef("");

  useEffect(() => {
    setClasses(readClasses());
  }, []);

  useEffect(() => {
    previewUrlRef.current = videoPreviewUrl;
  }, [videoPreviewUrl]);

  useEffect(() => {
    audioUrlRef.current = audioUrl;
  }, [audioUrl]);

  useEffect(() => {
    return () => {
      if (previewUrlRef.current?.startsWith("blob:")) {
        URL.revokeObjectURL(previewUrlRef.current);
      }

      if (audioUrlRef.current?.startsWith("blob:")) {
        URL.revokeObjectURL(audioUrlRef.current);
      }
    };
  }, []);

  function notify(text, type = "success") {
    setMessage(text);
    setMessageType(type);
  }

  function clearVideoPreview() {
    setVideoPreviewUrl(oldUrl => {
      if (oldUrl?.startsWith("blob:")) {
        URL.revokeObjectURL(oldUrl);
      }
      return "";
    });

    setVideoFormat("");
    setExportStatus("");
    setExportProgress(0);
  }

  function clearAudio() {
    setAudioUrl(oldUrl => {
      if (oldUrl?.startsWith("blob:")) {
        URL.revokeObjectURL(oldUrl);
      }
      return "";
    });
  }

  async function handlePptUpload(event) {
    const file = event.target.files?.[0];
    if (!file) return;

    if (!file.name.toLowerCase().endsWith(".pptx")) {
      notify("Please upload a .pptx file. Older .ppt files are not supported.", "error");
      event.target.value = "";
      return;
    }

    if (file.size > 35 * 1024 * 1024) {
      notify("PPTX file must be below 35 MB.", "error");
      event.target.value = "";
      return;
    }

    setPptLoading(true);
    notify("Reading PowerPoint slides...", "info");

    try {
      const imported = await readPptxSlides(file);

      clearVideoPreview();
      clearAudio();

      setScenes(imported);
      setPptFileName(file.name);
      setTitle(file.name.replace(/\.pptx$/i, ""));

      notify(
        imported.length + " slides imported successfully. Generate AI voice next."
      );
    } catch (error) {
      notify(error.message || "PPT import failed.", "error");
    } finally {
      setPptLoading(false);
      event.target.value = "";
    }
  }

  async function generateVoice() {
    if (!scenes.length) {
      notify("Please upload a PPTX file first.", "error");
      return;
    }

    const narration = scenes
      .map(scene => scene.narration)
      .filter(Boolean)
      .join("\n\n");

    if (!narration.trim()) {
      notify("No readable slide text was found for voice generation.", "error");
      return;
    }

    setVoiceLoading(true);
    notify("Generating AI voice for your PowerPoint...", "info");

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
      let newAudioUrl = "";

      if (type.includes("application/json")) {
        const data = await response.json();

        if (!data.audioUrl) {
          throw new Error(data.error || "Audio URL not found.");
        }

        newAudioUrl = data.audioUrl;
      } else {
        const blob = await response.blob();

        if (!blob.size) {
          throw new Error("Empty audio response.");
        }

        newAudioUrl = URL.createObjectURL(blob);
      }

      clearVideoPreview();
      clearAudio();

      setAudioUrl(newAudioUrl);
      notify("AI voice generated successfully!");
    } catch (error) {
      notify(error.message || "AI voice failed.", "error");
    } finally {
      setVoiceLoading(false);
    }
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
      notify("Please upload a PPTX file first.", "error");
      return;
    }

    if (!audioUrl) {
      notify("Please generate AI voice before creating the video.", "error");
      return;
    }

    if (!window.MediaRecorder || !HTMLCanvasElement.prototype.captureStream) {
      notify("Please use the latest desktop Chrome browser.", "error");
      return;
    }

    setExporting(true);
    setExportProgress(0);
    setExportStatus("Preparing WebM preview...");

    let recorder = null;
    let stream = null;
    let audioElement = null;
    let recordingPromise = null;

    try {
      const canvas = document.createElement("canvas");
      canvas.width = 1280;
      canvas.height = 720;

      const ctx = canvas.getContext("2d");

      if (!ctx) {
        throw new Error("Canvas is not available.");
      }

      const weights = scenes.map(scene => {
        const words = (scene.narration || "")
          .trim()
          .split(/\s+/)
          .filter(Boolean).length;

        return Math.max(5, words / 2.4);
      });

      const totalWeight = weights.reduce((a, b) => a + b, 0);

      audioElement = new Audio(audioUrl);
      audioElement.preload = "auto";

      await new Promise((resolve, reject) => {
        audioElement.onloadedmetadata = resolve;
        audioElement.onerror = () =>
          reject(new Error("Could not load generated audio."));
        audioElement.load();
      });

      const totalDuration =
        Number.isFinite(audioElement.duration) &&
        audioElement.duration > 0
          ? audioElement.duration
          : totalWeight;

      const sceneDurations = weights.map(
        weight => totalDuration * weight / totalWeight
      );

      stream = canvas.captureStream(30);

      const audioCapture =
        audioElement.captureStream ||
        audioElement.mozCaptureStream;

      if (typeof audioCapture !== "function") {
        throw new Error(
          "Audio capture is not supported. Please use desktop Chrome."
        );
      }

      const audioStream = audioCapture.call(audioElement);

      audioStream.getAudioTracks().forEach(track => {
        stream.addTrack(track);
      });

      const mimeType = MediaRecorder.isTypeSupported(
        "video/webm;codecs=vp9,opus"
      )
        ? "video/webm;codecs=vp9,opus"
        : "video/webm";

      const chunks = [];

      recorder = new MediaRecorder(stream, {
        mimeType,
        videoBitsPerSecond: 4500000
      });

      recordingPromise = new Promise((resolve, reject) => {
        recorder.ondataavailable = event => {
          if (event.data?.size) {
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

      await audioElement.play();

      const startedAt = performance.now();
      let sceneIndex = 0;
      let sceneStartedAt = 0;

      await new Promise(resolve => {
        function render(now) {
          const elapsed = (now - startedAt) / 1000;

          while (
            sceneIndex < sceneDurations.length - 1 &&
            elapsed >= sceneStartedAt + sceneDurations[sceneIndex]
          ) {
            sceneStartedAt += sceneDurations[sceneIndex];
            sceneIndex += 1;
          }

          const sceneElapsed = elapsed - sceneStartedAt;

          drawBoard(
            ctx,
            scenes[sceneIndex],
            sceneIndex,
            scenes.length,
            sceneElapsed
          );

          const progress = Math.min(
            99,
            Math.round((elapsed / totalDuration) * 100)
          );

          setExportProgress(progress);

          setExportStatus(
            "Creating WebM Preview: Slide " +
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

      audioElement.pause();
      recorder.stop();

      const webmBlob = await recordingPromise;

      if (!webmBlob.size) {
        throw new Error("Video recording produced an empty file.");
      }

      const url = URL.createObjectURL(webmBlob);

      setVideoPreviewUrl(oldUrl => {
        if (oldUrl?.startsWith("blob:")) {
          URL.revokeObjectURL(oldUrl);
        }
        return url;
      });

      setVideoFormat("webm");
      setExportStatus(
        "WebM Preview Ready! Watch your video before MP4 conversion."
      );
      setExportProgress(100);

    } catch (error) {
      console.error("Video preview error:", error);
      setExportStatus(error.message || "Video preview failed.");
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

      setExporting(false);
    }
  }

  async function convertPreviewToMP4() {
    if (!videoPreviewUrl || videoFormat !== "webm") {
      notify("Please create a WebM preview first.", "error");
      return;
    }

    setExporting(true);
    setExportProgress(0);
    setExportStatus("Loading MP4 converter...");

    let ffmpeg;

    try {
      ffmpeg = await loadFFmpeg();

      const response = await fetch(videoPreviewUrl);
      const webmBlob = await response.blob();

      await ffmpeg.writeFile(
        "input.webm",
        new Uint8Array(await webmBlob.arrayBuffer())
      );

      setExportStatus("Converting approved preview to MP4...");

      await ffmpeg.exec([
        "-i", "input.webm",
        "-c:v", "libx264",
        "-preset", "ultrafast",
        "-crf", "25",
        "-pix_fmt", "yuv420p",
        "-c:a", "aac",
        "-b:a", "128k",
        "-shortest",
        "-movflags", "+faststart",
        "output.mp4"
      ]);

      const output = await ffmpeg.readFile("output.mp4");

      const mp4Blob = new Blob([output], {
        type: "video/mp4"
      });

      if (!mp4Blob.size) {
        throw new Error("MP4 conversion produced an empty file.");
      }

      const url = URL.createObjectURL(mp4Blob);

      setVideoPreviewUrl(oldUrl => {
        if (oldUrl?.startsWith("blob:")) {
          URL.revokeObjectURL(oldUrl);
        }
        return url;
      });

      setVideoFormat("mp4");
      setExportStatus("MP4 conversion completed successfully!");
      setExportProgress(100);

      try {
        await ffmpeg.deleteFile("input.webm");
        await ffmpeg.deleteFile("output.mp4");
      } catch {}

    } catch (error) {
      console.error("MP4 conversion error:", error);
      setExportStatus(error.message || "MP4 conversion failed.");
    } finally {
      setExporting(false);
    }
  }

  function downloadVideo() {
    if (!videoPreviewUrl) {
      notify("Please create a video first.", "error");
      return;
    }

    const extension = videoFormat === "mp4" ? "mp4" : "webm";

    const anchor = document.createElement("a");
    anchor.href = videoPreviewUrl;
    anchor.download = safeFileName(title) + "." + extension;

    document.body.appendChild(anchor);
    anchor.click();
    anchor.remove();

    setExportStatus(extension.toUpperCase() + " download started.");
  }

  function publishClass() {
    if (!scenes.length) {
      notify("Please upload a PPTX file first.", "error");
      return;
    }

    const item = {
      id: Date.now(),
      title: title.trim() || "Mathematics Lesson",
      subject: "Mathematics",
      className: "Mathematics",
      language,
      duration: "PPT Video",
      scenes,
      publishedAt: new Date().toISOString()
    };

    const updated = [item, ...readClasses()];

    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify(updated)
    );

    setClasses(updated);
    notify("Slides published to this browser's Student Library.");
  }

  function deleteClass(id) {
    const updated = readClasses().filter(item => item.id !== id);

    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify(updated)
    );

    setClasses(updated);
    notify("Class deleted.");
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

          <div className="live-nav-label">VIDEO WORKSPACE</div>

          <button
            className={"live-tab " + (tab === "teacher" ? "active" : "")}
            onClick={() => setTab("teacher")}
          >
            ◈ PPT to Video Studio
          </button>

          <div className="live-nav-label">LIBRARY</div>

          <button
            className={"live-tab " + (tab === "students" ? "active" : "")}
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
                  ? "PPT to Video Studio"
                  : "Student Library"}
              </h2>
              <p>
                Transform PowerPoint slide text into narrated teaching videos.
              </p>
            </div>

            <span className="live-tag">
              PRAVEEN SIR • VIDEO STUDIO
            </span>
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
                <section className="live-card">
                  <div className="live-section-title">
                    <div>
                      <h3>PowerPoint to Video</h3>
                      <p className="live-muted">
                        Upload your presentation and create an AI narrated video.
                      </p>
                    </div>
                    <span className="live-tag">PPTX → VIDEO</span>
                  </div>

                  <div className="live-upload">
                    <div className="live-upload-icon">↑</div>
                    <strong>Upload your PowerPoint</strong>
                    <p className="live-muted">
                      Choose a .pptx presentation file (maximum 35 MB).
                    </p>

                    <input
                      type="file"
                      accept=".pptx,application/vnd.openxmlformats-officedocument.presentationml.presentation"
                      onChange={handlePptUpload}
                      disabled={pptLoading || exporting}
                    />
                  </div>

                  {pptLoading && (
                    <div className="live-status">
                      Reading PowerPoint slides...
                    </div>
                  )}

                  {pptFileName && !pptLoading && (
                    <div className="live-status success">
                      ✓ {pptFileName} • {scenes.length} slides imported
                    </div>
                  )}

                  <div className="live-field">
                    <label>Video Title</label>
                    <input
                      value={title}
                      onChange={e => setTitle(e.target.value)}
                      placeholder="Enter video title"
                    />
                  </div>

                  <div className="live-field">
                    <label>AI Voice Language</label>
                    <select
                      value={language}
                      onChange={e => {
                        setLanguage(e.target.value);
                        clearVideoPreview();
                        clearAudio();
                      }}
                    >
                      <option>English</option>
                      <option>Telugu</option>
                    </select>
                  </div>

                  <div className="live-subsection">
                    <h3>AI Voice Generation</h3>
                    <p className="live-muted">
                      Generate narration automatically using text extracted from your slides.
                    </p>

                    <button
                      className="live-btn live-primary"
                      style={{ width: "100%", marginTop: 12 }}
                      onClick={generateVoice}
                      disabled={
                        voiceLoading ||
                        !scenes.length ||
                        exporting
                      }
                    >
                      {voiceLoading
                        ? "Generating AI Voice..."
                        : "✦ Generate AI Voice"}
                    </button>

                    {audioUrl && (
                      <>
                        <div className="live-status success">
                          ✓ AI voice generated successfully.
                        </div>
                        <audio controls src={audioUrl} />
                      </>
                    )}
                  </div>

                  {scenes.length > 0 && (
                    <div className="live-subsection">
                      <h3>Presentation Details</h3>
                      <p className="live-muted">
                        {scenes.length} slides imported and ready for video creation.
                      </p>

                      <div className="live-preview-meta">
                        <span>PowerPoint</span>
                        <strong>{scenes.length} Slides</strong>
                      </div>

                      <div className="live-preview-meta">
                        <span>Voice Language</span>
                        <strong>{language}</strong>
                      </div>
                    </div>
                  )}

                  <div className="live-actions">
                    <button
                      className="live-btn live-secondary"
                      onClick={publishClass}
                      disabled={!scenes.length}
                    >
                      ▣ Publish Slides to Student Library
                    </button>
                  </div>
                </section>

                <section className="live-preview-panel">
                  <div className="live-section-title">
                    <div>
                      <h3>Video Preview</h3>
                      <p className="live-muted">
                        First create and review your WebM preview. Convert to MP4 only if approved.
                      </p>
                    </div>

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
                        <strong>Your Academy Video</strong>
                        <p>
                          Upload PPT, generate voice and create your preview.
                        </p>
                      </div>
                    )}
                  </div>

                  <div className="live-preview-meta">
                    <span>{title || "Untitled Mathematics Video"}</span>
                    <span>
                      {videoFormat
                        ? videoFormat.toUpperCase()
                        : "PREVIEW"}
                    </span>
                  </div>

                  <button
                    className="live-btn live-primary"
                    style={{
                      width: "100%",
                      marginTop: 16,
                      padding: 14
                    }}
                    onClick={createVideoPreview}
                    disabled={
                      exporting ||
                      !scenes.length ||
                      !audioUrl
                    }
                  >
                    {exporting
                      ? "Creating Preview..."
                      : "▶ Generate Video Preview"}
                  </button>

                  {exportStatus && (
                    <div className="live-status">
                      {exportStatus}

                      {(exporting || exportProgress > 0) && (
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

                  {videoPreviewUrl && (
                    <div className="live-actions">
                      {videoFormat === "webm" ? (
                        <button
                          className="live-btn live-primary"
                          style={{ flex: 1 }}
                          onClick={convertPreviewToMP4}
                          disabled={exporting}
                        >
                          {exporting
                            ? "Converting..."
                            : "✓ Preview OK — Convert to MP4"}
                        </button>
                      ) : (
                        <span className="live-tag">
                          MP4 READY
                        </span>
                      )}

                      <button
                        className="live-btn live-secondary"
                        onClick={downloadVideo}
                        disabled={exporting}
                      >
                        ↓ Download {videoFormat.toUpperCase()}
                      </button>

                      <button
                        className="live-btn live-secondary"
                        onClick={clearVideoPreview}
                        disabled={exporting}
                      >
                        Clear
                      </button>
                    </div>
                  )}

                  <div className="live-preview-meta">
                    <span>{scenes.length} Slides</span>
                    <span>{language} Voice</span>
                  </div>
                </section>
              </div>

              {scenes.length > 0 && (
                <section className="live-card" style={{ marginTop: 18 }}>
                  <div className="live-section-title">
                    <div>
                      <h3>Imported Slides</h3>
                      <p className="live-muted">
                        Preview of text extracted from your PowerPoint.
                      </p>
                    </div>

                    <span className="live-tag">
                      {scenes.length} SLIDES
                    </span>
                  </div>

                  <div className="live-slide-grid">
                    {scenes.map((scene, index) => (
                      <div className="live-slide" key={index}>
                        <div className="live-slide-number">
                          SLIDE {String(index + 1).padStart(2, "0")}
                        </div>

                        <strong>{scene.heading}</strong>
                        <p>{scene.boardText?.slice(0, 130)}</p>
                      </div>
                    ))}
                  </div>

                  <p className="live-muted" style={{ marginTop: 14 }}>
                    Current renderer extracts editable slide text and creates
                    an Academy-style board. Original PPT layouts, images,
                    charts and animations are not yet rendered in this version.
                  </p>
                </section>
              )}
            </>
          ) : (
            <section className="live-card">
              <div className="live-section-title">
                <div>
                  <h3>Student Library</h3>
                  <p className="live-muted">
                    Published PowerPoint lessons.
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
                  <p>Published slides will appear here.</p>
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
    if (!("speechSynthesis" in window) || !scene?.narration) {
      return;
    }

    window.speechSynthesis.cancel();

    const speech = new SpeechSynthesisUtterance(scene.narration);

    speech.lang = item.language === "Telugu" ? "te-IN" : "en-IN";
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
            {item.subject || "Mathematics"} • {item.duration || "PPT Video"}
          </p>
        </div>

        <span className="live-tag">{item.language}</span>
      </div>

      <span className="live-tag">
        {scenes.length} Slides
      </span>

      {scene && (
        <>
          <div className="live-board" style={{ marginTop: 14 }}>
            <small>PRAVEEN SIR MATHS ACADEMY</small>
            <h2>{scene.heading}</h2>
            <div className="live-board-content">
              {scene.boardText}
            </div>
          </div>

          <div style={{ marginTop: 14 }}>
            <strong style={{ fontSize: 12 }}>
              Slide Narration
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
