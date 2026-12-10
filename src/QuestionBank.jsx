import React, { useEffect, useMemo, useState } from "react";
import { Plus, Search, Copy, Download, Trash2, Pencil, X, Save, BookOpen, Hash, Cloud, RefreshCw, CheckCircle2, AlertCircle } from "lucide-react";

const STORAGE_KEY = "psma_question_bank_v1";
const DELETED_KEY = "psma_question_bank_deleted_v1";
function readDeletedIds() {
  try {
    const value = JSON.parse(localStorage.getItem(DELETED_KEY) || "[]");
    return Array.isArray(value) ? value : [];
  } catch { return []; }
}
const emptyForm = {
  exam: "AP EAPCET",
  chapter: "",
  topic: "",
  difficulty: "Medium",
  question: "",
  options: ["", "", "", ""],
  answer: "A",
  solution: ""
};

function readQuestions() {
  try {
    const value = JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");
    return Array.isArray(value) ? value : [];
  } catch {
    return [];
  }
}

function makeId(existing) {
  const day = new Date().toISOString().slice(0, 10).replace(/-/g, "");
  const prefix = `PSMA-${day}-`;
  const ids = [...existing.map(item => item.id), ...readDeletedIds()];
  const max = ids.reduce((n, id) => {
    if (!String(id || "").startsWith(prefix)) return n;
    const part = Number(String(id).slice(prefix.length));
    return Number.isFinite(part) ? Math.max(n, part) : n;
  }, 0);
  return prefix + String(max + 1).padStart(4, "0");
}

