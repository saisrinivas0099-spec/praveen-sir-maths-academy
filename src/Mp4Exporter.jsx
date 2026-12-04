
import React, { useRef, useState } from "react";
import { FFmpeg } from "@ffmpeg/ffmpeg";
import { toBlobURL } from "@ffmpeg/util";

export default function Mp4Exporter({
  scenes = [],
  title = "",
  topic = "",
  className = "",
  subject = "Mathematics",
  audioUrl = ""
}) {
  const ffmpegRef = useRef(null);
  const [loading, setLoading] = useState(false);
  const [status, setStatus] = useState("");
  const [downloadUrl, setDownloadUrl] = useState("");

  async function getFFmpeg() {
    if (ffmpegRef.current) return ffmpegRef.current;

    setStatus("Loading MP4 converter...");

    const ffmpeg = new FFmpeg();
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

  function drawScene(ctx, scene, index, total) {
    const W = 1280;
    const H = 720;

    ctx.fillStyle = "#101b35";
    ctx.fillRect(0, 0, W, H);

    ctx.strokeStyle = "rgba(255,255,255,0.06)";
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
    ctx.font = "bold 22px Arial";
    ctx.fillText("PRAVEEN SIR MATHS ACADEMY", 70, 65);

    ctx.fillStyle = "#facc15";
    ctx.font = "bold 42px Arial";
    ctx.fillText(
      String(scene.heading || "Mathematics").slice(0, 45),
      70,
      145
    );

    ctx.fillStyle = "#ffffff";
    ctx.font = "30px Arial";

    const text = String(scene.boardText || scene.narration || "");
    const words = text.split(/\s+/);
    const lines = [];
    let line = "";

    for (const word of words) {
      const test = line ? `${line} ${word}` : word;

      if (ctx.measureText(test).width > 1120 && line) {
        lines.push(line);
        line = word;
      } else {
        line = test;
      }
    }

    if (line) lines.push(line);

    let y = 235;
    lines.slice(0, 10).forEach(item => {
      ctx.fillText(item, 80, y);
      y += 52;
    });

    ctx.fillStyle = "#94a3b8";
    ctx.font = "18px Arial";
    ctx.fillText(`${className} • ${subject}`, 70, 655);
    ctx.fillText(`Scene ${index + 1} / ${total}`, 1080, 655);
  }

  async function createMP4() {
    if (!scenes.length) {
      setStatus("Please create a lesson first.");
      return;
    }

    if (
      typeof MediaRecorder === "undefined" ||
      !HTMLCanvasElement.prototype.captureStream
    ) {
      setStatus("Please use the latest desktop Chrome browser.");
      return;
    }

    setLoading(true);
    setStatus("Preparing video...");

    let recorder;
    let stream;
    let audioElement;

    try {
      const canvas = document.createElement("canvas");
      canvas.width = 1280;
      canvas.height = 720;

      const ctx = canvas.getContext("2d");
      if (!ctx) throw new Error("Canvas not supported.");

      const weights = scenes.map(scene =>
        Math.max(
          4,
          (String(scene.narration || "")
            .trim()
            .split(/\s+/)
            .filter(Boolean).length / 2.4)
        )
      );

      const totalWeight = weights.reduce((a, b) => a + b, 0);

      if (audioUrl) {
        audioElement = new Audio(audioUrl);
        audioElement.preload = "auto";

        await new Promise((resolve, reject) => {
          audioElement.onloadedmetadata = resolve;
          audioElement.onerror = () =>
            reject(new Error("Could not load voice audio."));
          audioElement.load();
        });
      }

      const totalDuration =
        audioElement && Number.isFinite(audioElement.duration)
          ? audioElement.duration
          : totalWeight;

      const durations = weights.map(
        weight => (totalDuration * weight) / totalWeight
      );

      stream = canvas.captureStream(30);

      if (audioElement && audioElement.captureStream) {
        const audioStream = audioElement.captureStream();
        audioStream.getAudioTracks().forEach(track =>
          stream.addTrack(track)
        );
      }

      const mime = MediaRecorder.isTypeSupported(
        "video/webm;codecs=vp9"
      )
        ? "video/webm;codecs=vp9"
        : "video/webm";

      const chunks = [];

      recorder = new MediaRecorder(stream, {
        mimeType: mime,
        videoBitsPerSecond: 4500000
      });

      const finished = new Promise((resolve, reject) => {
        recorder.ondataavailable = event => {
          if (event.data.size) chunks.push(event.data);
        };
        recorder.onerror = () =>
          reject(new Error("Video recording failed."));
        recorder.onstop = () =>
          resolve(new Blob(chunks, { type: "video/webm" }));
      });

      recorder.start(1000);

      if (audioElement) await audioElement.play();

      const started = performance.now();
      let sceneIndex = 0;
      let sceneStart = 0;

      await new Promise(resolve => {
        function render(now) {
          const elapsed = (now - started) / 1000;

          while (
            sceneIndex < durations.length - 1 &&
            elapsed >= sceneStart + durations[sceneIndex]
          ) {
            sceneStart += durations[sceneIndex];
            sceneIndex++;
          }

          drawScene(
            ctx,
            scenes[sceneIndex],
            sceneIndex,
            scenes.length
          );

          setStatus(
            `Recording scene ${sceneIndex + 1} of ${scenes.length}...`
          );

          if (elapsed < totalDuration) {
            requestAnimationFrame(render);
          } else {
            resolve();
          }
        }

        requestAnimationFrame(render);
      });

      if (audioElement) audioElement.pause();

      recorder.stop();

      const webmBlob = await finished;

      if (!webmBlob.size) {
        throw new Error("Video recording is empty.");
      }

      setStatus("Converting video to MP4...");

      const ffmpeg = await getFFmpeg();

      await ffmpeg.writeFile(
        "input.webm",
        new Uint8Array(await webmBlob.arrayBuffer())
      );

      const hasAudio = stream.getAudioTracks().length > 0;

      const args = [
        "-i", "input.webm",
        "-c:v", "libx264",
        "-preset", "ultrafast",
        "-crf", "27",
        "-pix_fmt", "yuv420p"
      ];

      if (hasAudio) {
        args.push("-c:a", "aac", "-b:a", "128k", "-shortest");
      } else {
        args.push("-an");
      }

      args.push(
        "-movflags", "+faststart",
        "output.mp4"
      );

      await ffmpeg.exec(args);

      const output = await ffmpeg.readFile("output.mp4");

      const blob = new Blob([output], {
        type: "video/mp4"
      });

      if (!blob.size) {
        throw new Error("MP4 conversion failed.");
      }

      const url = URL.createObjectURL(blob);

      if (downloadUrl) URL.revokeObjectURL(downloadUrl);
      setDownloadUrl(url);

      const link = document.createElement("a");
      link.href = url;
      link.download =
        `${(title || topic || "maths-class")
          .replace(/[^a-z0-9-_]+/gi, "-")}.mp4`;

      document.body.appendChild(link);
      link.click();
      link.remove();

      setStatus("MP4 created successfully. Download started!");

      try {
        await ffmpeg.deleteFile("input.webm");
        await ffmpeg.deleteFile("output.mp4");
      } catch {}
    } catch (error) {
      console.error(error);
      setStatus(error.message || "MP4 export failed.");
    } finally {
      if (recorder && recorder.state !== "inactive") {
        try {
          recorder.stop();
        } catch {}
      }

      if (stream) {
        stream.getTracks().forEach(track => track.stop());
      }

      if (audioElement) {
        audioElement.pause();
        audioElement.src = "";
      }

      setLoading(false);
    }
  }

  return (
    <div
      style={{
        marginTop: 18,
        padding: 20,
        border: "1px solid #dbeafe",
        borderRadius: 15,
        background: "#f8fbff"
      }}
    >
      <h3 style={{ color: "#172554", marginTop: 0 }}>
        🎬 Download Mathematics Class
      </h3>

      <p style={{ color: "#64748b", fontSize: 13, lineHeight: 1.6 }}>
        Export your lesson as a 720p MP4 video.
        Generated AI voice will be included when browser audio capture is supported.
      </p>

      <button
        onClick={createMP4}
        disabled={loading}
        style={{
          background: loading ? "#94a3b8" : "#1d4ed8",
          color: "white",
          border: 0,
          padding: "12px 20px",
          borderRadius: 9,
          fontWeight: 700,
          cursor: loading ? "not-allowed" : "pointer"
        }}
      >
        {loading ? "Creating MP4..." : "⬇ Download MP4"}
      </button>

      {downloadUrl && (
        <a
          href={downloadUrl}
          download="maths-class.mp4"
          style={{
            marginLeft: 10,
            color: "#1d4ed8",
            fontWeight: 700
          }}
        >
          Download Again
        </a>
      )}

      {status && (
        <p style={{ color: "#334155", fontSize: 12, marginBottom: 0 }}>
          {status}
        </p>
      )}

      <p style={{ color: "#64748b", fontSize: 11 }}>
        First export requires downloading the video converter (around 30 MB).
      </p>
    </div>
  );
}
