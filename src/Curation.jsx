
import React, { useMemo, useState } from "react";
import {
  Sparkles, BookOpen, Calculator, WandSparkles, RefreshCw,
  Download, Loader2, Eye, CheckCircle2, AlertCircle,
  FileText, UploadCloud, ScanText, Trash2, Plus, Search
} from "lucide-react";
import { InlineMath, BlockMath } from "react-katex";
import "katex/dist/katex.min.css";
import * as pdfjsLib from "pdfjs-dist";
import { createWorker } from "tesseract.js";
import {
  EXAMS, getChapters, getTopics, getSubtopics
} from "./syllabusData";

pdfjsLib.GlobalWorkerOptions.workerSrc = new URL(
  "pdfjs-dist/build/pdf.worker.min.mjs",
  import.meta.url
).toString();

const DB_NAME = "PSMA_Files_DB";
const STORE_NAME = "uploadedFiles";
const LIBRARY_KEY = "psma-planner-books-v1";

function openDatabase() {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, 1);
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

async function getStoredBook(id) {
  const db = await openDatabase();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, "readonly");
    const request = tx.objectStore(STORE_NAME).get(id);
    request.onsuccess = () => {
      const result = request.result;
      db.close();
      resolve(result || null);
    };
    request.onerror = () => {
      db.close();
      reject(request.error);
    };
  });
}

function MathText({ text = "" }) {
  const parts = String(text).split(
    /(\$\$[\s\S]+?\$\$|\$[^$\n]+?\$|\\\[[\s\S]+?\\\]|\\\([\s\S]+?\\\))/g
  );

  return (
    <span>
      {parts.map((part, i) => {
        if (part.startsWith("$$") || part.startsWith("\\[")) {
          return <BlockMath key={i} math={part.startsWith("$$") ? part.slice(2, -2) : part.slice(2, -2)} />;
        }
        if (part.startsWith("$") && part.endsWith("$")) {
          return <InlineMath key={i} math={part.slice(1, -1)} />;
        }
        if (part.startsWith("\\(") && part.endsWith("\\)")) {
          return <InlineMath key={i} math={part.slice(2, -2)} />;
        }
        return <React.Fragment key={i}>{part}</React.Fragment>;
      })}
    </span>
  );
}

const inputStyle = {
  width: "100%", padding: "11px 12px", border: "1px solid #dce4f0",
  borderRadius: 9, background: "#fff", color: "#172554",
  fontSize: 13, boxSizing: "border-box"
};

const labelStyle = {
  display: "block", fontSize: 10, fontWeight: 800,
  color: "#64748b", marginBottom: 7, letterSpacing: ".5px"
};

function Field({ label, children }) {
  return <div><label style={labelStyle}>{label}</label>{children}</div>;
}

function Section({ title, subtitle, icon: Icon, children }) {
  return (
    <section style={{
      background: "#fff", border: "1px solid #e7edf5",
      borderRadius: 14, padding: 18, marginBottom: 15,
      boxShadow: "0 4px 16px #17255408"
    }}>
      <div style={{ display: "flex", gap: 10, alignItems: "center", marginBottom: 17 }}>
        <div style={{
          width: 38, height: 38, borderRadius: 10,
          display: "grid", placeItems: "center",
          background: "#edf3ff", color: "#315ceb"
        }}><Icon size={19} /></div>
        <div>
          <h3 style={{ margin: 0, fontSize: 15, color: "#172554" }}>{title}</h3>
          <p style={{ margin: "4px 0 0", fontSize: 11, color: "#8996aa" }}>{subtitle}</p>
        </div>
      </div>
      {children}
    </section>
  );
}

function readLibrary() {
  try {
    return JSON.parse(localStorage.getItem(LIBRARY_KEY) || "{}");
  } catch {
    return {};
  }
}