function escapeCsv(value) {
  return '"' + String(value ?? "").replace(/"/g, '""') + '"';
}

export default function QuestionBank() {
  const [questions, setQuestions] = useState(readQuestions);
  const [form, setForm] = useState(emptyForm);
  const [editingId, setEditingId] = useState(null);
  const [query, setQuery] = useState("");
  const [examFilter, setExamFilter] = useState("All");
  const [difficultyFilter, setDifficultyFilter] = useState("All");
  const [notice, setNotice] = useState("");
  const [driveStatus, setDriveStatus] = useState({ checking: true, connected: false, syncing: false, error: "" });
  const [cloudReady, setCloudReady] = useState(false);
  const [deletedIds, setDeletedIds] = useState(readDeletedIds);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(questions));
    localStorage.setItem(DELETED_KEY, JSON.stringify(deletedIds));
  }, [questions, deletedIds]);

  useEffect(() => {
    let active = true;
    async function loadCloudBank() {
      try {
        const statusResponse = await fetch("/api/drive?action=status", { credentials: "include" });
        const status = await statusResponse.json();
        if (!active) return;
        if (!status.connected) {
          setDriveStatus({ checking: false, connected: false, syncing: false, error: status.error || "" });
          setCloudReady(true);
          return;
        }
        const pullResponse = await fetch("/api/drive?action=pull", { credentials: "include" });
        const cloud = await pullResponse.json();
        if (!pullResponse.ok || !cloud.success) throw new Error(cloud.error || "Could not load Google Drive Question Bank.");
        const deleted = new Set([...(cloud.deletedIds || []), ...readDeletedIds()]);
        const merged = new Map();
        [...(cloud.questions || []), ...readQuestions()].forEach(item => {
          if (!item || !item.id) return;
          const oldItem = merged.get(item.id);
          const itemTime = new Date(item.updatedAt || item.createdAt || 0).getTime();
          const oldTime = oldItem ? new Date(oldItem.updatedAt || oldItem.createdAt || 0).getTime() : -1;
          if (!oldItem || itemTime >= oldTime) merged.set(item.id, item);
        });
        if (!active) return;
        setDeletedIds([...deleted]);
        setQuestions([...merged.values()].filter(item => !deleted.has(item.id)));
        setDriveStatus({ checking: false, connected: true, syncing: false, error: "", lastSync: cloud.updatedAt || "" });
        setCloudReady(true);
      } catch (error) {
        if (!active) return;
        setDriveStatus(current => ({ ...current, checking: false, syncing: false, error: error.message || "Google Drive connection failed." }));
        setCloudReady(true);
      }
    }
    loadCloudBank();
    return () => { active = false; };
  }, []);

  useEffect(() => {
    if (!cloudReady || !driveStatus.connected) return;
    const timer = setTimeout(async () => {
      setDriveStatus(current => ({ ...current, syncing: true, error: "" }));
      try {
        const response = await fetch("/api/drive?action=sync", {
          method: "POST",
          credentials: "include",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ questions, deletedIds })
        });
        const result = await response.json();
        if (!response.ok || !result.success) throw new Error(result.error || "Google Drive sync failed.");
        setDriveStatus(current => ({ ...current, syncing: false, error: "", lastSync: result.updatedAt || new Date().toISOString() }));
      } catch (error) {
        setDriveStatus(current => ({ ...current, syncing: false, error: error.message || "Google Drive sync failed." }));
      }
    }, 1200);
    return () => clearTimeout(timer);
  }, [questions, deletedIds, cloudReady, driveStatus.connected]);

  const exams = useMemo(() => ["All", ...new Set(questions.map(q => q.exam).filter(Boolean))], [questions]);
  const filtered = useMemo(() => questions.filter(q => {
    const text = [q.id, q.exam, q.chapter, q.topic, q.question, ...(q.options || [])].join(" ").toLowerCase();
    return text.includes(query.toLowerCase()) &&
      (examFilter === "All" || q.exam === examFilter) &&
      (difficultyFilter === "All" || q.difficulty === difficultyFilter);
  }), [questions, query, examFilter, difficultyFilter]);

  function updateForm(key, value) {
    setForm(current => ({ ...current, [key]: value }));
  }

  function resetForm() {
    setForm(emptyForm);
    setEditingId(null);
  }

  function saveQuestion(event) {
    event.preventDefault();
    if (!form.chapter.trim() || !form.question.trim()) {
      setNotice("Chapter and question are required.");
      return;
    }
    if (form.options.some(option => !option.trim())) {
      setNotice("Please enter all four options.");
      return;
    }
    if (editingId) {
      setQuestions(current => current.map(q => q.id === editingId
        ? { ...q, ...form, updatedAt: new Date().toISOString() }
        : q));
      setNotice("Question updated successfully.");
    } else {
      const id = makeId(questions);
      setQuestions(current => [{ ...form, id, createdAt: new Date().toISOString() }, ...current]);
      setNotice(`Saved successfully. New ID: ${id}`);
    }
    resetForm();
  }

  function editQuestion(item) {
    setForm({
      exam: item.exam || "AP EAPCET",
      chapter: item.chapter || "",
      topic: item.topic || "",
      difficulty: item.difficulty || "Medium",
      question: item.question || "",
      options: Array.isArray(item.options) ? [...item.options] : ["", "", "", ""],
      answer: item.answer || "A",
      solution: item.solution || ""
    });
    setEditingId(item.id);
    setNotice("");
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function deleteQuestion(id) {
    if (!window.confirm(`Delete question ${id}?`)) return;
    setQuestions(current => current.filter(q => q.id !== id));
    setDeletedIds(current => [...new Set([...current, id])]);
    if (editingId === id) resetForm();
    setNotice("Question deleted.");
  }

  async function copyId(id) {
    try {
      await navigator.clipboard.writeText(id);
      setNotice(`Copied: ${id}`);
    } catch {
      setNotice("Clipboard permission unavailable. Please copy the ID manually.");
    }
  }

  function exportCsv() {
    const headers = ["Question ID", "Exam", "Chapter", "Topic", "Difficulty", "Question", "Option A", "Option B", "Option C", "Option D", "Answer", "Solution"];
    const rows = filtered.map(q => [q.id, q.exam, q.chapter, q.topic, q.difficulty, q.question, ...(q.options || []), q.answer, q.solution]);
    const csv = [headers, ...rows].map(row => row.map(escapeCsv).join(",")).join("\r\n");
    const blob = new Blob(["\uFEFF" + csv], { type: "text/csv;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = "praveen-sir-question-bank.csv";
    anchor.click();
    URL.revokeObjectURL(url);
  }

  const inputStyle = { width: "100%", minWidth: 0, padding: "11px 12px", border: "1px solid #dfe6f0", borderRadius: 9, background: "#fff", color: "#172554", fontSize: 13, outline: "none" };
  const labelStyle = { display: "block", marginBottom: 6, color: "#64748b", fontSize: 11, fontWeight: 750 };
  const field = (label, child) => <label style={{ display: "block" }}><span style={labelStyle}>{label}</span>{child}</label>;

  return (
    <div style={{ marginTop: 22, display: "grid", gap: 18 }}>
      <style>{`
        .qb-grid { display:grid; grid-template-columns:repeat(2,minmax(0,1fr)); gap:13px; }
        .qb-options { display:grid; grid-template-columns:repeat(2,minmax(0,1fr)); gap:10px; }
        .qb-btn { border:1px solid #e1e8f2; background:#fff; color:#334155; border-radius:9px; padding:10px 13px; font-size:12px; font-weight:750; cursor:pointer; display:inline-flex; align-items:center; justify-content:center; gap:7px; }
        .qb-btn-primary { background:#315ceb; border-color:#315ceb; color:#fff; }
        .qb-card { background:#fff; border:1px solid #e8edf4; border-radius:13px; padding:17px; }
        @media(max-width:650px) { .qb-grid,.qb-options { grid-template-columns:1fr; } }
      `}</style>

      <section className="qb-card" style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 14, flexWrap: "wrap", borderColor: driveStatus.error ? "#fecaca" : "#dbe7fb", background: "#fbfdff" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 11, minWidth: 0 }}>
          <div style={{ width: 40, height: 40, borderRadius: 11, display: "grid", placeItems: "center", background: driveStatus.connected ? "#eaf8f0" : "#edf3ff", color: driveStatus.connected ? "#16864f" : "#315ceb" }}>
            {driveStatus.checking || driveStatus.syncing ? <RefreshCw size={19} /> : driveStatus.connected ? <CheckCircle2 size={20} /> : driveStatus.error ? <AlertCircle size={20} /> : <Cloud size={20} />}
          </div>
          <div>
            <strong style={{ display: "block", color: "#172554", fontSize: 13 }}>
              {driveStatus.checking ? "Checking Google Drive…" : driveStatus.syncing ? "Syncing Question Bank…" : driveStatus.connected ? "Google Drive Connected" : "Google Drive Not Connected"}
            </strong>
            <span style={{ display: "block", color: driveStatus.error ? "#b91c1c" : "#8492a6", fontSize: 10, marginTop: 4, lineHeight: 1.5 }}>
              {driveStatus.error || (driveStatus.connected ? "Your Question Bank is stored in your Drive folder and syncs automatically." : "Connect your Google account to use Drive as cloud storage across devices.")}
            </span>
          </div>
        </div>
        <button className="qb-btn qb-btn-primary" disabled={driveStatus.checking || driveStatus.syncing} onClick={() => {
          if (!driveStatus.connected) {
            window.location.href = "/api/drive?action=connect";
          } else {
            setDriveStatus(current => ({ ...current, syncing: true, error: "" }));
            fetch("/api/drive?action=sync", {
              method: "POST",
              credentials: "include",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({ questions, deletedIds })
            }).then(async response => {
              const result = await response.json();
              if (!response.ok || !result.success) throw new Error(result.error || "Sync failed.");
              setDriveStatus(current => ({ ...current, syncing: false, lastSync: result.updatedAt || new Date().toISOString() }));
            }).catch(error => setDriveStatus(current => ({ ...current, syncing: false, error: error.message })));
          }
        }}>
          {driveStatus.checking ? "Please wait" : driveStatus.connected ? <><RefreshCw size={14}/> Sync Now</> : <><Cloud size={14}/> Connect Google Drive</>}
        </button>
      </section>

      <div className="qb-grid">
        <div className="qb-card">
          <div style={{ color: "#8492a6", fontSize: 11, fontWeight: 750 }}>TOTAL QUESTIONS</div>
          <div style={{ fontSize: 27, fontWeight: 850, color: "#172e63", marginTop: 5 }}>{questions.length}</div>
        </div>
        <div className="qb-card">
          <div style={{ color: "#8492a6", fontSize: 11, fontWeight: 750 }}>MATCHING RESULTS</div>
          <div style={{ fontSize: 27, fontWeight: 850, color: "#315ceb", marginTop: 5 }}>{filtered.length}</div>
        </div>
      </div>

      <section className="qb-card">
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 12, marginBottom: 16 }}>
          <div>
            <h2 style={{ margin: 0, fontSize: 16, color: "#172554" }}>{editingId ? "Edit Question" : "Add New Question"}</h2>
            <p style={{ margin: "5px 0 0", fontSize: 11, color: "#94a3b8" }}>Every new question gets an automatically generated unique ID.</p>
          </div>
          {editingId && <button className="qb-btn" onClick={resetForm}><X size={15}/> Cancel</button>}
        </div>
        <form onSubmit={saveQuestion} style={{ display: "grid", gap: 13 }}>
          <div className="qb-grid">
            {field("EXAM", <select style={inputStyle} value={form.exam} onChange={e => updateForm("exam", e.target.value)}><option>AP EAPCET</option><option>TG EAPCET</option><option>JEE Main</option><option>JEE Advanced</option><option>AP IPE</option><option>TG IPE</option><option>Other</option></select>)}
            {field("DIFFICULTY", <select style={inputStyle} value={form.difficulty} onChange={e => updateForm("difficulty", e.target.value)}><option>Easy</option><option>Medium</option><option>Hard</option><option>Advanced</option></select>)}
            {field("CHAPTER *", <input style={inputStyle} placeholder="e.g. Definite Integration" value={form.chapter} onChange={e => updateForm("chapter", e.target.value)} />)}
            {field("TOPIC / SUBTOPIC", <input style={inputStyle} placeholder="e.g. Properties of Definite Integrals" value={form.topic} onChange={e => updateForm("topic", e.target.value)} />)}
          </div>
          {field("QUESTION *", <textarea required rows={4} style={{ ...inputStyle, resize: "vertical", lineHeight: 1.6 }} placeholder="Type the question here. You can enter LaTeX such as \\(\\frac{x}{2}\\)." value={form.question} onChange={e => updateForm("question", e.target.value)} />)}
          <div>
            <div style={{ ...labelStyle, marginBottom: 9 }}>OPTIONS A–D *</div>
            <div className="qb-options">
              {form.options.map((option, index) => <label key={index} style={{ display: "flex", alignItems: "center", gap: 8 }}>
                <span style={{ width: 25, height: 25, borderRadius: 7, display: "grid", placeItems: "center", background: "#edf3ff", color: "#315ceb", fontWeight: 850, fontSize: 11, flexShrink: 0 }}>{String.fromCharCode(65 + index)}</span>
                <input style={inputStyle} placeholder={`Option ${String.fromCharCode(65 + index)}`} value={option} onChange={e => updateForm("options", form.options.map((v, i) => i === index ? e.target.value : v))} />
              </label>)}
            </div>
          </div>
          <div className="qb-grid">
            {field("CORRECT ANSWER", <select style={inputStyle} value={form.answer} onChange={e => updateForm("answer", e.target.value)}><option value="A">Option A</option><option value="B">Option B</option><option value="C">Option C</option><option value="D">Option D</option></select>)}
            {field("DETAILED SOLUTION", <textarea rows={2} style={{ ...inputStyle, resize: "vertical" }} placeholder="Step-by-step solution (optional)" value={form.solution} onChange={e => updateForm("solution", e.target.value)} />)}
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: 10, flexWrap: "wrap" }}>
            <button className="qb-btn qb-btn-primary" type="submit"><Save size={15}/>{editingId ? "Update Question" : "Save Question & Generate ID"}</button>
            {!editingId && <button className="qb-btn" type="button" onClick={() => setForm(emptyForm)}>Clear Form</button>}
          </div>
          {notice && <div role="status" style={{ padding: "10px 12px", borderRadius: 8, background: "#f0f7ff", color: "#2455b8", fontSize: 12 }}>{notice}</div>}
        </form>
      </section>

      <section className="qb-card">
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 12, flexWrap: "wrap", marginBottom: 14 }}>
          <div>
            <h2 style={{ margin: 0, fontSize: 16 }}>Saved Question Bank</h2>
            <p style={{ margin: "5px 0 0", fontSize: 11, color: "#94a3b8" }}>Search, filter, edit, copy IDs or export your questions.</p>
          </div>
          <button className="qb-btn" onClick={exportCsv} disabled={!filtered.length}><Download size={15}/> Export CSV</button>
        </div>
        <div className="qb-grid" style={{ marginBottom: 14 }}>
          <div style={{ position: "relative" }}>
            <Search size={16} style={{ position: "absolute", left: 11, top: 12, color: "#94a3b8" }}/>
            <input style={{ ...inputStyle, paddingLeft: 35 }} placeholder="Search ID, question, chapter..." value={query} onChange={e => setQuery(e.target.value)}/>
          </div>
          <div className="qb-grid">
            <select style={inputStyle} value={examFilter} onChange={e => setExamFilter(e.target.value)}>{exams.map(exam => <option key={exam}>{exam}</option>)}</select>
            <select style={inputStyle} value={difficultyFilter} onChange={e => setDifficultyFilter(e.target.value)}><option>All</option><option>Easy</option><option>Medium</option><option>Hard</option><option>Advanced</option></select>
          </div>
        </div>
        {!filtered.length ? <div style={{ textAlign: "center", padding: 30, color: "#94a3b8" }}><BookOpen size={27}/><p style={{ fontSize: 13, fontWeight: 700, color: "#64748b" }}>No questions found</p><small>Add a question above or change your filters.</small></div> :
          <div style={{ display: "grid", gap: 11 }}>
            {filtered.map((item, index) => <article key={item.id} style={{ border: "1px solid #edf0f5", borderRadius: 10, padding: 13 }}>
              <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 10, flexWrap: "wrap" }}>
                <div style={{ display: "flex", alignItems: "center", gap: 7, flexWrap: "wrap" }}>
                  <span
                    style={{
                      color: "#315ceb",
                      background: "#edf3ff",
                      borderRadius: 6,
                      padding: "5px 7px",
                      fontSize: 10,
                      fontWeight: 850
                    }}
                  >
                    <Hash size={11} style={{ verticalAlign: "middle" }} />
                    {" "}{item.id}
                  </span>
                  <span style={{ fontSize: 10, color: "#64748b" }}>{item.exam} · {item.chapter}</span>
                  <span style={{ fontSize: 9, fontWeight: 800, color: item.difficulty === "Hard" || item.difficulty === "Advanced" ? "#b45309" : "#16864f", background: item.difficulty === "Hard" || item.difficulty === "Advanced" ? "#fff7e8" : "#eaf8f0", padding: "4px 7px", borderRadius: 5 }}>{item.difficulty}</span>
                </div>
                <div style={{ display: "flex", gap: 6 }}>
                  <button className="qb-btn" title="Copy question ID" onClick={() => copyId(item.id)}><Copy size={13}/></button>
                  <button className="qb-btn" title="Edit question" onClick={() => editQuestion(item)}><Pencil size={13}/></button>
                  <button className="qb-btn" title="Delete question" onClick={() => deleteQuestion(item.id)}><Trash2 size={13}/></button>
                </div>
              </div>
              <p style={{ whiteSpace: "pre-wrap", fontSize: 13, lineHeight: 1.65, color: "#1e293b", margin: "12px 0 9px" }}>{index + 1}. {item.question}</p>
              <div className="qb-options">
                {(item.options || []).map((option, i) => <div key={i} style={{ fontSize: 11, color: item.answer === String.fromCharCode(65 + i) ? "#16864f" : "#64748b", fontWeight: item.answer === String.fromCharCode(65 + i) ? 800 : 500 }}>{String.fromCharCode(65 + i)}. {option}{item.answer === String.fromCharCode(65 + i) ? " ✓" : ""}</div>)}
              </div>
              {item.topic && <div style={{ marginTop: 9, fontSize: 10, color: "#8492a6" }}>Topic: {item.topic}</div>}
              {item.solution && <details style={{ marginTop: 10 }}><summary style={{ cursor: "pointer", fontSize: 11, color: "#315ceb", fontWeight: 750 }}>View solution</summary><p style={{ whiteSpace: "pre-wrap", fontSize: 12, lineHeight: 1.7, color: "#475569" }}>{item.solution}</p></details>}
            </article>)}
          </div>
        }
      </section>
      <p style={{ color: "#94a3b8", fontSize: 10, lineHeight: 1.6, margin: 0 }}>Questions remain available as a local offline copy. When Google Drive is connected, changes sync automatically and the same bank can be opened on your other devices.</p>
    </div>
  );
}
