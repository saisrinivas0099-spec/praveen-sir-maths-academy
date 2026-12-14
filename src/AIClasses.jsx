import React, { useEffect, useMemo, useRef, useState } from "react";
import AIStudioExport from "./AIStudioExport.jsx";

const STORE_KEY = "psma_ai_teacher_lessons_v1";
const css = `
.ai-class{font-family:Inter,Arial,sans-serif;color:#172554;max-width:1500px;margin:auto}
.ai-class *{box-sizing:border-box}
.ai-hero{background:linear-gradient(120deg,#132b5c,#315ceb);color:#fff;border-radius:18px;padding:22px;margin-bottom:18px}
.ai-hero h2{margin:0 0 7px;font-size:23px}.ai-hero p{margin:0;color:#dbe7ff;font-size:12px;line-height:1.7}
.ai-grid{display:grid;grid-template-columns:minmax(280px,.8fr) minmax(0,1.2fr);gap:16px;align-items:start}
.ai-card{background:#fff;border:1px solid #e5eaf2;border-radius:15px;padding:18px;min-width:0;box-shadow:0 5px 20px #17255408}
.ai-card h3{margin:0 0 14px;font-size:15px}
.ai-field{margin-bottom:13px}.ai-field label{display:block;font-size:11px;font-weight:800;color:#64748b;margin-bottom:6px}
.ai-field input,.ai-field select{width:100%;padding:11px 12px;border:1px solid #dbe2ed;border-radius:9px;font:inherit;font-size:13px;color:#172554;background:#fff;outline:none}
.ai-field input:focus,.ai-field select:focus{border-color:#315ceb;box-shadow:0 0 0 3px #315ceb16}
.ai-btn{border:0;border-radius:9px;padding:11px 14px;font-size:11px;font-weight:800;cursor:pointer;background:#315ceb;color:#fff}
.ai-btn:disabled{opacity:.5;cursor:not-allowed}.ai-btn.alt{background:#edf3ff;color:#2455d6}.ai-btn.dark{background:#172e63}
.ai-actions{display:flex;gap:8px;flex-wrap:wrap;margin-top:12px}
.ai-note{font-size:11px;color:#64748b;line-height:1.7}
.ai-status{padding:11px 13px;background:#eff6ff;border:1px solid #bfdbfe;color:#1d4ed8;border-radius:9px;font-size:12px;margin:12px 0;overflow-wrap:anywhere}
.ai-status.error{background:#fef2f2;border-color:#fecaca;color:#b91c1c}.ai-status.success{background:#ecfdf3;border-color:#a7f3d0;color:#047857}
.ai-board{background:#073f43;color:#fff;border-radius:14px;padding:20px;min-height:340px;background-image:linear-gradient(#ffffff12 1px,transparent 1px),linear-gradient(90deg,#ffffff12 1px,transparent 1px);background-size:30px 30px}
.ai-board-brand{font-size:10px;font-weight:900;letter-spacing:1.6px;color:#f9df62}.ai-board h2{font-size:22px;margin:17px 0 20px;color:#fff}
.ai-board-line{font-size:clamp(15px,2vw,21px);line-height:1.8;padding:3px 0;white-space:pre-wrap;overflow-wrap:anywhere}
.ai-board-line.revealed{animation:aiWrite .75s cubic-bezier(.2,.7,.2,1) both;transform-origin:left center;text-shadow:0 0 12px #ffffff22}@keyframes aiWrite{from{opacity:0;clip-path:inset(0 100% 0 0);transform:translateX(8px)}to{opacity:1;clip-path:inset(0 0 0 0);transform:translateX(0)}}
.ai-board{position:relative;overflow:hidden}.ai-board:after{content:"";position:absolute;inset:0;pointer-events:none;background:linear-gradient(115deg,transparent 35%,#ffffff0c 50%,transparent 65%);transform:translateX(-100%);animation:aiSweep 8s ease-in-out infinite}@keyframes aiSweep{0%,65%{transform:translateX(-100%)}100%{transform:translateX(100%)}}
.ai-live-badge{display:inline-flex;align-items:center;gap:6px;background:#dcfce7;color:#166534;border-radius:20px;padding:5px 9px;font-size:10px;font-weight:800}.ai-live-dot{width:7px;height:7px;background:#16a34a;border-radius:50%;animation:aiPulse 1.3s infinite}@keyframes aiPulse{50%{opacity:.25;transform:scale(.7)}}
.ai-board-foot{display:flex;justify-content:space-between;gap:8px;color:#f9df62;font-size:10px;margin-top:24px}
.ai-progress{height:6px;background:#e8edf5;border-radius:10px;overflow:hidden;margin:12px 0}.ai-progress span{height:100%;display:block;background:#315ceb;transition:width .2s}
.ai-scene-list{display:flex;gap:7px;flex-wrap:wrap;margin:12px 0}
.ai-scene-pill{border:1px solid #dbe2ed;background:#fff;color:#475569;border-radius:30px;padding:7px 10px;font-size:10px;font-weight:800;cursor:pointer}
.ai-scene-pill.active{background:#edf3ff;border-color:#9bb8ff;color:#2455d6}
.ai-lesson-list{display:grid;gap:8px}.ai-saved{padding:12px;border:1px solid #e5eaf2;border-radius:10px;display:flex;justify-content:space-between;gap:10px;align-items:center}
.ai-saved strong{font-size:12px;display:block}.ai-saved small{font-size:10px;color:#94a3b8}
@media(max-width:900px){.ai-grid{grid-template-columns:1fr}}
@media(max-width:600px){.ai-class{padding:0 2px}.ai-card{padding:13px}.ai-hero{padding:17px}.ai-hero h2{font-size:20px}.ai-board{padding:15px;min-height:280px}.ai-actions .ai-btn{flex:1}}
`;

