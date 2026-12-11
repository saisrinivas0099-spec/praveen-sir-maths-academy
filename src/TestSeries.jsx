import React, { useEffect, useMemo, useState } from "react";

const STORE_KEY = "praveen_maths_test_series_v1";
const seed = [
  { id: "ap-eapcet", title: "AP EAPCET Mathematics", exam: "AP EAPCET", description: "Chapter-wise tests and full-length mock tests.", tests: [] },
  { id: "tg-eapcet", title: "TG EAPCET Mathematics", exam: "TG EAPCET", description: "Complete Mathematics practice test series.", tests: [] },
  { id: "jee", title: "JEE Main Mathematics — Chapter-wise Test Series", exam: "JEE Main", description: "Chapter-wise JEE Main Mathematics practice tests with timed attempts, negative marking and instant analysis.", chapters: ["Sets, Relations and Functions","Complex Numbers and Quadratic Equations","Matrices and Determinants","Permutations and Combinations","Binomial Theorem","Sequence and Series","Trigonometric Functions","Limits, Continuity and Differentiability","Integral Calculus","Differential Equations","Coordinate Geometry","Three Dimensional Geometry","Vector Algebra","Statistics and Probability"], tests: [] }
];
const demoQuestions = [
  { id: "q1", question: "If f(x) = x², then f'(x) is", options: ["x", "2x", "x²", "2"], answer: 1, explanation: "Using the power rule, d(x²)/dx = 2x." },
  { id: "q2", question: "The value of sin²θ + cos²θ is", options: ["0", "2", "1", "-1"], answer: 2, explanation: "This is the fundamental trigonometric identity." },
  { id: "q3", question: "The derivative of sin x is", options: ["cos x", "-cos x", "sin x", "-sin x"], answer: 0, explanation: "d(sin x)/dx = cos x." }
];
const uid = () => "id-" + Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
const readStore = () => {
  try {
    const saved = JSON.parse(localStorage.getItem(STORE_KEY));
    return Array.isArray(saved) && saved.length ? saved.map(item => item.id === "jee" ? { ...seed.find(x => x.id === "jee"), ...item, title: "JEE Main Mathematics — Chapter-wise Test Series", chapters: seed.find(x => x.id === "jee").chapters } : item) : seed;
  } catch { return seed; }
};
const fmt = (n) => String(n).padStart(2, "0");

