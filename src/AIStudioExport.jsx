import React, { useRef, useState } from "react";
import { FFmpeg } from "@ffmpeg/ffmpeg";
import { toBlobURL } from "@ffmpeg/util";

const wait = ms => new Promise(resolve => setTimeout(resolve, ms));

function drawBoard(ctx, canvas, scene, progress, sceneNumber, totalScenes) {
  const w = canvas.width, h = canvas.height;
  ctx.fillStyle = "#073f43";
  ctx.fillRect(0, 0, w, h);
  ctx.strokeStyle = "rgba(255,255,255,.07)";
  ctx.lineWidth = 1;
  for (let x = 0; x < w; x += 42) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, h); ctx.stroke(); }
  for (let y = 0; y < h; y += 42) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(w, y); ctx.stroke(); }
  ctx.fillStyle = "#f9df62";
  ctx.font = "bold 22px Arial";
  ctx.fillText("PRAVEEN SIR MATHS ACADEMY", 54, 58);
  ctx.fillStyle = "#ffffff";
  ctx.font = "bold 34px Arial";
  ctx.fillText(String(scene.heading || "").slice(0, 52), 54, 118);
  const lines = scene.boardText || [];
  const shown = progress * lines.length;
  const fullLines = Math.floor(shown);
  const partial = Math.min(1, shown - fullLines);
  const lineHeight = Math.min(58, (h - 220) / Math.max(1, Math.min(lines.length, 8)));
  ctx.font = "30px 'Comic Sans MS', 'Segoe Print', cursive";
  ctx.fillStyle = "#fff";
  ctx.strokeStyle = "#fff";
  ctx.lineWidth = 2;
  let cursor = { x: 64, y: 180 };
  const maxLines = Math.min(lines.length, 9);
  for (let i = 0; i < maxLines; i++) {
    const y = 184 + i * lineHeight;
    const text = String(lines[i] || "");
    const chars = i < fullLines ? text.length : i === fullLines ? Math.floor(text.length * partial) : 0;
    if (chars > 0) {
      const visible = text.slice(0, chars);
      ctx.fillText(visible, 64, y);
      const width = ctx.measureText(visible).width;
      cursor = { x: 64 + width + 5, y: y - 8 };
    }
    if (i === fullLines && chars < text.length) break;
  }
  if (progress < 1) {
    ctx.beginPath();
    ctx.arc(cursor.x, cursor.y, 7, 0, Math.PI * 2);
    ctx.fillStyle = "#f9df62";
    ctx.fill();
    ctx.strokeStyle = "#fff";
    ctx.stroke();
  }
  ctx.fillStyle = "#f9df62";
  ctx.font = "bold 17px Arial";
  ctx.fillText(`SCENE ${sceneNumber} / ${totalScenes}`, w - 210, h - 38);
  ctx.fillStyle = "rgba(255,255,255,.8)";
  ctx.font = "16px Arial";
  ctx.fillText("STEP-BY-STEP MATHEMATICS", 54, h - 38);
}