function splitQuestionCandidates(text, page, bookName) {
  const cleaned = String(text || "")
    .replace(/\r/g, "\n")
    .replace(/[ \t]+/g, " ")
    .replace(/\n{3,}/g, "\n\n");

  const lines = cleaned.split("\n").map(x => x.trim()).filter(Boolean);
  const starts = [];

  lines.forEach((line, index) => {
    if (
      /^(\(?\d{1,3}\)?[.)]|\[\d{1,3}\]|Q(?:uestion)?\s*\d{1,3}[.):])/i.test(line)
    ) starts.push(index);
  });

  const blocks = [];

  if (starts.length) {
    starts.forEach((start, i) => {
      const end = starts[i + 1] ?? lines.length;
      const block = lines.slice(start, end).join("\n").trim();
      if (block.length >= 12) {
        blocks.push({ text: block, page, bookName });
      }
    });
  } else {
    const paragraphs = cleaned.split(/\n\s*\n/);
    paragraphs.forEach(block => {
      const value = block.trim();
      if (value.length > 25 && value.length < 1200) {
        blocks.push({ text: value, page, bookName });
      }
    });
  }

  return blocks;
}

function matchesTopic(question, keywords) {
  const q = question.toLowerCase();
  const terms = keywords.map(x => x.toLowerCase()).filter(x => x.length > 2);
  if (!terms.length) return true;
  return terms.some(term => q.includes(term));
}