export default function TestSeries() {
  const [series, setSeries] = useState(readStore);
  const [view, setView] = useState("student");
  const [activeSeries, setActiveSeries] = useState(null);
  const [activeTest, setActiveTest] = useState(null);
  const [answers, setAnswers] = useState({});
  const [current, setCurrent] = useState(0);
  const [secondsLeft, setSecondsLeft] = useState(0);
  const [result, setResult] = useState(null);
  const [history, setHistory] = useState(() => {
    try { return JSON.parse(localStorage.getItem(STORE_KEY + "_results")) || []; } catch { return []; }
  });
  const [seriesForm, setSeriesForm] = useState({ title: "", exam: "JEE Main", description: "" });
  const [testForm, setTestForm] = useState({ seriesId: "jee", title: "", chapter: "", duration: 30, marks: 1, negative: 0, questions: 10, instructions: "Choose the correct option for each question." });
  const [qForm, setQForm] = useState({ question: "", options: ["", "", "", ""], answer: 0, explanation: "" });
  const [draftQuestions, setDraftQuestions] = useState([]);
  const [notice, setNotice] = useState("");
  const [adminPin, setAdminPin] = useState("");
  const [cloudStatus, setCloudStatus] = useState("Connecting to shared database…");

  useEffect(() => { localStorage.setItem(STORE_KEY, JSON.stringify(series)); }, [series]);
  useEffect(() => {
    let alive = true;
    fetch("/api/test-series", { cache: "no-store" }).then(r => r.json()).then(data => {
      if (!alive) return;
      if (Array.isArray(data.series) && data.series.length) setSeries(data.series);
      setCloudStatus(data.configured ? "Shared cloud database connected" : "Cloud database setup required");
    }).catch(() => { if (alive) setCloudStatus("Cloud unavailable — showing this device’s saved copy"); });
    return () => { alive = false; };
  }, []);
  async function pushCloud(nextSeries) {
    if (!adminPin.trim()) { setNotice("Enter the Admin PIN to save changes to the shared cloud."); return; }
    setCloudStatus("Saving to shared cloud…");
    try {
      const response = await fetch("/api/test-series", { method: "POST", headers: { "Content-Type": "application/json", "x-admin-pin": adminPin }, body: JSON.stringify({ series: nextSeries }) });
      const data = await response.json();
      if (!response.ok || !data.success) throw new Error(data.error || "Cloud save failed.");
      setCloudStatus("Saved to shared cloud");
    } catch (error) { setCloudStatus("Cloud save failed"); setNotice(error.message); }
  }
  useEffect(() => { localStorage.setItem(STORE_KEY + "_results", JSON.stringify(history)); }, [history]);
  useEffect(() => {
    if (!activeTest || result) return;
    if (secondsLeft <= 0) { finishTest(true); return; }
    const timer = setTimeout(() => setSecondsLeft(s => Math.max(0, s - 1)), 1000);
    return () => clearTimeout(timer);
  }, [activeTest, result, secondsLeft, answers]);

  const allTests = useMemo(() => series.flatMap(s => (s.tests || []).map(t => ({ ...t, seriesId: s.id, seriesTitle: s.title, exam: s.exam }))), [series]);
  const publishedTests = allTests.filter(t => t.status === "published");
  const totalQuestions = allTests.reduce((n, t) => n + (t.questions || []).length, 0);

  function updateSeries(id, updater) {
    const next = series.map(s => s.id === id ? updater(s) : s);
    setSeries(next);
    pushCloud(next);
  }
  function addSeries(e) {
    e.preventDefault();
    if (!seriesForm.title.trim()) return;
    if (!adminPin.trim()) { setNotice("Enter the Admin PIN before creating a series."); return; }
    const item = { id: uid(), ...seriesForm, tests: [] };
    const next = [...series, item];
    setSeries(next);
    pushCloud(next);
    setSeriesForm({ title: "", exam: "JEE Main", description: "" });
    setNotice("Test series created.");
  }
  function addQuestion(e) {
    e.preventDefault();
    if (!qForm.question.trim() || qForm.options.some(x => !x.trim())) {
      setNotice("Question and all four options are required."); return;
    }
    setDraftQuestions(prev => [...prev, { ...qForm, id: uid(), options: qForm.options.map(x => x.trim()), answer: Number(qForm.answer) }]);
    setQForm({ question: "", options: ["", "", "", ""], answer: 0, explanation: "" });
    setNotice("Question added to this test draft.");
  }
  function saveTest(publish) {
    if (!adminPin.trim()) { setNotice("Enter the Admin PIN before saving or publishing a test."); return; }
    if (!testForm.title.trim() || draftQuestions.length === 0) {
      setNotice("Enter a test title and add at least one question."); return;
    }
    const target = series.find(s => s.id === testForm.seriesId);
    if (!target) { setNotice("Please select a test series."); return; }
    const item = { id: uid(), title: testForm.title, chapter: testForm.chapter, duration: Math.max(1, Number(testForm.duration) || 1), marks: Number(testForm.marks) || 1, negative: Number(testForm.negative) || 0, instructions: testForm.instructions, questions: draftQuestions, status: publish ? "published" : "draft", createdAt: new Date().toISOString() };
    const next = series.map(s => s.id === target.id ? ({ ...s, tests: [...(s.tests || []), item] }) : s);
    setSeries(next);
    pushCloud(next);
    setDraftQuestions([]);
    setTestForm(p => ({ ...p, title: "", chapter: "" }));
    setNotice(publish ? "Test published for students." : "Test saved as draft.");
  }
  function startTest(test) {
    setActiveTest(test); setActiveSeries(test.seriesTitle); setAnswers({}); setCurrent(0); setResult(null);
    setSecondsLeft((Number(test.duration) || 30) * 60); setView("student");
  }
  function finishTest(auto = false) {
    if (!activeTest || result) return;
    const correct = activeTest.questions.filter(q => Number(answers[q.id]) === Number(q.answer)).length;
    const attempted = activeTest.questions.filter(q => answers[q.id] !== undefined).length;
    const wrong = attempted - correct;
    const score = correct * Number(activeTest.marks || 1) - wrong * Number(activeTest.negative || 0);
    const total = activeTest.questions.length * Number(activeTest.marks || 1);
    const summary = { id: uid(), testTitle: activeTest.title, seriesTitle: activeTest.seriesTitle, correct, wrong, unattempted: activeTest.questions.length - attempted, attempted, score, total, percentage: total ? Math.max(0, Math.round(score / total * 100)) : 0, date: new Date().toLocaleString() };
    setResult({ ...summary, auto });
    setHistory(prev => [summary, ...prev].slice(0, 100));
  }
  function exitTest() {
    setActiveTest(null); setResult(null); setAnswers({}); setView("student");
  }
  function deleteTest(seriesId, testId) {
    if (!adminPin.trim()) { setNotice("Enter the Admin PIN to manage tests."); return; }
    if (!window.confirm("Delete this test?")) return;
    updateSeries(seriesId, s => ({ ...s, tests: s.tests.filter(t => t.id !== testId) }));
  }
  function publishTest(seriesId, testId) {
    if (!adminPin.trim()) { setNotice("Enter the Admin PIN to publish tests."); return; }
    updateSeries(seriesId, s => ({ ...s, tests: s.tests.map(t => t.id === testId ? { ...t, status: "published" } : t) }));
  }

  const card = { background: "#fff", border: "1px solid #e7ecf4", borderRadius: 16, padding: 20, boxShadow: "0 5px 18px #172e6308" };
  const btn = (bg = "#315ceb", color = "#fff") => ({ border: 0, borderRadius: 9, padding: "11px 15px", background: bg, color, fontWeight: 800, cursor: "pointer" });
  const field = { width: "100%", padding: "11px 12px", border: "1px solid #dce3ee", borderRadius: 9, outlineColor: "#315ceb", background: "#fff", color: "#172554", fontSize: 14, boxSizing: "border-box" };
  const label = { display: "block", fontSize: 12, fontWeight: 800, color: "#53627a", marginBottom: 6 };

  return (
    <div style={{ minHeight: "100vh", background: "#f4f7fc", color: "#172554", padding: "22px 16px", fontFamily: "Inter,Arial,sans-serif" }}>
    <style>{`
      .ts-grid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:16px}
      .ts-two{display:grid;grid-template-columns:1fr 1fr;gap:14px}
      .ts-input{width:100%;padding:11px 12px;border:1px solid #dce3ee;border-radius:9px;background:white;color:#172554;box-sizing:border-box}
      .ts-option{display:flex;gap:10px;align-items:flex-start;padding:13px;border:1px solid #e2e8f0;border-radius:10px;background:#fff;text-align:left;cursor:pointer;color:#24324d;width:100%}
      .ts-option.chosen{border:1.5px solid #315ceb;background:#eff4ff}
      @media(max-width:800px){.ts-grid{grid-template-columns:1fr 1fr}}
      @media(max-width:560px){.ts-grid,.ts-two{grid-template-columns:1fr}}
    `}</style>
    <div style={{ maxWidth: 1180, margin: "0 auto" }}>
      <header style={{ display: "flex", flexWrap: "wrap", justifyContent: "space-between", alignItems: "center", gap: 14, marginBottom: 22 }}>
        <div><div style={{ color: "#315ceb", fontWeight: 900, fontSize: 11, letterSpacing: 2 }}>PRAVEEN SIR MATHS ACADEMY</div><h1 style={{ margin: "5px 0", fontSize: 30, fontWeight: 900 }}>Test Series</h1><p style={{ margin: 0, color: "#8491a5", fontSize: 13 }}>Practice smarter. Analyse your performance. Improve every day.</p></div>
        <div style={{ display: "flex", gap: 8, background: "#e8edf7", padding: 5, borderRadius: 11 }}>
          <button style={btn(view === "student" ? "#fff" : "transparent", view === "student" ? "#172554" : "#63718a")} onClick={() => { if (!activeTest) setView("student"); }}>Student</button>
          <button style={btn(view === "admin" ? "#315ceb" : "transparent", view === "admin" ? "#fff" : "#63718a")} onClick={() => { if (!activeTest) setView("admin"); }}>Admin</button>
        </div>
      </header>

      <div style={{ ...card, padding: "10px 14px", marginBottom: 14, fontSize: 12 }}>☁ {cloudStatus} · Students do not need a Google login</div>
      {notice && <div style={{ ...card, padding: "11px 15px", marginBottom: 15, color: "#176b45", background: "#edfaf3", borderColor: "#c8eed9", fontSize: 13 }}>{notice}<button onClick={() => setNotice("")} style={{ float: "right", border: 0, background: "transparent", cursor: "pointer" }}>✕</button></div>}

      {activeTest && !result && <section style={{ ...card, maxWidth: 900, margin: "0 auto" }}>
        <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "space-between", alignItems: "center", gap: 12, borderBottom: "1px solid #edf0f5", paddingBottom: 15, marginBottom: 18 }}>
          <div><div style={{ color: "#315ceb", fontSize: 11, fontWeight: 900 }}>{activeTest.exam} · {activeTest.chapter || "Full Test"}</div><h2 style={{ margin: "5px 0", fontSize: 21 }}>{activeTest.title}</h2><div style={{ color: "#8491a5", fontSize: 12 }}>Question {current + 1} of {activeTest.questions.length}</div></div>
          <div style={{ padding: "10px 15px", background: secondsLeft < 60 ? "#fff0f0" : "#eef4ff", borderRadius: 10, color: secondsLeft < 60 ? "#c0392b" : "#2455d6", fontWeight: 900, fontSize: 18 }}>◷ {fmt(Math.floor(secondsLeft / 60))}:{fmt(secondsLeft % 60)}</div>
        </div>
        <div style={{ height: 6, background: "#edf1f7", borderRadius: 8, marginBottom: 22 }}><div style={{ height: 6, width: ((current + 1) / activeTest.questions.length * 100) + "%", background: "#315ceb", borderRadius: 8 }} /></div>
        <div style={{ color: "#315ceb", fontWeight: 900, fontSize: 12, marginBottom: 10 }}>QUESTION {current + 1}</div>
        <h3 style={{ fontSize: 19, lineHeight: 1.65, margin: "0 0 20px", whiteSpace: "pre-wrap" }}>{activeTest.questions[current].question}</h3>
        <div className="ts-two">{activeTest.questions[current].options.map((op, i) => <button key={i} className={"ts-option " + (answers[activeTest.questions[current].id] === i ? "chosen" : "")} onClick={() => setAnswers(p => ({ ...p, [activeTest.questions[current].id]: i }))}><b style={{ color: "#315ceb" }}>{String.fromCharCode(65 + i)}.</b><span>{op}</span></button>)}</div>
        <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "space-between", gap: 10, marginTop: 24 }}>
          <button style={btn("#eef2f8", "#53627a")} disabled={current === 0} onClick={() => setCurrent(v => Math.max(0, v - 1))}>← Previous</button>
          <div style={{ display: "flex", gap: 8 }}><button style={btn("#fff1e8", "#b45b20")} onClick={() => setAnswers(p => { const n = { ...p }; delete n[activeTest.questions[current].id]; return n; })}>Clear</button>{current < activeTest.questions.length - 1 ? <button style={btn()} onClick={() => setCurrent(v => v + 1)}>Save & Next →</button> : <button style={btn("#15945a")} onClick={() => finishTest(false)}>Submit Test</button>}</div>
        </div>
        <div style={{ display: "flex", flexWrap: "wrap", gap: 7, marginTop: 22, borderTop: "1px solid #edf0f5", paddingTop: 15 }}>{activeTest.questions.map((q, i) => <button key={q.id} onClick={() => setCurrent(i)} style={{ width: 34, height: 34, borderRadius: 8, border: 0, background: answers[q.id] !== undefined ? "#dff6e9" : current === i ? "#315ceb" : "#edf1f7", color: current === i ? "#fff" : "#53627a", fontWeight: 800, cursor: "pointer" }}>{i + 1}</button>)}</div>
      </section>}

      {result && <section style={{ ...card, maxWidth: 900, margin: "0 auto" }}>
        <div style={{ textAlign: "center", padding: "18px 0" }}><div style={{ fontSize: 42 }}>🏆</div><h2 style={{ margin: "8px 0", fontSize: 27 }}>Test Completed</h2><p style={{ color: "#8491a5", margin: 0 }}>{result.testTitle} {result.auto ? "· Time is up" : ""}</p><div style={{ fontSize: 48, fontWeight: 900, color: "#315ceb", margin: "16px 0 4px" }}>{result.percentage}%</div><strong>{result.score} / {result.total} marks</strong></div>
        <div className="ts-grid" style={{ margin: "20px 0" }}>{[["Correct",result.correct,"#15945a"],["Wrong",result.wrong,"#d14d4d"],["Unattempted",result.unattempted,"#8b98aa"]].map(([k,v,c]) => <div key={k} style={{ background: "#f7f9fc", padding: 17, borderRadius: 12, textAlign: "center" }}><div style={{ color: c, fontSize: 25, fontWeight: 900 }}>{v}</div><div style={{ color: "#8491a5", fontSize: 12 }}>{k}</div></div>)}</div>
        <h3>Answer Review</h3>{activeTest.questions.map((q,i) => <div key={q.id} style={{ padding: 14, border: "1px solid #edf0f5", borderRadius: 10, marginBottom: 10 }}><b>Q{i+1}. {q.question}</b><p style={{ color: Number(answers[q.id]) === Number(q.answer) ? "#15945a" : "#c0392b", fontSize: 13 }}>Your answer: {answers[q.id] === undefined ? "Not attempted" : q.options[answers[q.id]]}</p><p style={{ color: "#15945a", fontSize: 13 }}>Correct answer: {q.options[q.answer]}</p>{q.explanation && <p style={{ color: "#66758d", fontSize: 13, marginBottom: 0 }}>Explanation: {q.explanation}</p>}</div>)}
        <button style={{ ...btn(), marginTop: 12 }} onClick={exitTest}>Back to Test Series</button>
      </section>}

      {!activeTest && !result && view === "student" && <>
        <div className="ts-grid" style={{ marginBottom: 22 }}>{[["Available Tests",publishedTests.length,"📝"],["Total Questions",publishedTests.reduce((n,t)=>n+t.questions.length,0),"📚"],["My Attempts",history.length,"📊"]].map(([k,v,ic]) => <div key={k} style={card}><div style={{ fontSize: 22 }}>{ic}</div><div style={{ fontSize: 27, fontWeight: 900, marginTop: 8 }}>{v}</div><div style={{ color: "#8491a5", fontSize: 12 }}>{k}</div></div>)}</div>
        <h2 style={{ fontSize: 20, margin: "22px 0 14px" }}>Explore Test Series</h2>
        <div className="ts-grid">{series.map(s => <div key={s.id} style={card}><span style={{ display: "inline-block", background: "#edf3ff", color: "#315ceb", padding: "5px 9px", borderRadius: 20, fontSize: 10, fontWeight: 900 }}>{s.exam}</span><h3 style={{ fontSize: 18, margin: "13px 0 7px" }}>{s.title}</h3><p style={{ color: "#8491a5", fontSize: 12, lineHeight: 1.6, minHeight: 38 }}>{s.description}</p><div style={{ display: "flex", justifyContent: "space-between", borderTop: "1px solid #edf0f5", paddingTop: 12, fontSize: 12 }}><b>{(s.tests || []).filter(t=>t.status==="published").length} Published Tests</b><span>{(s.tests || []).reduce((n,t)=>n+(t.questions||[]).length,0)} Questions</span></div>{s.chapters?.length > 0 && <div style={{ marginTop: 12, display: "flex", flexWrap: "wrap", gap: 6 }}>{s.chapters.map(ch=><span key={ch} style={{ background: "#f1f5fb", color: "#53627a", padding: "5px 8px", borderRadius: 7, fontSize: 10 }}>{ch}</span>)}</div>}</div>)}</div>
        <h2 style={{ fontSize: 20, margin: "28px 0 14px" }}>Available Tests</h2>
        {publishedTests.length === 0 ? <div style={{ ...card, textAlign: "center", padding: 35 }}><div style={{ fontSize: 35 }}>📝</div><h3>No tests published yet</h3><p style={{ color: "#8491a5", fontSize: 13 }}>Your teacher's published tests will appear here.</p></div> : <div style={{ display: "grid", gap: 12 }}>{publishedTests.map(t => <div key={t.id} style={{ ...card, display: "flex", flexWrap: "wrap", justifyContent: "space-between", alignItems: "center", gap: 12 }}><div><div style={{ color: "#315ceb", fontSize: 10, fontWeight: 900 }}>{t.exam} · {t.seriesTitle}</div><h3 style={{ margin: "5px 0", fontSize: 16 }}>{t.title}</h3><div style={{ color: "#8491a5", fontSize: 12 }}>{t.chapter || "Full Test"} · {t.questions.length} Questions · {t.duration} min · {t.marks} mark(s) each</div></div><button style={btn()} onClick={() => startTest(t)}>Start Test →</button></div>)}</div>}
        <h2 style={{ fontSize: 20, margin: "28px 0 14px" }}>Recent Attempts</h2>
        <div style={card}>{history.length === 0 ? <p style={{ color: "#8491a5", fontSize: 13 }}>Your completed test results will appear here.</p> : history.slice(0,8).map(h => <div key={h.id} style={{ display: "flex", justifyContent: "space-between", gap: 10, padding: "11px 0", borderBottom: "1px solid #edf0f5" }}><div><b style={{ fontSize: 13 }}>{h.testTitle}</b><div style={{ color: "#8491a5", fontSize: 11 }}>{h.date}</div></div><b style={{ color: "#315ceb" }}>{h.percentage}% · {h.score}/{h.total}</b></div>)}</div>
      </>}

      {!activeTest && !result && view === "admin" && <>
        <section style={{ ...card, marginBottom: 16 }}><label style={label}>Admin PIN (required for cloud changes)</label><input style={field} type="password" value={adminPin} onChange={async e=>{const value=e.target.value;setAdminPin(value);if(value.trim()){try{const response=await fetch("/api/test-series",{headers:{"x-admin-pin":value},cache:"no-store"});const data=await response.json();if(response.ok&&data.isAdmin&&Array.isArray(data.series))setSeries(data.series);else if(response.status===401)setNotice("Admin PIN is incorrect.");}catch{setNotice("Could not load admin test data.");}}}} placeholder="Enter the PIN configured in Vercel" autoComplete="current-password" /><p style={{ color: "#8491a5", fontSize: 11, marginBottom: 0 }}>Only the academy admin needs this PIN. Students can view published tests without signing in.</p></section>
        <div className="ts-grid" style={{ marginBottom: 20 }}>{[["Series",series.length],["Tests Created",allTests.length],["Questions Added",totalQuestions]].map(([k,v])=><div key={k} style={card}><div style={{ color: "#8491a5", fontSize: 12 }}>{k}</div><div style={{ fontSize: 28, fontWeight: 900, marginTop: 5 }}>{v}</div></div>)}</div>
        <div className="ts-two" style={{ alignItems: "start" }}>
          <section style={card}><h2 style={{ marginTop: 0, fontSize: 19 }}>Create Test Series</h2><form onSubmit={addSeries} style={{ display: "grid", gap: 12 }}><div><label style={label}>Series Name</label><input style={field} value={seriesForm.title} onChange={e=>setSeriesForm(p=>({...p,title:e.target.value}))} placeholder="e.g. EAPCET Grand Test Series" required /></div><div><label style={label}>Exam</label><select style={field} value={seriesForm.exam} onChange={e=>setSeriesForm(p=>({...p,exam:e.target.value}))}>{["AP EAPCET","TG EAPCET","JEE Main","TG IPE","AP IPE","Foundation"].map(x=><option key={x}>{x}</option>)}</select></div><div><label style={label}>Description</label><textarea style={{...field,minHeight:75}} value={seriesForm.description} onChange={e=>setSeriesForm(p=>({...p,description:e.target.value}))} placeholder="Short description" /></div><button style={btn()}>+ Create Series</button></form></section>
          <section style={card}><h2 style={{ marginTop: 0, fontSize: 19 }}>Create a Test</h2><form onSubmit={e=>{e.preventDefault();saveTest(false);}} style={{ display: "grid", gap: 11 }}><div><label style={label}>Select Series</label><select style={field} value={testForm.seriesId} onChange={e=>setTestForm(p=>({...p,seriesId:e.target.value}))}>{series.map(s=><option key={s.id} value={s.id}>{s.title}</option>)}</select></div><div><label style={label}>Test Title</label><input style={field} value={testForm.title} onChange={e=>setTestForm(p=>({...p,title:e.target.value}))} placeholder="e.g. Calculus Mock Test 01" required /></div><div><label style={label}>Chapter / Topic</label><input style={field} value={testForm.chapter} onChange={e=>setTestForm(p=>({...p,chapter:e.target.value}))} placeholder="Choose a JEE Main chapter, e.g. Matrices and Determinants" /></div><div className="ts-two"><div><label style={label}>Duration (minutes)</label><input style={field} type="number" min="1" value={testForm.duration} onChange={e=>setTestForm(p=>({...p,duration:e.target.value}))} /></div><div><label style={label}>Marks / Question</label><input style={field} type="number" min="1" value={testForm.marks} onChange={e=>setTestForm(p=>({...p,marks:e.target.value}))} /></div><div><label style={label}>Negative Marks</label><input style={field} type="number" min="0" step="0.25" value={testForm.negative} onChange={e=>setTestForm(p=>({...p,negative:e.target.value}))} /></div></div><div><label style={label}>Instructions</label><textarea style={{...field,minHeight:65}} value={testForm.instructions} onChange={e=>setTestForm(p=>({...p,instructions:e.target.value}))} /></div><div style={{ fontSize: 12, color: "#8491a5" }}>Questions added to this draft: <b style={{ color: "#315ceb" }}>{draftQuestions.length}</b></div></form></section>
        </div>
        <section style={{ ...card, marginTop: 16 }}><h2 style={{ marginTop: 0, fontSize: 19 }}>Add MCQ Questions</h2><form onSubmit={addQuestion} style={{ display: "grid", gap: 12 }}><div><label style={label}>Question</label><textarea style={{...field,minHeight:75}} value={qForm.question} onChange={e=>setQForm(p=>({...p,question:e.target.value}))} placeholder="Type the Mathematics question. You can use plain text and symbols." required /></div><div className="ts-two">{qForm.options.map((op,i)=><div key={i}><label style={label}>Option {String.fromCharCode(65+i)}</label><input style={field} value={op} onChange={e=>setQForm(p=>({...p,options:p.options.map((v,j)=>j===i?e.target.value:v)}))} placeholder={"Enter option "+String.fromCharCode(65+i)} required /></div>)}</div><div className="ts-two"><div><label style={label}>Correct Option</label><select style={field} value={qForm.answer} onChange={e=>setQForm(p=>({...p,answer:Number(e.target.value)}))}>{qForm.options.map((_,i)=><option value={i} key={i}>Option {String.fromCharCode(65+i)}</option>)}</select></div><div><label style={label}>Solution / Explanation</label><input style={field} value={qForm.explanation} onChange={e=>setQForm(p=>({...p,explanation:e.target.value}))} placeholder="Optional explanation" /></div></div><button style={btn("#172e63")}>+ Add Question</button></form>
          {draftQuestions.length>0&&<div style={{ marginTop: 18 }}><h3>Draft questions ({draftQuestions.length})</h3>{draftQuestions.map((q,i)=><div key={q.id} style={{ padding: 12, background: "#f7f9fc", borderRadius: 9, marginTop: 8, fontSize: 13 }}><b>Q{i+1}. {q.question}</b><div style={{ color: "#15945a", marginTop: 5 }}>Answer: {String.fromCharCode(65+q.answer)} · {q.options[q.answer]}</div></div>)}<div style={{ display: "flex", flexWrap: "wrap", gap: 9, marginTop: 14 }}><button style={btn("#eef2f8","#53627a")} onClick={()=>setDraftQuestions([])}>Clear Draft</button><button style={btn("#64748b")} onClick={()=>saveTest(false)}>Save as Draft</button><button style={btn("#15945a")} onClick={()=>saveTest(true)}>Publish Test</button></div></div>}
        </section>
        <section style={{ ...card, marginTop: 16 }}><h2 style={{ marginTop: 0, fontSize: 19 }}>Manage Published Tests & Drafts</h2>{series.map(s=><div key={s.id} style={{ padding: "13px 0", borderBottom: "1px solid #edf0f5" }}><b>{s.title}</b>{(s.tests||[]).length===0?<p style={{ color: "#8491a5", fontSize: 12 }}>No tests added.</p>:(s.tests||[]).map(t=><div key={t.id} style={{ display: "flex", flexWrap: "wrap", justifyContent: "space-between", alignItems: "center", gap: 10, padding: "10px 0" }}><div><b style={{ fontSize: 13 }}>{t.title}</b><div style={{ color: "#8491a5", fontSize: 11 }}>{t.questions.length} questions · {t.duration} min · <span style={{ color: t.status==="published"?"#15945a":"#b7791f", fontWeight: 800 }}>{t.status}</span></div></div><div style={{ display: "flex", gap: 7 }}>{t.status!=="published"&&<button style={btn("#e9f8ef","#16864f")} onClick={()=>publishTest(s.id,t.id)}>Publish</button>}<button style={btn("#fff0f0","#c0392b")} onClick={()=>deleteTest(s.id,t.id)}>Delete</button></div></div>)}</div>)}</section>
        <div style={{ ...card, marginTop: 15, background: "#fff9e9", borderColor: "#f5e4b5", color: "#87621b", fontSize: 12 }}><b>Storage note:</b> This first version saves series, tests and attempts in this browser's local storage. It is not yet shared across devices or students. For a real student portal, the next step is secure login + database (e.g. Supabase/Firebase) and role-based admin access.</div>
      </>}
      <footer style={{ textAlign: "center", color: "#a0aabd", fontSize: 11, padding: "25px 0 5px" }}>© Praveen Sir Maths Academy · Test Series</footer>
    </div>
  </div>
  );
}