function readSaved() {
  try { return JSON.parse(localStorage.getItem(STORE_KEY) || "[]"); }
  catch { return []; }
}
function safeName(value) {
  return String(value || "maths-lesson").replace(/[^a-z0-9-_]+/gi, "-").replace(/^-+|-+$/g, "").slice(0, 70) || "maths-lesson";
}

export default function AIClasses() {
  const [exam, setExam] = useState("TG EAPCET");
  const [className, setClassName] = useState("Intermediate 2nd Year");
  const [chapter, setChapter] = useState("");
  const [topic, setTopic] = useState("");
  const [subtopic, setSubtopic] = useState("");
  const [duration, setDuration] = useState("15");
  const [language, setLanguage] = useState("Telugu + English");
  const [lesson, setLesson] = useState(null);
  const [provider, setProvider] = useState("");
  const [voiceUrls, setVoiceUrls] = useState([]);
  const [voiceLoading, setVoiceLoading] = useState(false);
  const [voiceProgress, setVoiceProgress] = useState(0);
  const [generating, setGenerating] = useState(false);
  const [message, setMessage] = useState("");
  const [messageType, setMessageType] = useState("");
  const [sceneIndex, setSceneIndex] = useState(0);
  const [visibleLines, setVisibleLines] = useState(0);
  const [saved, setSaved] = useState(readSaved);
  const [autoPlay, setAutoPlay] = useState(false);
  const audioRef = useRef(null);
  const playAllRef = useRef(false);

  const scenes = lesson?.scenes || [];
  const scene = scenes[sceneIndex];
  const currentAudio = voiceUrls[sceneIndex] || "";

  useEffect(() => () => {
    voiceUrls.forEach(url => { if (url?.startsWith("blob:")) URL.revokeObjectURL(url); });
  }, [voiceUrls]);

  function notify(text, type = "success") {
    setMessage(text);
    setMessageType(type);
  }

  async function generateLesson() {
    if (!chapter.trim() || !topic.trim()) {
      notify("Chapter and Topic రెండూ enter చేయండి.", "error");
      return;
    }
    setGenerating(true);
    setLesson(null);
    setVoiceUrls([]);
    setSceneIndex(0);
    setVisibleLines(0);
    notify("AI మీ కోసం classroom-style lesson తయారుచేస్తోంది...", "info");
    try {
      const response = await fetch("/api/ai-class", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ exam, className, chapter, topic, subtopic, duration, language })
      });
      const raw = await response.text();
      let data;
      try { data = JSON.parse(raw); }
      catch {
        const preview = raw.replace(/<[^>]*>/g, " ").replace(/\\s+/g, " ").trim().slice(0, 240);
        throw new Error(`AI server returned a non-JSON response (HTTP ${response.status}). ${preview || "Check Vercel Function Logs for /api/ai-class."}`);
      }
      if (!response.ok || !data.success) throw new Error(data.error || `Lesson generation failed (HTTP ${response.status}).`);
      setLesson({ title: data.title, description: data.description, scenes: data.scenes, exam, className, chapter, topic, subtopic, language, createdAt: new Date().toISOString() });
      setProvider(data.provider || "AI");
      notify("Lesson సిద్ధమైంది. ఇప్పుడు selected languageలో teacher voice generate చేయండి.", "success");
    } catch (error) {
      notify(error.message || "AI lesson generation failed.", "error");
    } finally {
      setGenerating(false);
    }
  }

  async function generateVoices() {
    if (!scenes.length) return;
    setVoiceLoading(true);
    setVoiceProgress(0);
    playAllRef.current = false;
    setAutoPlay(false);
    const newUrls = [];
    try {
      for (let i = 0; i < scenes.length; i += 1) {
        notify(`Natural ${language} teacher voice తయారవుతోంది... Scene ${i + 1} / ${scenes.length}`, "info");
        const response = await fetch("/api/ai-voice", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ text: scenes[i].narration, language })
        });
        if (!response.ok) {
          let reason = "ElevenLabs voice generation failed.";
          try {
            const raw = await response.text();
            try {
              const data = JSON.parse(raw);
              const detail = typeof data.error === "string"
                ? data.error
                : data.error?.message || data.detail || "";
              reason = [data.message, detail].filter(Boolean).join(": ") || reason;
            } catch {
              reason = raw.replace(/<[^>]*>/g, " ").replace(/\\s+/g, " ").trim().slice(0, 300) || reason;
            }
          } catch {}
          throw new Error(reason);
        }
        const blob = await response.blob();
        if (!blob.size) throw new Error(`Scene ${i + 1}: empty audio returned.`);
        newUrls.push(URL.createObjectURL(blob));
        setVoiceProgress(Math.round(((i + 1) / scenes.length) * 100));
      }
      setVoiceUrls(old => {
        old.forEach(url => { if (url?.startsWith("blob:")) URL.revokeObjectURL(url); });
        return newUrls;
      });
      setSceneIndex(0);
      setVisibleLines(0);
      notify(`అన్ని scenesకి ${language} teacher voice సిద్ధమైంది. Play Full Class నొక్కండి.`, "success");
    } catch (error) {
      newUrls.forEach(url => URL.revokeObjectURL(url));
      notify(error.message || "Voice generation failed. Check ElevenLabs settings.", "error");
    } finally {
      setVoiceLoading(false);
    }
  }

  function playScene(index, continueAll = false) {
    if (index < 0 || index >= scenes.length || !voiceUrls[index] || !audioRef.current) return;
    playAllRef.current = continueAll;
    setAutoPlay(continueAll);
    setSceneIndex(index);
    setVisibleLines(0);
    const audio = audioRef.current;
    audio.src = voiceUrls[index];
    audio.load();
    const play = () => audio.play().catch(() => notify("Audio play చేయడానికి మళ్లీ Play నొక్కండి.", "error"));
    audio.oncanplay = play;
  }

  function onAudioTime() {
    const audio = audioRef.current;
    if (!audio || !scene) return;
    const durationValue = Number.isFinite(audio.duration) && audio.duration > 0 ? audio.duration : 1;
    const fraction = Math.min(1, audio.currentTime / durationValue);
    setVisibleLines(Math.min(scene.boardText.length, Math.max(1, Math.ceil(fraction * scene.boardText.length))));
  }

  function onAudioEnded() {
    if (playAllRef.current && sceneIndex < scenes.length - 1) {
      playScene(sceneIndex + 1, true);
    } else {
      playAllRef.current = false;
      setAutoPlay(false);
    }
  }

  function saveLesson() {
    if (!lesson) return;
    const item = { ...lesson, id: Date.now() };
    const updated = [item, ...readSaved()].slice(0, 50);
    localStorage.setItem(STORE_KEY, JSON.stringify(updated));
    setSaved(updated);
    notify("Lesson ఈ browserలో save అయింది. Voice files మాత్రం sessionలో మాత్రమే ఉంటాయి.", "success");
  }

  function openSaved(item) {
    setLesson(item);
    setExam(item.exam || "TG EAPCET");
    setClassName(item.className || "Intermediate 2nd Year");
    setChapter(item.chapter || "");
    setTopic(item.topic || "");
    setSubtopic(item.subtopic || "");
    setLanguage(item.language || "Telugu + English");
    setVoiceUrls([]);
    setSceneIndex(0);
    setVisibleLines(0);
    notify("Saved lesson loaded. Voice కావాలంటే మళ్లీ Generate Telugu Voice నొక్కండి.", "info");
  }

  function deleteSaved(id) {
    const updated = readSaved().filter(item => item.id !== id);
    localStorage.setItem(STORE_KEY, JSON.stringify(updated));
    setSaved(updated);
  }

  function downloadScript() {
    if (!lesson) return;
    const text = [
      lesson.title,
      lesson.description,
      ...lesson.scenes.flatMap((s, i) => [`\nSCENE ${i + 1}: ${s.heading}`, "TEACHER:", s.narration, "DIGITAL BOARD:", ...s.boardText])
    ].join("\n");
    const url = URL.createObjectURL(new Blob([text], { type: "text/plain;charset=utf-8" }));
    const a = document.createElement("a");
    a.href = url;
    a.download = safeName(lesson.title) + "-lesson-script.txt";
    a.click();
    URL.revokeObjectURL(url);
  }

  return (
    <div className="ai-class">
      <style>{css}</style>
      <section className="ai-hero">
        <h2>✦ AI Maths Classroom</h2>
        <p>Select Telugu, English or Hindi teaching. Animated digital-board writing, scene transitions, worked examples and natural teacher narration synchronized scene by scene.</p>
      </section>

      <div className="ai-grid">
        <section className="ai-card">
          <h3>Build a New Class</h3>
          <div className="ai-field"><label>Exam</label><select value={exam} onChange={e => setExam(e.target.value)}><option>TG EAPCET</option><option>AP EAPCET</option><option>JEE Main</option><option>JEE Advanced</option><option>TG IPE</option><option>AP IPE</option><option>General Mathematics</option></select></div>
          <div className="ai-field"><label>Class / Batch</label><select value={className} onChange={e => setClassName(e.target.value)}><option>Intermediate 1st Year</option><option>Intermediate 2nd Year</option><option>Class 9</option><option>Class 10</option><option>JEE Foundation</option><option>JEE Main</option><option>JEE Advanced</option></select></div>
          <div className="ai-field"><label>Teaching Language</label><select value={language} onChange={e => setLanguage(e.target.value)}><option>Telugu + English</option><option>Telugu</option><option>English</option><option>Hindi + English</option><option>Hindi</option></select></div>
          <div className="ai-field"><label>Chapter</label><input value={chapter} onChange={e => setChapter(e.target.value)} placeholder="e.g. Applications of Derivatives"/></div>
          <div className="ai-field"><label>Topic</label><input value={topic} onChange={e => setTopic(e.target.value)} placeholder="e.g. Increasing and Decreasing Functions"/></div>
          <div className="ai-field"><label>Subtopic (optional)</label><input value={subtopic} onChange={e => setSubtopic(e.target.value)} placeholder="e.g. First derivative test"/></div>
          <div className="ai-field"><label>Target Duration</label><select value={duration} onChange={e => setDuration(e.target.value)}><option value="10">10 minutes</option><option value="15">15 minutes</option><option value="20">20 minutes</option><option value="30">30 minutes</option><option value="45">45 minutes</option></select></div>
          <button className="ai-btn" style={{width:"100%"}} onClick={generateLesson} disabled={generating}>{generating ? "Preparing your lesson..." : "✦ Generate Teacher-style Lesson"}</button>
          <p className="ai-note" style={{marginTop:10}}>AI lesson uses your configured Gemini key, with Groq fallback when available. Keep provider keys only in Vercel Environment Variables.</p>
          {message && <div className={"ai-status " + (messageType === "error" ? "error" : messageType === "success" ? "success" : "")}>{message}</div>}
          {lesson && <div className="ai-actions"><button className="ai-btn alt" onClick={generateVoices} disabled={voiceLoading}>{voiceLoading ? `Generating Voice ${voiceProgress}%` : "🔊 Generate Natural Teacher Voice"}</button><button className="ai-btn alt" onClick={saveLesson}>Save Lesson</button><button className="ai-btn alt" onClick={downloadScript}>Download Script</button></div>}
          {voiceLoading && <div className="ai-progress"><span style={{width:voiceProgress+"%"}}/></div>}
        </section>

        <section className="ai-card">
          <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",gap:8,flexWrap:"wrap",marginBottom:12}}>
            <h3 style={{margin:0}}>Live Digital Board</h3>
            <span className="ai-note">{lesson ? provider + " lesson" : "Waiting for lesson"}</span>
          </div>
          <div className="ai-board">
            <div className="ai-board-brand">PRAVEEN SIR MATHS ACADEMY</div>
            {voiceUrls.length > 0 && <div style={{marginTop:10}} className="ai-live-badge"><span className="ai-live-dot"/> ANIMATED CLASS • {language.toUpperCase()}</div>}
            <h2>{scene?.heading || "Your Mathematics Lesson"}</h2>
            {scene ? scene.boardText.slice(0, visibleLines).map((line, index) => <div className="ai-board-line revealed" key={sceneIndex+"-"+index}>{line}</div>) : <p className="ai-note" style={{color:"#d1e7e8"}}>Generate a lesson to see the teacher's board writing here.</p>}
            <div className="ai-board-foot"><span>STEP-BY-STEP TEACHING</span><span>{scene ? `SCENE ${sceneIndex+1} / ${scenes.length}` : "READY"}</span></div>
          </div>
          {lesson && <>
            <div className="ai-scene-list">{scenes.map((s,i)=><button key={i} className={"ai-scene-pill "+(i===sceneIndex?"active":"")} onClick={()=>{playAllRef.current=false;setAutoPlay(false);setSceneIndex(i);setVisibleLines(0);if(voiceUrls[i])playScene(i,false);}}>{i+1}. {s.heading}</button>)}</div>
            <div className="ai-actions">
              <button className="ai-btn dark" disabled={!voiceUrls.length} onClick={()=>playScene(0,true)}>▶ Play Full Class</button>
              <button className="ai-btn alt" disabled={!voiceUrls[sceneIndex]} onClick={()=>playScene(sceneIndex,false)}>▶ Play This Scene</button>
              <button className="ai-btn alt" disabled={sceneIndex===0} onClick={()=>{setSceneIndex(v=>v-1);setVisibleLines(0);}}>← Previous</button>
              <button className="ai-btn alt" disabled={sceneIndex>=scenes.length-1} onClick={()=>{setSceneIndex(v=>v+1);setVisibleLines(0);}}>Next →</button>
            </div>
            <audio ref={audioRef} controls onTimeUpdate={onAudioTime} onEnded={onAudioEnded} style={{width:"100%",marginTop:12}} />
            <p className="ai-note">{voiceUrls.length ? "Natural voice is ready. Board lines reveal progressively while the narration plays." : "Generate voice to activate synchronized narration and animated board playback."}</p>
            <AIStudioExport lesson={lesson} voiceUrls={voiceUrls} onMessage={notify} />
          </>}
        </section>
      </div>

      {lesson && <section className="ai-card" style={{marginTop:16}}>
        <h3>Teacher's Lesson Script</h3>
        {scenes.map((s,i)=><details key={i} style={{borderTop:"1px solid #edf0f5",padding:"12px 0"}} open={i===0}>
          <summary style={{fontSize:12,fontWeight:800,cursor:"pointer"}}>Scene {i+1}: {s.heading}</summary>
          <p style={{fontSize:13,lineHeight:1.9,whiteSpace:"pre-wrap",color:"#475569"}}>{s.narration}</p>
          <div style={{background:"#f8fafc",padding:12,borderRadius:8,fontSize:12,lineHeight:1.8,whiteSpace:"pre-wrap"}}>{s.boardText.join("\n")}</div>
        </details>)}
      </section>}

      <section className="ai-card" style={{marginTop:16}}>
        <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",gap:8}}><h3 style={{margin:0}}>Saved Lessons</h3><span className="ai-note">{saved.length} saved in this browser</span></div>
        {saved.length ? <div className="ai-lesson-list" style={{marginTop:12}}>{saved.map(item=><div className="ai-saved" key={item.id}><div><strong>{item.title}</strong><small>{item.exam} • {item.chapter} • {item.scenes?.length || 0} scenes</small></div><div className="ai-actions" style={{margin:0}}><button className="ai-btn alt" onClick={()=>openSaved(item)}>Open</button><button className="ai-btn alt" onClick={()=>deleteSaved(item.id)}>Delete</button></div></div>)}</div> : <p className="ai-note">Generated lessons can be saved here for reuse.</p>}
      </section>
    </div>
  );
}