export default function Curation({ mode = "DPP" }) {
  const [sourceMode, setSourceMode] = useState("online");

  const [exam, setExam] = useState("TG_EAPCET");
  const [subject, setSubject] = useState("Mathematics");
  const [chapter, setChapter] = useState("");
  const [topic, setTopic] = useState("");
  const [subtopic, setSubtopic] = useState("");

  const [count, setCount] = useState(mode === "DPP" ? 10 : 25);
  const [difficulty, setDifficulty] = useState("Mixed");
  const [questionType, setQuestionType] = useState("MCQ");
  const [marks, setMarks] = useState(1);
  const [sourceStyle, setSourceStyle] = useState("Original Questions");
  const [includeSolutions, setIncludeSolutions] = useState(true);
  const [title, setTitle] = useState(
    mode === "DPP" ? "Mathematics Daily Practice Paper" : "Mathematics Test Paper"
  );

  const [books, setBooks] = useState(() => readLibrary().books || []);
  const [selectedBook, setSelectedBook] = useState("");
  const [pageLimit, setPageLimit] = useState(30);
  const [ocrEnabled, setOcrEnabled] = useState(true);
  const [extracting, setExtracting] = useState(false);
  const [progress, setProgress] = useState("");
  const [candidates, setCandidates] = useState([]);
  const [selectedCandidates, setSelectedCandidates] = useState([]);
  const [searchText, setSearchText] = useState("");

  const [questions, setQuestions] = useState([]);
  const [paperTitle, setPaperTitle] = useState("");
  const [loading, setLoading] = useState(false);
  const [notice, setNotice] = useState("");
  const [error, setError] = useState("");
  const [showAnswers, setShowAnswers] = useState(true);

  const chapters = useMemo(() => getChapters(exam), [exam]);
  const topics = useMemo(() => getTopics(exam, chapter), [exam, chapter]);
  const subtopics = useMemo(() => getSubtopics(exam, chapter, topic), [exam, chapter, topic]);
  const examName = EXAMS.find(x => x.id === exam)?.name || exam;

  const keywords = [chapter, topic, subtopic].filter(Boolean);

  function updateQuestion(index, key, value) {
    setQuestions(old => old.map((q, i) => i === index ? { ...q, [key]: value } : q));
  }

  async function generateOnline() {
    setError("");
    setNotice("");

    if (!chapter || !topic || !subtopic) {
      setError("దయచేసి Chapter, Topic, Subtopic ఎంపిక చేయండి.");
      return;
    }

    setLoading(true);
    setQuestions([]);

    try {
      const response = await fetch("/api/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          mode, exam: examName, subject, chapter, topic, subtopic,
          count, difficulty, questionType, marks, title,
          sourceStyle, includeSolutions
        })
      });

      const data = await response.json();
      if (!response.ok || !data.success) {
        throw new Error(data.error || "Question generation failed.");
      }

      setPaperTitle(data.paperTitle || title);
      setQuestions((data.questions || []).map((q, i) => ({
        ...q, questionNumber: i + 1, source: "Online"
      })));
      setNotice(`${(data.questions || []).length} questions generated successfully.`);
    } catch (err) {
      setError(err.message || "Online generation failed.");
    } finally {
      setLoading(false);
    }
  }

  async function extractFromBook() {
    setError("");
    setNotice("");
    setCandidates([]);
    setSelectedCandidates([]);

    if (!chapter || !topic || !subtopic) {
      setError("ముందుగా Chapter, Topic, Subtopic ఎంపిక చేయండి.");
      return;
    }
    if (!selectedBook) {
      setError("దయచేసి Book PDF ఎంపిక చేయండి.");
      return;
    }

    setExtracting(true);

    let worker = null;

    try {
      const stored = await getStoredBook(selectedBook);
      if (!stored?.blob) {
        throw new Error("ఈ PDF browser storage లో లేదు. Planner & Books లో మళ్లీ upload చేయండి.");
      }

      setProgress("Opening PDF...");
      const buffer = await stored.blob.arrayBuffer();
      const pdf = await pdfjsLib.getDocument({ data: new Uint8Array(buffer) }).promise;
      const totalPages = Math.min(pdf.numPages, Number(pageLimit) || 30);
      let found = [];

      for (let pageNo = 1; pageNo <= totalPages; pageNo++) {
        setProgress(`Reading page ${pageNo} of ${totalPages}...`);

        const page = await pdf.getPage(pageNo);
        const content = await page.getTextContent();
        let pageText = content.items.map(item => item.str).join(" ").trim();

        if (pageText.length < 35 && ocrEnabled) {
          if (!worker) {
            setProgress("Starting English OCR. First use may download language data...");
            worker = await createWorker("eng");
          }

          const viewport = page.getViewport({ scale: 1.6 });
          const canvas = document.createElement("canvas");
          const context = canvas.getContext("2d");
          canvas.width = viewport.width;
          canvas.height = viewport.height;

          await page.render({ canvasContext: context, viewport }).promise;
          setProgress(`OCR scanning page ${pageNo} of ${totalPages}...`);

          const result = await worker.recognize(canvas);
          pageText = result.data.text || "";
          canvas.width = 0;
          canvas.height = 0;
        }

        const pageQuestions = splitQuestionCandidates(pageText, pageNo, stored.name);
        found = found.concat(pageQuestions);
      }

      if (worker) {
        await worker.terminate();
        worker = null;
      }

      const filtered = found.filter(item => matchesTopic(item.text, keywords));
      const finalList = (filtered.length ? filtered : found).slice(0, 150).map((item, i) => ({
        id: `${item.bookName}-${item.page}-${i}`,
        question: item.text,
        answer: "",
        solution: "",
        page: item.page,
        bookName: item.bookName,
        selected: false,
        difficulty: difficulty === "Mixed" ? "Medium" : difficulty,
        marks,
        source: "Book PDF"
      }));

      setCandidates(finalList);
      setNotice(
        filtered.length
          ? `${filtered.length} matching question blocks found. Review and select the questions.`
          : `${found.length} question blocks found. Topic keyword match దొరకలేదు; all extracted blocks చూపిస్తున్నాం.`
      );
    } catch (err) {
      if (worker) await worker.terminate().catch(() => {});
      setError(err.message || "PDF extraction failed.");
    } finally {
      setExtracting(false);
      setProgress("");
    }
  }

  function toggleCandidate(id) {
    setSelectedCandidates(old =>
      old.includes(id) ? old.filter(x => x !== id) : [...old, id]
    );
  }

  function updateCandidate(id, key, value) {
    setCandidates(old => old.map(q => q.id === id ? { ...q, [key]: value } : q));
  }

  function addSelectedToPaper() {
    const selected = candidates.filter(q => selectedCandidates.includes(q.id));
    if (!selected.length) {
      setError("కనీసం ఒక ప్రశ్న select చేయండి.");
      return;
    }

    const additions = selected.map((q, i) => ({
      questionNumber: questions.length + i + 1,
      question: q.question,
      options: [],
      answer: q.answer,
      solution: q.solution,
      difficulty: q.difficulty,
      marks: q.marks,
      source: `Book PDF · ${q.bookName} · Page ${q.page}`
    }));

    setQuestions(old => [...old, ...additions]);
    setPaperTitle(title);
    setNotice(`${selected.length} book questions added to your paper.`);
    setError("");
  }

  function resetForm() {
    setChapter("");
    setTopic("");
    setSubtopic("");
    setQuestions([]);
    setCandidates([]);
    setSelectedCandidates([]);
    setNotice("");
    setError("");
    setCount(mode === "DPP" ? 10 : 25);
  }

  function printPaper() {
    if (!questions.length) {
      setError("ముందుగా questions add/generate చేయండి.");
      return;
    }
    window.print();
  }

  const filteredCandidates = candidates.filter(q =>
    `${q.question} ${q.page}`.toLowerCase().includes(searchText.toLowerCase())
  );

  return (
    <div className="curation-page" style={{ color: "#172554", fontFamily: "Arial,sans-serif" }}>
      <style>{`
        .curation-page * { box-sizing:border-box; }
        .curation-page button { font-family:inherit; cursor:pointer; }
        .curation-grid { display:grid; grid-template-columns:minmax(0,1.2fr) minmax(260px,.8fr); gap:16px; align-items:start; }
        .fields { display:grid; grid-template-columns:1fr 1fr; gap:14px; }
        .primary { border:0; background:#315ceb; color:white; padding:12px 16px; border-radius:9px; font-size:12px; font-weight:800; display:inline-flex; align-items:center; justify-content:center; gap:8px; }
        .primary:disabled { opacity:.55; cursor:not-allowed; }
        .secondary { border:1px solid #dce4f0; background:white; color:#475569; padding:10px 13px; border-radius:9px; font-size:12px; font-weight:750; }
        .mode-btn { flex:1; min-width:180px; padding:14px; border-radius:10px; border:1px solid #dce4f0; background:#fff; color:#475569; text-align:left; }
        .mode-btn.active { border:2px solid #315ceb; background:#edf3ff; color:#2448bd; }
        .question-card { border:1px solid #e7edf5; border-radius:12px; padding:15px; margin:12px 0; background:white; break-inside:avoid; }
        .question-card textarea { width:100%; min-height:65px; padding:10px; border:1px solid #dce4f0; border-radius:8px; font:13px Arial; color:#172554; resize:vertical; }
        .notice { padding:12px; margin:12px 0; border-radius:9px; font-size:12px; line-height:1.6; }
        @media(max-width:850px) { .curation-grid { grid-template-columns:1fr; } }
        @media(max-width:540px) { .fields { grid-template-columns:1fr; } }
        @media print {
          body { background:white !important; }
          .no-print { display:none !important; }
          .question-card { border:0; border-bottom:1px solid #ddd; }
          .question-card textarea { border:0; }
          @page { size:A4; margin:16mm; }
        }
      `}</style>

      <div className="no-print" style={{
        padding:22, borderRadius:16, color:"#fff",
        background:"linear-gradient(115deg,#101d43,#244a9d,#315ceb)",
        marginBottom:17
      }}>
        <div style={{ display:"flex", gap:7, alignItems:"center", color:"#ffe08a", fontSize:10, fontWeight:800 }}>
          <Sparkles size={15}/> PRAVEEN SIR MATHS ACADEMY
        </div>
        <h1 style={{ margin:"12px 0 6px", fontSize:25 }}>
          {mode === "DPP" ? "DPP Curation Studio" : "Test Curation Studio"}
        </h1>
        <p style={{ margin:0, color:"#dbeafe", fontSize:12, lineHeight:1.7 }}>
          Curate questions from online AI or your uploaded Mathematics books.
        </p>
      </div>

      <div className="no-print" style={{ display:"flex", gap:10, flexWrap:"wrap", marginBottom:16 }}>
        <button className={`mode-btn ${sourceMode === "online" ? "active" : ""}`} onClick={() => setSourceMode("online")}>
          <Sparkles size={18}/>
          <div style={{ fontWeight:800, marginTop:7 }}>Online Fresh Questions</div>
          <div style={{ fontSize:11, marginTop:4 }}>Generate new questions using Gemini AI.</div>
        </button>
        <button className={`mode-btn ${sourceMode === "book" ? "active" : ""}`} onClick={() => setSourceMode("book")}>
          <BookOpen size={18}/>
          <div style={{ fontWeight:800, marginTop:7 }}>Uploaded Book PDF</div>
          <div style={{ fontSize:11, marginTop:4 }}>Extract questions from your saved books.</div>
        </button>
      </div>

      <div className="curation-grid">
        <div className="no-print">
          <Section title="01. Select Syllabus" subtitle="Exam నుంచి Subtopic వరకు ఎంపిక చేయండి." icon={BookOpen}>
            <div className="fields">
              <Field label="EXAM">
                <select style={inputStyle} value={exam} onChange={e => {
                  setExam(e.target.value); setChapter(""); setTopic(""); setSubtopic("");
                }}>
                  {EXAMS.map(x => <option key={x.id} value={x.id}>{x.name}</option>)}
                </select>
              </Field>
              <Field label="SUBJECT">
                <select style={inputStyle} value={subject} onChange={e => setSubject(e.target.value)}>
                  <option>Mathematics</option>
                </select>
              </Field>
              <Field label="CHAPTER">
                <select style={inputStyle} value={chapter} onChange={e => {
                  setChapter(e.target.value); setTopic(""); setSubtopic("");
                }}>
                  <option value="">Select Chapter</option>
                  {chapters.map(x => <option key={x.chapter} value={x.chapter}>{x.chapter}</option>)}
                </select>
              </Field>
              <Field label="TOPIC">
                <select style={inputStyle} value={topic} disabled={!chapter} onChange={e => {
                  setTopic(e.target.value); setSubtopic("");
                }}>
                  <option value="">Select Topic</option>
                  {topics.map(x => <option key={x.topic} value={x.topic}>{x.topic}</option>)}
                </select>
              </Field>
              <Field label="SUBTOPIC">
                <select style={inputStyle} value={subtopic} disabled={!topic} onChange={e => setSubtopic(e.target.value)}>
                  <option value="">Select Subtopic</option>
                  {subtopics.map(x => <option key={x} value={x}>{x}</option>)}
                </select>
              </Field>
            </div>
          </Section>

          {sourceMode === "online" ? (
            <Section title="02. Online Question Settings" subtitle="Gemini AI ద్వారా కొత్త ప్రశ్నలు." icon={Calculator}>
              <div className="fields">
                <Field label="NUMBER OF QUESTIONS">
                  <select style={inputStyle} value={count} onChange={e => setCount(Number(e.target.value))}>
                    {[5,10,15,20,25,30,40,50].map(n => <option key={n}>{n}</option>)}
                  </select>
                </Field>
                <Field label="DIFFICULTY">
                  <select style={inputStyle} value={difficulty} onChange={e => setDifficulty(e.target.value)}>
                    {["Easy","Medium","Hard","Mixed"].map(x => <option key={x}>{x}</option>)}
                  </select>
                </Field>
                <Field label="QUESTION TYPE">
                  <select style={inputStyle} value={questionType} onChange={e => setQuestionType(e.target.value)}>
                    {["MCQ","Integer","VSAQ","SAQ","LAQ","Mixed"].map(x => <option key={x}>{x}</option>)}
                  </select>
                </Field>
                <Field label="MARKS PER QUESTION">
                  <select style={inputStyle} value={marks} onChange={e => setMarks(Number(e.target.value))}>
                    {[1,2,3,4,5,6,8,10].map(x => <option key={x} value={x}>{x} Marks</option>)}
                  </select>
                </Field>
                <Field label="QUESTION SOURCE STYLE">
                  <select style={inputStyle} value={sourceStyle} onChange={e => setSourceStyle(e.target.value)}>
                    {["Original Questions","Textbook Based","PYQ-style Practice","Model Questions","Conceptual Questions"].map(x => <option key={x}>{x}</option>)}
                  </select>
                </Field>
              </div>
              <label style={{ display:"flex", gap:8, alignItems:"center", marginTop:15, fontSize:12 }}>
                <input type="checkbox" checked={includeSolutions} onChange={e => setIncludeSolutions(e.target.checked)}/>
                Generate detailed step-by-step solutions
              </label>
            </Section>
          ) : (
            <Section title="02. Select Uploaded Book" subtitle="Planner & Books లో ముందుగా upload చేసిన PDF ఎంచుకోండి." icon={FileText}>
              <Field label="MATHEMATICS BOOK PDF">
                <select style={inputStyle} value={selectedBook} onChange={e => setSelectedBook(e.target.value)}>
                  <option value="">Select Uploaded Book</option>
                  {books.map(b => <option key={b.id || b.name} value={b.id || `book::${b.name}`}>{b.name}</option>)}
                </select>
              </Field>
              {!books.length && (
                <div className="notice" style={{ background:"#fff7ed", color:"#9a3412" }}>
                  Books కనిపించడం లేదు. ముందుగా Sidebar → Planner & Books → Select Book PDFs ద్వారా upload చేయండి.
                </div>
              )}
              <div className="fields" style={{ marginTop:14 }}>
                <Field label="MAXIMUM PAGES TO SCAN">
                  <select style={inputStyle} value={pageLimit} onChange={e => setPageLimit(Number(e.target.value))}>
                    {[10,20,30,50,75,100,150,200].map(n => <option key={n} value={n}>{n} Pages</option>)}
                  </select>
                </Field>
                <Field label="SCANNED PDF OCR">
                  <select style={inputStyle} value={ocrEnabled ? "yes" : "no"} onChange={e => setOcrEnabled(e.target.value === "yes")}>
                    <option value="yes">Enable English OCR</option>
                    <option value="no">Text PDFs only</option>
                  </select>
                </Field>
              </div>
              <div className="notice" style={{ background:"#eff6ff", color:"#1e40af" }}>
                <ScanText size={15} style={{ verticalAlign:"middle" }}/> Text PDF extraction works locally. Scanned PDF OCR needs English language data on first use. Large PDFs may take time.
              </div>
              <button className="primary" onClick={extractFromBook} disabled={extracting || !books.length}>
                {extracting ? <Loader2 size={16}/> : <Search size={16}/>}
                {extracting ? "Scanning PDF..." : "Extract Questions from Book"}
              </button>
              {progress && <p style={{ fontSize:12, color:"#315ceb", marginTop:12 }}>{progress}</p>}
            </Section>
          )}

          <Section title="03. Paper Details" subtitle="Document title and output." icon={FileText}>
            <Field label="DOCUMENT TITLE">
              <input style={inputStyle} value={title} onChange={e => setTitle(e.target.value)}/>
            </Field>
            <div style={{ display:"flex", gap:8, flexWrap:"wrap", marginTop:14 }}>
              <button className="secondary" onClick={resetForm}><RefreshCw size={14}/> Reset</button>
              {sourceMode === "online" && (
                <button className="primary" onClick={generateOnline} disabled={loading}>
                  {loading ? <Loader2 size={16}/> : <WandSparkles size={16}/>}
                  {loading ? "Generating..." : `Generate ${mode} Questions`}
                </button>
              )}
            </div>
          </Section>

          {error && <div className="notice" style={{ background:"#fff1f2", color:"#be123c" }}><AlertCircle size={15}/> {error}</div>}
          {notice && <div className="notice" style={{ background:"#ecfdf5", color:"#047857" }}><CheckCircle2 size={15}/> {notice}</div>}
        </div>

        <div className="no-print">
          <Section title="Paper Summary" subtitle="మీ ఎంపిక చేసిన వివరాలు." icon={Eye}>
            {[
              ["Mode",mode],["Source",sourceMode === "online" ? "Online AI" : "Uploaded Book"],
              ["Exam",examName],["Subject",subject],["Chapter",chapter || "Not selected"],
              ["Topic",topic || "Not selected"],["Subtopic",subtopic || "Not selected"],
              ["Questions",questions.length],["Difficulty",difficulty],["Type",questionType]
            ].map(([k,v]) => (
              <div key={k} style={{ display:"flex", justifyContent:"space-between", gap:8, padding:"9px 0", borderBottom:"1px solid #edf1f6", fontSize:11 }}>
                <span style={{ color:"#8996aa" }}>{k}</span><strong style={{ textAlign:"right" }}>{v}</strong>
              </div>
            ))}
          </Section>
          <Section title="Output Tools" subtitle="Final paper actions." icon={Download}>
            <button className="primary" style={{ width:"100%" }} onClick={printPaper}>
              <Download size={15}/> Print / Save as PDF
            </button>
            <button className="secondary" style={{ width:"100%", marginTop:9 }} onClick={() => setShowAnswers(!showAnswers)}>
              <Eye size={14}/> {showAnswers ? "Hide Answers & Solutions" : "Show Answers & Solutions"}
            </button>
            <p style={{ fontSize:11, color:"#8996aa", lineHeight:1.6 }}>
              Review questions before printing. Use your browser's Print → Save as PDF.
            </p>
          </Section>
        </div>
      </div>

      {sourceMode === "book" && candidates.length > 0 && (
        <div className="no-print">
          <Section title="04. Extracted Questions – Review & Select" subtitle="ప్రశ్నలను పరిశీలించి అవసరమైనవి select చేయండి." icon={ScanText}>
            <div style={{ display:"flex", gap:9, flexWrap:"wrap", marginBottom:13 }}>
              <input style={{ ...inputStyle, maxWidth:300 }} placeholder="Search extracted questions..." value={searchText} onChange={e => setSearchText(e.target.value)}/>
              <button className="secondary" onClick={() => setSelectedCandidates(filteredCandidates.map(q => q.id))}>Select Visible</button>
              <button className="secondary" onClick={() => setSelectedCandidates([])}>Clear Selection</button>
              <button className="primary" onClick={addSelectedToPaper}><Plus size={15}/> Add Selected ({selectedCandidates.length})</button>
            </div>
            {filteredCandidates.map((q, i) => (
              <div className="question-card" key={q.id}>
                <div style={{ display:"flex", justifyContent:"space-between", gap:10, alignItems:"center", marginBottom:10 }}>
                  <label style={{ display:"flex", gap:8, alignItems:"center", fontSize:12, fontWeight:800 }}>
                    <input type="checkbox" checked={selectedCandidates.includes(q.id)} onChange={() => toggleCandidate(q.id)}/>
                    Question {i + 1}
                  </label>
                  <span style={{ fontSize:10, color:"#64748b" }}>Page {q.page}</span>
                </div>
                <textarea value={q.question} onChange={e => updateCandidate(q.id,"question",e.target.value)}/>
                <div className="fields" style={{ marginTop:10 }}>
                  <Field label="ANSWER"><input style={inputStyle} value={q.answer} onChange={e => updateCandidate(q.id,"answer",e.target.value)} placeholder="Enter correct answer"/></Field>
                  <Field label="MARKS"><input style={inputStyle} type="number" value={q.marks} onChange={e => updateCandidate(q.id,"marks",Number(e.target.value))}/></Field>
                </div>
                <Field label="SOLUTION">
                  <textarea style={{ marginTop:10 }} value={q.solution} onChange={e => updateCandidate(q.id,"solution",e.target.value)} placeholder="Enter solution if available..."/>
                </Field>
              </div>
            ))}
          </Section>
        </div>
      )}

      {questions.length > 0 && (
        <div className="print-paper" style={{ background:"#fff", border:"1px solid #e7edf5", borderRadius:14, padding:20, marginTop:15 }}>
          <div style={{ textAlign:"center", borderBottom:"2px solid #172554", paddingBottom:13, marginBottom:16 }}>
            <h2 style={{ margin:"0 0 5px", fontSize:20 }}>{paperTitle || title}</h2>
            <div style={{ fontSize:11, color:"#64748b" }}>{examName} · {subject} · {chapter} · {topic}</div>
            <div style={{ fontSize:11, marginTop:6 }}>Questions: {questions.length} · Marks: {questions.reduce((s,q) => s + Number(q.marks || marks),0)}</div>
          </div>
          {questions.map((q,i) => (
            <div className="question-card" key={i}>
              <div style={{ display:"flex", justifyContent:"space-between", gap:8, fontSize:11, color:"#64748b", marginBottom:9 }}>
                <strong>Q{i+1}.</strong>
                <span>{q.marks || marks} Marks · {q.difficulty || difficulty}</span>
              </div>
              <div className="math-content" style={{ fontSize:14, lineHeight:1.9, whiteSpace:"pre-wrap" }}>
                <MathText text={q.question || ""}/>
              </div>
              {q.options && q.options.length > 0 && (
                <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:8, marginTop:10, fontSize:13 }}>
                  {q.options.map((option,j) => <div key={j}>({String.fromCharCode(65+j)}) <MathText text={option}/></div>)}
                </div>
              )}
              {showAnswers && (
                <div style={{ marginTop:13, padding:11, background:"#f8fafc", borderRadius:8, fontSize:12 }}>
                  <div><strong>Answer:</strong> {q.answer || "Not provided – verify manually."}</div>
                  <div style={{ marginTop:7, whiteSpace:"pre-wrap" }}><strong>Solution:</strong> {q.solution || "Not provided – add solution manually."}</div>
                </div>
              )}
              <div className="no-print" style={{ marginTop:10 }}>
                <label style={labelStyle}>EDIT QUESTION</label>
                <textarea value={q.question || ""} onChange={e => updateQuestion(i,"question",e.target.value)}/>
                <div className="fields" style={{ marginTop:8 }}>
                  <Field label="ANSWER"><input style={inputStyle} value={q.answer || ""} onChange={e => updateQuestion(i,"answer",e.target.value)}/></Field>
                  <Field label="SOLUTION"><input style={inputStyle} value={q.solution || ""} onChange={e => updateQuestion(i,"solution",e.target.value)}/></Field>
                </div>
                <button className="secondary" style={{ marginTop:9 }} onClick={() => setQuestions(old => old.filter((_,j) => j !== i))}>
                  <Trash2 size={13}/> Remove Question
                </button>
              </div>
              {q.source && <div style={{ fontSize:10, color:"#94a3b8", marginTop:8 }}>Source: {q.source}</div>}
            </div>
          ))}
          <div className="no-print" style={{ display:"flex", gap:9, flexWrap:"wrap", marginTop:15 }}>
            <button className="primary" onClick={printPaper}><Download size={15}/> Print / Save PDF</button>
            <button className="secondary" onClick={() => setShowAnswers(!showAnswers)}>{showAnswers ? "Hide Answers" : "Show Answers"}</button>
          </div>
        </div>
      )}
    </div>
  );
}