export default function AIStudioExport({ lesson, voiceUrls, onMessage }) {
  const [exporting, setExporting] = useState(false);
  const [progress, setProgress] = useState(0);
  const [stage, setStage] = useState("");
  const cancelRef = useRef(false);

  async function exportMp4() {
    if (!lesson?.scenes?.length || voiceUrls.length !== lesson.scenes.length) {
      onMessage?.("ముందుగా అన్ని scenesకి voice generate చేయండి.", "error");
      return;
    }
    if (!window.MediaRecorder || !HTMLCanvasElement.prototype.captureStream) {
      onMessage?.("ఈ browserలో video recording support లేదు. Latest Chrome ఉపయోగించండి.", "error");
      return;
    }
    setExporting(true); setProgress(0); setStage("Preparing digital board...");
    cancelRef.current = false;
    let audio;
    let audioContext;
    let recorder;
    let stream;
    let chunks = [];
    let ffmpeg;
    try {
      const canvas = document.createElement("canvas");
      canvas.width = 1280; canvas.height = 720;
      const ctx = canvas.getContext("2d");
      const canvasStream = canvas.captureStream(30);
      audio = new Audio();
      audio.crossOrigin = "anonymous";
      audioContext = new AudioContext();
      const source = audioContext.createMediaElementSource(audio);
      const destination = audioContext.createMediaStreamDestination();
      source.connect(destination);
      source.connect(audioContext.destination);
      stream = new MediaStream([...canvasStream.getVideoTracks(), ...destination.stream.getAudioTracks()]);
      const mime = ["video/webm;codecs=vp9,opus", "video/webm;codecs=vp8,opus", "video/webm"].find(type => MediaRecorder.isTypeSupported(type));
      if (!mime) throw new Error("WebM recording is not supported in this browser.");
      recorder = new MediaRecorder(stream, { mimeType: mime, videoBitsPerSecond: 5000000 });
      recorder.ondataavailable = event => { if (event.data?.size) chunks.push(event.data); };
      const stopped = new Promise((resolve, reject) => {
        recorder.onstop = resolve;
        recorder.onerror = () => reject(new Error("Browser video recording failed."));
      });
      recorder.start(1000);
      await audioContext.resume();
      for (let i = 0; i < lesson.scenes.length; i++) {
        if (cancelRef.current) throw new Error("Video export cancelled.");
        const scene = lesson.scenes[i];
        setStage(`Recording scene ${i + 1} of ${lesson.scenes.length}...`);
        audio.src = voiceUrls[i];
        audio.load();
        await new Promise((resolve, reject) => {
          audio.onloadedmetadata = resolve;
          audio.onerror = () => reject(new Error(`Could not load audio for scene ${i + 1}.`));
        });
        const duration = Number.isFinite(audio.duration) && audio.duration > 0 ? audio.duration : 10;
        await new Promise((resolve, reject) => {
          let raf = 0;
          const draw = () => {
            if (cancelRef.current) { cancelAnimationFrame(raf); reject(new Error("Video export cancelled.")); return; }
            const fraction = Math.min(1, audio.currentTime / duration);
            drawBoard(ctx, canvas, scene, fraction, i + 1, lesson.scenes.length);
            setProgress(Math.round(((i + fraction) / lesson.scenes.length) * 72));
            if (audio.ended) { drawBoard(ctx, canvas, scene, 1, i + 1, lesson.scenes.length); resolve(); return; }
            raf = requestAnimationFrame(draw);
          };
          audio.onended = () => { drawBoard(ctx, canvas, scene, 1, i + 1, lesson.scenes.length); resolve(); };
          audio.play().then(() => { draw(); }).catch(reject);
        });
        audio.pause();
      }
      recorder.stop();
      await stopped;
      setStage("Converting video to MP4...");
      setProgress(75);
      const webmBlob = new Blob(chunks, { type: "video/webm" });
      if (!webmBlob.size) throw new Error("Recorded video is empty.");
      ffmpeg = new FFmpeg();
      ffmpeg.on("progress", ({ progress: p }) => setProgress(75 + Math.min(24, Math.round((p || 0) * 24))));
      const base = "https://unpkg.com/@ffmpeg/core@0.12.6/dist/umd";
      await ffmpeg.load({
        coreURL: await toBlobURL(base + "/ffmpeg-core.js", "text/javascript"),
        wasmURL: await toBlobURL(base + "/ffmpeg-core.wasm", "application/wasm")
      });
      await ffmpeg.writeFile("lesson.webm", new Uint8Array(await webmBlob.arrayBuffer()));
      await ffmpeg.exec(["-i", "lesson.webm", "-c:v", "mpeg4", "-q:v", "4", "-c:a", "aac", "-b:a", "128k", "-pix_fmt", "yuv420p", "-movflags", "+faststart", "lesson.mp4"]);
      const output = await ffmpeg.readFile("lesson.mp4");
      const mp4 = new Blob([output.buffer], { type: "video/mp4" });
      if (!mp4.size) throw new Error("MP4 conversion produced an empty file.");
      const url = URL.createObjectURL(mp4);
      const link = document.createElement("a");
      link.href = url;
      link.download = (String(lesson.title || "maths-lesson").replace(/[^a-z0-9-_]+/gi, "-").slice(0, 60) || "maths-lesson") + ".mp4";
      document.body.appendChild(link); link.click(); link.remove();
      setTimeout(() => URL.revokeObjectURL(url), 60000);
      setProgress(100); setStage("MP4 ready — download started.");
      onMessage?.("MP4 video తయారైంది. Download ప్రారంభమైంది.", "success");
    } catch (error) {
      onMessage?.(error.message || "MP4 export failed.", "error");
      setStage("Export failed.");
    } finally {
      try { if (recorder && recorder.state !== "inactive") recorder.stop(); } catch {}
      try { audio?.pause(); } catch {}
      try { stream?.getTracks().forEach(track => track.stop()); } catch {}
      try { await audioContext?.close(); } catch {}
      try { ffmpeg?.terminate(); } catch {}
      setExporting(false);
    }
  }

  return (
    <section style={{ marginTop: 14, padding: 14, border: "1px solid #dbeafe", borderRadius: 12, background: "#f8fbff" }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 10, flexWrap: "wrap" }}>
        <div>
          <strong style={{ display: "block", fontSize: 13, color: "#172554" }}>Handwriting-style MP4 Studio</strong>
          <span style={{ fontSize: 11, color: "#64748b" }}>Animated board writing + synchronized teacher narration</span>
        </div>
        <button type="button" onClick={exportMp4} disabled={exporting || !lesson || voiceUrls.length !== lesson?.scenes?.length} style={{ border: 0, borderRadius: 9, padding: "11px 14px", background: exporting ? "#94a3b8" : "#172e63", color: "#fff", fontWeight: 800, cursor: exporting ? "wait" : "pointer" }}>
          {exporting ? "Rendering video..." : "Create & Download MP4"}
        </button>
      </div>
      {exporting && <div style={{ marginTop: 12 }}>
        <div style={{ height: 7, background: "#e2e8f0", borderRadius: 8, overflow: "hidden" }}><div style={{ height: "100%", width: progress + "%", background: "#315ceb", transition: "width .2s" }} /></div>
        <div style={{ fontSize: 11, color: "#475569", marginTop: 7 }}>{stage} {progress}%</div>
      </div>}
      {!exporting && stage && <p style={{ fontSize: 11, color: "#475569", margin: "9px 0 0" }}>{stage}</p>}
      <p style={{ fontSize: 10, color: "#64748b", lineHeight: 1.6, margin: "10px 0 0" }}>Export runs in this browser. Keep this tab open until the MP4 download starts. First export downloads the video encoder files.</p>
    </section>
  );
}
