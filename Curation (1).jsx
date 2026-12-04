
import React, { useMemo, useState } from "react";
import {
  Sparkles, BookOpen, Calculator, WandSparkles, RefreshCw,
  Download, Loader2, Eye, CheckCircle2, AlertCircle,
  FileText, ScanText, Trash2, Plus, Search, CheckSquare
} from "lucide-react";
import { InlineMath, BlockMath } from "react-katex";
import "katex/dist/katex.min.css";
import * as pdfjsLib from "pdfjs-dist";
import { createWorker } from "tesseract.js";
import { EXAMS, getChapters, getTopics, getSubtopics } from "./syllabusData";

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

function readLibrary() {
  try {
    return JSON.parse(localStorage.getItem(LIBRARY_KEY) || "{}");
  } catch {
    return {};
  }
}

function normalizeText(value) {
  return String(value || "")
    .toLowerCase()
    .replace(/&/g, " and ")
    .replace(/[^a-z0-9]+/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

/* Strip syllabus prefixes like "IA - ", "IIB - ", "Chapter 3 :" etc. */
function chapterCoreName(name) {
  return normalizeText(
    String(name || "")
      .replace(/^(i{1,3}[ab]?|chapter|unit|lesson|ch)\s*[-.:]?\s*\d*\s*[-.:]?\s*/i, "")
      .replace(/^\d+\s*[-.:)]\s*/, "")
  );
}

/* Fuzzy chapter match: exact, contains, core-name, token overlap */
function fuzzyChapterMatch(line, chapterName) {
  const nLine = normalizeText(line);
  const nChap = normalizeText(chapterName);
  const coreChap = chapterCoreName(chapterName);
  const coreLine = chapterCoreName(line);

  if (!nLine || !nChap) return false;
  if (nLine === nChap || nLine.includes(nChap) || nChap.includes(nLine)) return true;
  if (coreChap && (nLine.includes(coreChap) || coreLine === coreChap || coreLine.includes(coreChap))) return true;

  // token overlap (at least 60% of chapter tokens present in line)
  const chapTokens = coreChap.split(" ").filter(t => t.length > 2);
  if (chapTokens.length >= 1) {
    const hits = chapTokens.filter(t => nLine.includes(t)).length;
    if (hits / chapTokens.length >= 0.6) return true;
  }
  return false;
}

function MathText({ text = "" }) {
  const parts = String(text).split(
    /(\$\$[\s\S]+?\$\$|\$[^$\n]+?\$|\\\[[\s\S]+?\\\]|\\\([\s\S]+?\\\))/g
  );

  return (
    <span>
      {parts.map((part, i) => {
        if (part.startsWith("$$") || part.startsWith("\\[")) {
          return (
            <BlockMath
              key={i}
              math={part.startsWith("$$") ? part.slice(2, -2) : part.slice(2, -2)}
            />
          );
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
  width: "100%",
  padding: "11px 12px",
  border: "1px solid #dce4f0",
  borderRadius: 9,
  background: "#fff",
  color: "#172554",
  fontSize: 13,
  boxSizing: "border-box"
};

const labelStyle = {
  display: "block",
  fontSize: 10,
  fontWeight: 800,
  color: "#64748b",
  marginBottom: 7,
  letterSpacing: ".5px"
};

function Field({ label, children }) {
  return (
    <div>
      <label style={labelStyle}>{label}</label>
      {children}
    </div>
  );
}

function Section({ title, subtitle, icon: Icon, children }) {
  return (
    <section style={{
      background: "#fff",
      border: "1px solid #e7edf5",
      borderRadius: 14,
      padding: 18,
      marginBottom: 15,
      boxShadow: "0 4px 16px #17255408"
    }}>
      <div style={{
        display: "flex",
        gap: 10,
        alignItems: "center",
        marginBottom: 17
      }}>
        <div style={{
          width: 38,
          height: 38,
          borderRadius: 10,
          display: "grid",
          placeItems: "center",
          background: "#edf3ff",
          color: "#315ceb"
        }}>
          <Icon size={19} />
        </div>
        <div>
          <h3 style={{ margin: 0, fontSize: 15, color: "#172554" }}>
            {title}
          </h3>
          <p style={{
            margin: "4px 0 0",
            fontSize: 11,
            color: "#8996aa"
          }}>
            {subtitle}
          </p>
        </div>
      </div>
      {children}
    </section>
  );
}

/* PDF page text: preserve line structure for chapter-heading detection */
async function getPageText(page) {
  const content = await page.getTextContent();
  const rows = new Map();

  content.items.forEach(item => {
    const value = String(item.str || "").trim();
    if (!value) return;

    const y = Math.round(item.transform?.[5] || 0);
    if (!rows.has(y)) rows.set(y, []);
    rows.get(y).push(value);
  });

  return [...rows.entries()]
    .sort((a, b) => b[0] - a[0])
    .map(([, values]) => values.join(" ").trim())
    .filter(Boolean)
    .join("\n");
}

async function getOcrText(page, worker) {
  const viewport = page.getViewport({ scale: 1.8 });
  const canvas = document.createElement("canvas");
  const context = canvas.getContext("2d");

  canvas.width = viewport.width;
  canvas.height = viewport.height;

  await page.render({ canvasContext: context, viewport }).promise;

  const result = await worker.recognize(canvas);
  const text = result.data.text || "";

  canvas.width = 0;
  canvas.height = 0;

  return text;
}

function lineMatchesChapter(line, chapterName) {
  return fuzzyChapterMatch(line, chapterName);
}

/*
  Chapter heading detection (improved):
  - Checks top portion of page
  - Fuzzy match against syllabus chapter name
  - Custom keyword support
  - Numbered Chapter / Unit / Lesson / Exercise headings
*/
function isSelectedChapterHeading(pageText, chapterName, customKeyword) {
  const lines = String(pageText || "")
    .split("\n")
    .map(x => x.trim())
    .filter(Boolean);

  const topLines = lines.slice(0, Math.max(20, Math.ceil(lines.length * 0.55)));
  const keyword = customKeyword ? normalizeText(customKeyword) : "";

  return topLines.some(line => {
    if (keyword && normalizeText(line).includes(keyword)) return true;
    return fuzzyChapterMatch(line, chapterName);
  });
}

function isOtherChapterHeading(pageText, chapterName, allChapterNames, customKeyword) {
  const lines = String(pageText || "")
    .split("\n")
    .map(x => x.trim())
    .filter(Boolean);

  const topLines = lines.slice(0, Math.max(20, Math.ceil(lines.length * 0.55)));
  const selected = normalizeText(chapterName);
  const selectedCore = chapterCoreName(chapterName);
  const keyword = customKeyword ? normalizeText(customKeyword) : "";

  for (const line of topLines) {
    const normalizedLine = normalizeText(line);
    if (!normalizedLine) continue;

    // Skip if this line still matches selected chapter / keyword
    if (keyword && normalizedLine.includes(keyword)) continue;
    if (fuzzyChapterMatch(line, chapterName)) continue;

    // Numbered chapter / unit / lesson / exercise headings
    const numberedHeading =
      /^(chapter|unit|lesson|exercise|ch)\s*[-.:]?\s*\d+/i.test(line.trim());

    if (numberedHeading) return true;

    // Other syllabus chapter titles
    for (const otherName of allChapterNames) {
      const other = normalizeText(otherName);
      const otherCore = chapterCoreName(otherName);
      if (!other || other === selected) continue;
      if (otherCore && otherCore === selectedCore) continue;

      if (
        normalizedLine.includes(other) ||
        (otherCore && otherCore.length > 3 && normalizedLine.includes(otherCore))
      ) {
        return true;
      }
    }
  }

  return false;
}

/* Stronger question-block splitter for maths textbooks */
function splitQuestionCandidates(text, page, bookName) {
  const cleaned = String(text || "")
    .replace(/\r/g, "\n")
    .replace(/[ \t]+/g, " ")
    .replace(/\n{3,}/g, "\n\n");

  const lines = cleaned
    .split("\n")
    .map(x => x.trim())
    .filter(Boolean);

  // Patterns that typically start a new question
  const startRe = new RegExp(
    [
      "^\\(?\\d{1,3}\\)?[.)\\]]\\s*",       // 1.  1)  (1)  1]
      "^\\[\\d{1,3}\\]\\s*",                 // [1]
      "^Q(?:uestion)?\\s*\\d{1,3}[.):]\\s*", // Q1  Question 1.
      "^Ex(?:ercise)?\\s*\\d",               // Ex 1  Exercise 1
      "^Problem\\s*\\d",                     // Problem 1
      "^\\d{1,3}\\s*[-–—]\\s*"               // 1 -   1 –
    ].join("|"),
    "i"
  );

  // Avoid treating pure option lines as new questions when numbered A/B/C/D
  const optionOnlyRe = /^[A-Da-d][.)]\s+\S/;

  const starts = [];

  lines.forEach((line, index) => {
    if (optionOnlyRe.test(line) && !/^\d/.test(line)) return;
    if (startRe.test(line)) {
      // Prefer numbered question starts over lone A/B/C/D
      if (/^[A-D][.)]/i.test(line) && !/^\d/.test(line)) return;
      starts.push(index);
    }
  });

  const blocks = [];

  if (starts.length) {
    starts.forEach((start, i) => {
      const end = starts[i + 1] ?? lines.length;
      const block = lines.slice(start, end).join("\n").trim();

      // Keep meaningful blocks; allow longer multi-line questions
      if (block.length >= 10 && block.length <= 4000) {
        blocks.push({ text: block, page, bookName });
      }
    });
  } else {
    // Fallback: paragraph split
    const paragraphs = cleaned.split(/\n\s*\n/);
    paragraphs.forEach(block => {
      const value = block.trim();
      if (value.length > 20 && value.length < 2500) {
        // Prefer paragraphs that look like questions
        const looksLikeQ =
          /\?/.test(value) ||
          /\bfind\b|\bshow\b|\bprove\b|\bevaluate\b|\bsolve\b|\bcalculate\b|\bchoose\b/i.test(value) ||
          /[A-D][.)]\s/.test(value);
        if (looksLikeQ || value.length > 40) {
          blocks.push({ text: value, page, bookName });
        }
      }
    });
  }

  return blocks;
}

function matchesOptionalFilters(question, topic, subtopic) {
  const normalizedQuestion = normalizeText(question);

  const filters = [topic, subtopic]
    .filter(Boolean)
    .map(normalizeText)
    .filter(x => x.length > 2);

  if (!filters.length) return true;

  // Match if ANY filter token appears (more forgiving)
  return filters.some(term => {
    if (normalizedQuestion.includes(term)) return true;
    const tokens = term.split(" ").filter(t => t.length > 2);
    if (!tokens.length) return false;
    const hits = tokens.filter(t => normalizedQuestion.includes(t)).length;
    return hits / tokens.length >= 0.5;
  });
}

/* Better PDF text extraction – group by Y with tolerance */
async function getPageTextImproved(page) {
  const content = await page.getTextContent();
  const rows = new Map();

  content.items.forEach(item => {
    const value = String(item.str || "");
    if (!value.trim()) return;

    const y = Math.round((item.transform?.[5] || 0) / 3) * 3; // cluster nearby Y
    if (!rows.has(y)) rows.set(y, []);
    rows.get(y).push(value);
  });

  return [...rows.entries()]
    .sort((a, b) => b[0] - a[0])
    .map(([, values]) => values.join(" ").replace(/\s+/g, " ").trim())
    .filter(Boolean)
    .join("\n");
}

async function getOcrTextImproved(page, worker) {
  // Higher scale for better OCR on maths text
  const viewport = page.getViewport({ scale: 2.4 });
  const canvas = document.createElement("canvas");
  const context = canvas.getContext("2d");

  canvas.width = viewport.width;
  canvas.height = viewport.height;

  // White background helps OCR
  context.fillStyle = "#ffffff";
  context.fillRect(0, 0, canvas.width, canvas.height);

  await page.render({ canvasContext: context, viewport }).promise;

  const result = await worker.recognize(canvas);
  const text = result.data.text || "";

  canvas.width = 0;
  canvas.height = 0;

  return text;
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
    mode === "DPP"
      ? "Mathematics Daily Practice Paper"
      : "Mathematics Test Paper"
  );

  const [books] = useState(() => readLibrary().books || []);
  const [selectedBook, setSelectedBook] = useState("");
  const [ocrEnabled, setOcrEnabled] = useState(true);

  // Book extraction controls
  const [extractMode, setExtractMode] = useState("auto"); // auto | pages | whole
  const [pageStart, setPageStart] = useState(1);
  const [pageEnd, setPageEnd] = useState(20);
  const [customKeyword, setCustomKeyword] = useState("");
  const [forceOcr, setForceOcr] = useState(false);
  const [maxChapterPages, setMaxChapterPages] = useState(30); // auto mode cap

  const [extracting, setExtracting] = useState(false);
  const [progress, setProgress] = useState("");

  const [candidates, setCandidates] = useState([]);
  const [selectedCandidates, setSelectedCandidates] = useState([]);
  const [searchText, setSearchText] = useState("");
  const [debugPreview, setDebugPreview] = useState("");

  const [questions, setQuestions] = useState([]);
  const [paperTitle, setPaperTitle] = useState("");
  const [loading, setLoading] = useState(false);
  const [notice, setNotice] = useState("");
  const [error, setError] = useState("");
  const [showAnswers, setShowAnswers] = useState(true);

  const chapters = useMemo(() => getChapters(exam), [exam]);
  const topics = useMemo(() => getTopics(exam, chapter), [exam, chapter]);
  const subtopics = useMemo(
    () => getSubtopics(exam, chapter, topic),
    [exam, chapter, topic]
  );

  const examName = EXAMS.find(x => x.id === exam)?.name || exam;

  const allChapterNames = chapters.map(x => x.chapter);

  function updateQuestion(index, key, value) {
    setQuestions(old =>
      old.map((q, i) => i === index ? { ...q, [key]: value } : q)
    );
  }

  async function generateOnline() {
    setError("");
    setNotice("");

    if (!chapter || !topic) {
      setError("Online generation కోసం Chapter మరియు Topic ఎంపిక చేయండి.");
      return;
    }

    setLoading(true);
    setQuestions([]);

    try {
      const response = await fetch("/api/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          mode,
          exam: examName,
          subject,
          chapter,
          topic,
          subtopic,
          count,
          difficulty,
          questionType,
          marks,
          title,
          sourceStyle,
          includeSolutions
        })
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.error || "Question generation failed.");
      }

      setPaperTitle(data.paperTitle || title);

      setQuestions((data.questions || []).map((q, i) => ({
        ...q,
        questionNumber: i + 1,
        source: "Online"
      })));

      setNotice(`${(data.questions || []).length} questions generated.`);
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
    setDebugPreview("");

    if (extractMode === "auto" && !chapter && !customKeyword.trim()) {
      setError("Auto mode కోసం Chapter select చేయండి లేదా Custom keyword ఇవ్వండి.");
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
        throw new Error(
          "ఈ PDF browser storage లో లేదు. Planner & Books లో మళ్లీ upload చేయండి."
        );
      }

      setProgress("Opening PDF...");

      const buffer = await stored.blob.arrayBuffer();
      const pdf = await pdfjsLib.getDocument({
        data: new Uint8Array(buffer)
      }).promise;

      const totalPages = pdf.numPages;
      const pageTexts = new Map();
      const chapterCap = Math.max(5, Math.min(80, Number(maxChapterPages) || 30));

      // textOnly=true → skip OCR (fast chapter search)
      async function readPageText(pageNo, { textOnly = false } = {}) {
        const cacheKey = `${pageNo}:${textOnly || forceOcr ? "full" : "auto"}`;
        if (pageTexts.has(pageNo) && !textOnly) {
          return pageTexts.get(pageNo);
        }

        const page = await pdf.getPage(pageNo);
        let pageText = await getPageTextImproved(page);

        const needOcr =
          !textOnly &&
          (forceOcr || (ocrEnabled && pageText.trim().length < 40));

        if (needOcr) {
          if (!worker) {
            setProgress("Starting English OCR (first time may take a moment)...");
            worker = await createWorker("eng");
          }
          pageText = await getOcrTextImproved(page, worker);
        }

        if (!textOnly) pageTexts.set(pageNo, pageText);
        return pageText;
      }

      let startPage = 1;
      let endPage = totalPages + 1;

      // -------- MODE: AUTO (chapter heading detection) --------
      if (extractMode === "auto") {
        startPage = -1;
        endPage = -1;

        // Phase 1: FAST search with text layer only (no OCR) to find start
        for (let pageNo = 1; pageNo <= totalPages; pageNo++) {
          setProgress(
            `Finding chapter (fast scan): page ${pageNo} / ${totalPages}`
          );

          const pageText = await readPageText(pageNo, { textOnly: !forceOcr });

          if (isSelectedChapterHeading(pageText, chapter, customKeyword)) {
            startPage = pageNo;
            setProgress(`Chapter / keyword found on page ${pageNo}.`);
            break;
          }
        }

        // Phase 1b: soft fallback – core name anywhere in text
        if (startPage === -1) {
          const core = chapterCoreName(chapter) || normalizeText(customKeyword);
          if (core) {
            for (let pageNo = 1; pageNo <= totalPages; pageNo++) {
              setProgress(`Partial search "${core}": page ${pageNo} / ${totalPages}`);
              const pageText = await readPageText(pageNo, { textOnly: !forceOcr });
              if (normalizeText(pageText).includes(core)) {
                startPage = pageNo;
                setProgress(`Partial match on page ${pageNo}.`);
                break;
              }
            }
          }
        }

        if (startPage === -1) {
          throw new Error(
            `"${chapter || customKeyword}" heading PDFలో కనబడలేదు.\n\nTry:\n1) Custom keyword (book lo exact heading)\n2) Page Range mode\n3) Force OCR on cheyyandi (scanned PDF aithe)`
          );
        }

        // Phase 2: find next chapter OR stop at maxChapterPages
        const hardLimit = Math.min(startPage + chapterCap - 1, totalPages);
        endPage = hardLimit + 1; // default: capped range

        for (let pageNo = startPage + 1; pageNo <= hardLimit; pageNo++) {
          setProgress(
            `Finding chapter end: page ${pageNo} / ${hardLimit} (max ${chapterCap} pages)`
          );

          const pageText = await readPageText(pageNo, { textOnly: !forceOcr });

          if (
            isOtherChapterHeading(pageText, chapter, allChapterNames, customKeyword)
          ) {
            endPage = pageNo;
            setProgress(`Next chapter detected on page ${pageNo}. Stopping.`);
            break;
          }
        }
      }

      // -------- MODE: PAGE RANGE --------
      if (extractMode === "pages") {
        startPage = Math.max(1, Number(pageStart) || 1);
        endPage = Math.min(totalPages, Number(pageEnd) || totalPages) + 1;
        if (startPage > totalPages) {
          throw new Error(`PDF has only ${totalPages} pages.`);
        }
      }

      // -------- MODE: WHOLE BOOK --------
      if (extractMode === "whole") {
        startPage = 1;
        // Safety: whole book also respects a soft cap unless user sets high max
        const wholeCap = Math.min(totalPages, Math.max(chapterCap, 50));
        endPage = wholeCap + 1;
        if (totalPages > wholeCap) {
          setNotice(
            `Whole book has ${totalPages} pages. Safety cap: first ${wholeCap} pages only. Page Range use chesi exact range ivvandi.`
          );
        }
      }

      const lastPage = Math.min(endPage - 1, totalPages);
      let found = [];
      const previewChunks = [];

      for (let pageNo = startPage; pageNo <= lastPage; pageNo++) {
        setProgress(
          `Extracting questions: page ${pageNo} / ${lastPage}`
        );

        // Extraction phase: allow OCR as configured
        const pageText = await readPageText(pageNo, { textOnly: false });

        if (previewChunks.length < 3 && pageText.trim()) {
          previewChunks.push(
            `--- Page ${pageNo} ---\n${pageText.slice(0, 500)}`
          );
        }

        const pageQuestions = splitQuestionCandidates(
          pageText,
          pageNo,
          stored.name
        );

        found = found.concat(pageQuestions);
      }

      if (worker) {
        await worker.terminate();
        worker = null;
      }

      setDebugPreview(previewChunks.join("\n\n"));

      const filtered = found.filter(item =>
        matchesOptionalFilters(item.text, topic, subtopic)
      );

      // Deduplicate near-identical blocks
      const seen = new Set();
      const unique = filtered.filter(item => {
        const key = normalizeText(item.text).slice(0, 120);
        if (seen.has(key)) return false;
        seen.add(key);
        return true;
      });

      const finalList = unique.map((item, i) => ({
        id: `${selectedBook}-${item.page}-${i}-${Date.now()}`,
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
        `Pages ${startPage}–${lastPage} scanned · ${found.length} raw blocks · ${finalList.length} questions after filter.`
      );

      if (!finalList.length) {
        setError(
          "Question blocks కనబడలేదు.\n\nTips:\n• Force OCR on cheyyandi (scanned book)\n• Page Range try cheyyandi\n• Custom keyword lo book heading type cheyyandi\n• Debug preview lo text clear ga unda chudandi"
        );
      }
    } catch (err) {
      if (worker) {
        await worker.terminate().catch(() => {});
      }
      setError(err.message || "PDF extraction failed.");
    } finally {
      setExtracting(false);
      setProgress("");
    }
  }

  function toggleCandidate(id) {
    setSelectedCandidates(old =>
      old.includes(id)
        ? old.filter(x => x !== id)
        : [...old, id]
    );
  }

  function selectAllCandidates() {
    setSelectedCandidates(filteredCandidates.map(q => q.id));
  }

  function clearSelection() {
    setSelectedCandidates([]);
  }

  function updateCandidate(id, key, value) {
    setCandidates(old =>
      old.map(q => q.id === id ? { ...q, [key]: value } : q)
    );
  }

  function addSelectedToPaper() {
    const selected = candidates.filter(q =>
      selectedCandidates.includes(q.id)
    );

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
    setNotice(
      `${selected.length} questions added to ${mode}.`
    );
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
    `${q.question} ${q.page} ${q.bookName}`
      .toLowerCase()
      .includes(searchText.toLowerCase())
  );

  const allVisibleSelected =
    filteredCandidates.length > 0 &&
    filteredCandidates.every(q => selectedCandidates.includes(q.id));

  return (
    <div
      className="curation-page"
      style={{ color: "#172554", fontFamily: "Arial,sans-serif" }}
    >
      <style>{`
        .curation-page * { box-sizing:border-box; }
        .curation-page button { font-family:inherit; cursor:pointer; }
        .curation-grid {
          display:grid;
          grid-template-columns:minmax(0,1.2fr) minmax(260px,.8fr);
          gap:16px;
          align-items:start;
        }
        .fields {
          display:grid;
          grid-template-columns:1fr 1fr;
          gap:14px;
        }
        .primary {
          border:0;
          background:#315ceb;
          color:white;
          padding:12px 16px;
          border-radius:9px;
          font-size:12px;
          font-weight:800;
          display:inline-flex;
          align-items:center;
          justify-content:center;
          gap:8px;
        }
        .primary:disabled { opacity:.55; cursor:not-allowed; }
        .secondary {
          border:1px solid #dce4f0;
          background:white;
          color:#475569;
          padding:10px 13px;
          border-radius:9px;
          font-size:12px;
          font-weight:750;
          display:inline-flex;
          align-items:center;
          justify-content:center;
          gap:7px;
        }
        .mode-btn {
          flex:1;
          min-width:180px;
          padding:14px;
          border-radius:10px;
          border:1px solid #dce4f0;
          background:#fff;
          color:#475569;
          text-align:left;
        }
        .mode-btn.active {
          border:2px solid #315ceb;
          background:#edf3ff;
          color:#2448bd;
        }
        .question-card {
          border:1px solid #e7edf5;
          border-radius:12px;
          padding:15px;
          margin:12px 0;
          background:white;
          break-inside:avoid;
        }
        .question-card textarea {
          width:100%;
          min-height:85px;
          padding:10px;
          border:1px solid #dce4f0;
          border-radius:8px;
          font:13px Arial;
          color:#172554;
          resize:vertical;
        }
        .notice {
          padding:12px;
          margin:12px 0;
          border-radius:9px;
          font-size:12px;
          line-height:1.6;
        }
        .candidate-meta {
          display:flex;
          align-items:center;
          flex-wrap:wrap;
          gap:8px;
          color:#64748b;
          font-size:10px;
        }
        .candidate-meta span {
          background:#f1f5f9;
          padding:5px 8px;
          border-radius:6px;
        }
        @media(max-width:850px) {
          .curation-grid { grid-template-columns:1fr; }
        }
        @media(max-width:540px) {
          .fields { grid-template-columns:1fr; }
        }
        @media print {
          body { background:white !important; }
          .no-print { display:none !important; }
          .question-card { border:0; border-bottom:1px solid #ddd; }
          .question-card textarea { border:0; }
          @page { size:A4; margin:16mm; }
        }
      `}</style>

      <div
        className="no-print"
        style={{
          padding:22,
          borderRadius:16,
          color:"#fff",
          background:"linear-gradient(115deg,#101d43,#244a9d,#315ceb)",
          marginBottom:17
        }}
      >
        <div style={{
          display:"flex",
          gap:7,
          alignItems:"center",
          color:"#ffe08a",
          fontSize:10,
          fontWeight:800
        }}>
          <Sparkles size={15} /> PRAVEEN SIR MATHS ACADEMY
        </div>

        <h1 style={{ margin:"12px 0 6px", fontSize:25 }}>
          {mode === "DPP" ? "DPP Curation Studio" : "Test Curation Studio"}
        </h1>

        <p style={{
          margin:0,
          color:"#dbeafe",
          fontSize:12,
          lineHeight:1.7
        }}>
          Curate questions from online AI or your uploaded Mathematics books.
        </p>
      </div>

      <div
        className="no-print"
        style={{
          display:"flex",
          gap:10,
          flexWrap:"wrap",
          marginBottom:16
        }}
      >
        <button
          className={`mode-btn ${sourceMode === "online" ? "active" : ""}`}
          onClick={() => setSourceMode("online")}
        >
          <Sparkles size={18} />
          <div style={{ fontWeight:800, marginTop:7 }}>
            Online Fresh Questions
          </div>
          <div style={{ fontSize:11, marginTop:4 }}>
            Generate new questions using Gemini AI.
          </div>
        </button>

        <button
          className={`mode-btn ${sourceMode === "book" ? "active" : ""}`}
          onClick={() => setSourceMode("book")}
        >
          <BookOpen size={18} />
          <div style={{ fontWeight:800, marginTop:7 }}>
            Uploaded Book PDF
          </div>
          <div style={{ fontSize:11, marginTop:4 }}>
            Extract questions from your saved books.
          </div>
        </button>
      </div>

      <div className="curation-grid">
        <div className="no-print">
          <Section
            title="01. Select Syllabus"
            subtitle={`6 exams · ${chapters.length} chapters loaded for ${examName}`}
            icon={BookOpen}
          >
            <div className="fields">
              <Field label={`EXAM (${EXAMS.length})`}>
                <select
                  style={inputStyle}
                  value={exam}
                  onChange={e => {
                    setExam(e.target.value);
                    setChapter("");
                    setTopic("");
                    setSubtopic("");
                  }}
                >
                  {EXAMS.map(x => (
                    <option key={x.id} value={x.id}>{x.name}</option>
                  ))}
                </select>
              </Field>

              <Field label="SUBJECT">
                <select
                  style={inputStyle}
                  value={subject}
                  onChange={e => setSubject(e.target.value)}
                >
                  <option>Mathematics</option>
                </select>
              </Field>

              <Field label={`CHAPTER * (${chapters.length})`}>
                <select
                  style={inputStyle}
                  value={chapter}
                  onChange={e => {
                    const next = e.target.value;
                    setChapter(next);
                    setTopic("");
                    setSubtopic("");
                    // Auto-select first topic when chapter has topics
                    const nextTopics = getTopics(exam, next);
                    if (nextTopics.length === 1) {
                      setTopic(nextTopics[0].topic);
                      const subs = getSubtopics(exam, next, nextTopics[0].topic);
                      if (subs.length === 1) setSubtopic(subs[0]);
                    }
                  }}
                >
                  <option value="">Select Chapter</option>
                  {chapters.map(x => (
                    <option key={x.chapter} value={x.chapter}>
                      {x.chapter}
                      {Array.isArray(x.topics) ? ` (${x.topics.length} topics)` : ""}
                    </option>
                  ))}
                </select>
              </Field>

              <Field label={`TOPIC ${sourceMode === "online" ? "*" : ""} (${topics.length})`}>
                <select
                  style={inputStyle}
                  value={topic}
                  disabled={!chapter}
                  onChange={e => {
                    const next = e.target.value;
                    setTopic(next);
                    setSubtopic("");
                    if (next) {
                      const subs = getSubtopics(exam, chapter, next);
                      if (subs.length === 1) setSubtopic(subs[0]);
                    }
                  }}
                >
                  <option value="">
                    {!chapter
                      ? "First select chapter"
                      : topics.length
                        ? "Select Topic"
                        : "No topics in syllabus"}
                  </option>
                  {topics.map(x => (
                    <option key={x.topic} value={x.topic}>
                      {x.topic}
                      {Array.isArray(x.subtopics) ? ` (${x.subtopics.length})` : ""}
                    </option>
                  ))}
                </select>
              </Field>

              <Field label={`SUBTOPIC (${subtopics.length})`}>
                <select
                  style={inputStyle}
                  value={subtopic}
                  disabled={!topic}
                  onChange={e => setSubtopic(e.target.value)}
                >
                  <option value="">
                    {!topic
                      ? "First select topic"
                      : subtopics.length
                        ? "All Subtopics"
                        : "No subtopics"}
                  </option>
                  {subtopics.map(x => (
                    <option key={x} value={x}>{x}</option>
                  ))}
                </select>
              </Field>
            </div>

            <div className="notice" style={{
              background:"#f0fdf4",
              color:"#166534",
              marginTop:14,
              marginBottom:0
            }}>
              <strong>Syllabus cascade:</strong> Exam → Chapter → Topic → Subtopic.
              {" "}TG IPE, AP IPE, TG EAPCET, AP EAPCET, JEE Main, JEE Advanced — anni loaded.
              {chapter && (
                <span> Selected chapter lo <strong>{topics.length}</strong> topics
                  {topic ? `, selected topic lo ${subtopics.length} subtopics` : ""}.
                </span>
              )}
            </div>

            {sourceMode === "book" && (
              <div className="notice" style={{
                background:"#eff6ff",
                color:"#1e40af",
                marginBottom:0
              }}>
                <strong>Book extraction:</strong> Auto mode chapter heading detect చేస్తుంది.
                Match కాకపోతే Custom keyword / Page Range / Whole Book use చేయండి.
                Topic / Subtopic optional – empty unte chapter lo anni questions vastayi.
              </div>
            )}
          </Section>

          {sourceMode === "online" ? (
            <Section
              title="02. Online Question Settings"
              subtitle="Gemini AI ద్వారా కొత్త ప్రశ్నలు."
              icon={Calculator}
            >
              <div className="fields">
                <Field label="NUMBER OF QUESTIONS">
                  <select
                    style={inputStyle}
                    value={count}
                    onChange={e => setCount(Number(e.target.value))}
                  >
                    {[5,10,15,20,25,30,40,50].map(n => (
                      <option key={n} value={n}>{n}</option>
                    ))}
                  </select>
                </Field>

                <Field label="DIFFICULTY">
                  <select
                    style={inputStyle}
                    value={difficulty}
                    onChange={e => setDifficulty(e.target.value)}
                  >
                    {["Easy","Medium","Hard","Mixed"].map(x => (
                      <option key={x}>{x}</option>
                    ))}
                  </select>
                </Field>

                <Field label="QUESTION TYPE">
                  <select
                    style={inputStyle}
                    value={questionType}
                    onChange={e => setQuestionType(e.target.value)}
                  >
                    {["MCQ","Integer","VSAQ","SAQ","LAQ","Mixed"].map(x => (
                      <option key={x}>{x}</option>
                    ))}
                  </select>
                </Field>

                <Field label="MARKS PER QUESTION">
                  <select
                    style={inputStyle}
                    value={marks}
                    onChange={e => setMarks(Number(e.target.value))}
                  >
                    {[1,2,3,4,5,6,8,10].map(x => (
                      <option key={x} value={x}>{x} Marks</option>
                    ))}
                  </select>
                </Field>

                <Field label="QUESTION SOURCE STYLE">
                  <select
                    style={inputStyle}
                    value={sourceStyle}
                    onChange={e => setSourceStyle(e.target.value)}
                  >
                    {[
                      "Original Questions",
                      "Textbook Based",
                      "PYQ-style Practice",
                      "Model Questions",
                      "Conceptual Questions"
                    ].map(x => <option key={x}>{x}</option>)}
                  </select>
                </Field>
              </div>

              <label style={{
                display:"flex",
                gap:8,
                alignItems:"center",
                marginTop:15,
                fontSize:12
              }}>
                <input
                  type="checkbox"
                  checked={includeSolutions}
                  onChange={e => setIncludeSolutions(e.target.checked)}
                />
                Generate detailed step-by-step solutions
              </label>
            </Section>
          ) : (
            <Section
              title="02. Select Uploaded Book"
              subtitle="Planner & Books లో upload చేసిన PDF ఎంచుకోండి. Extraction modes improved."
              icon={FileText}
            >
              <Field label="MATHEMATICS BOOK PDF">
                <select
                  style={inputStyle}
                  value={selectedBook}
                  onChange={e => setSelectedBook(e.target.value)}
                >
                  <option value="">Select Uploaded Book</option>
                  {books.map(b => (
                    <option
                      key={b.id || b.name}
                      value={b.id || `book::${b.name}`}
                    >
                      {b.name}
                    </option>
                  ))}
                </select>
              </Field>

              {!books.length && (
                <div className="notice" style={{
                  background:"#fff7ed",
                  color:"#9a3412"
                }}>
                  Books కనిపించడం లేదు. Sidebar → Planner & Books లో PDF upload చేయండి.
                </div>
              )}

              <div className="fields" style={{ marginTop:14 }}>
                <Field label="EXTRACTION MODE">
                  <select
                    style={inputStyle}
                    value={extractMode}
                    onChange={e => setExtractMode(e.target.value)}
                  >
                    <option value="auto">Auto – Chapter heading detect</option>
                    <option value="pages">Manual Page Range</option>
                    <option value="whole">Whole Book (all pages)</option>
                  </select>
                </Field>

                <Field label="OCR MODE">
                  <select
                    style={inputStyle}
                    value={forceOcr ? "force" : ocrEnabled ? "auto" : "off"}
                    onChange={e => {
                      const v = e.target.value;
                      setForceOcr(v === "force");
                      setOcrEnabled(v !== "off");
                    }}
                  >
                    <option value="auto">Auto OCR (if little text)</option>
                    <option value="force">Force OCR every page</option>
                    <option value="off">Text layer only (no OCR)</option>
                  </select>
                </Field>
              </div>

              {extractMode === "auto" && (
                <div style={{ marginTop:14 }}>
                  <div className="fields">
                    <Field label="CUSTOM KEYWORD (optional)">
                      <input
                        style={inputStyle}
                        value={customKeyword}
                        onChange={e => setCustomKeyword(e.target.value)}
                        placeholder='e.g. "Chapter 6 Circle"'
                      />
                    </Field>
                    <Field label="MAX PAGES FROM CHAPTER">
                      <select
                        style={inputStyle}
                        value={maxChapterPages}
                        onChange={e => setMaxChapterPages(Number(e.target.value))}
                      >
                        {[10, 15, 20, 25, 30, 40, 50, 60].map(n => (
                          <option key={n} value={n}>{n} pages max</option>
                        ))}
                      </select>
                    </Field>
                  </div>
                  <p style={{ fontSize:11, color:"#8793a5", marginTop:8, lineHeight:1.6 }}>
                    Chapter find ayina tarvata next chapter / max pages daggara stop avuthundi.
                    Full book scan avvadu. Exact pages thelisithe <strong>Page Range</strong> mode better.
                  </p>
                </div>
              )}

              {extractMode === "pages" && (
                <div className="fields" style={{ marginTop:14 }}>
                  <Field label="START PAGE">
                    <input
                      type="number"
                      min={1}
                      style={inputStyle}
                      value={pageStart}
                      onChange={e => setPageStart(Number(e.target.value) || 1)}
                    />
                  </Field>
                  <Field label="END PAGE">
                    <input
                      type="number"
                      min={1}
                      style={inputStyle}
                      value={pageEnd}
                      onChange={e => setPageEnd(Number(e.target.value) || 1)}
                    />
                  </Field>
                </div>
              )}

              <div className="notice" style={{
                background:"#eff6ff",
                color:"#1e40af",
                marginTop:14
              }}>
                <ScanText size={15} style={{ verticalAlign:"middle" }} />
                {" "}
                <strong>Tips:</strong> Auto mode ippudu full book scan cheyadu — chapter start nundi max pages / next chapter daggara stop.
                Exact pages thelisithe <strong>Page Range</strong> use cheyyandi (fastest).
                Scanned PDF → Force OCR.
              </div>

              <button
                className="primary"
                onClick={extractFromBook}
                disabled={
                  extracting ||
                  !books.length ||
                  !selectedBook ||
                  (extractMode === "auto" && !chapter && !customKeyword.trim())
                }
                style={{ marginTop:12 }}
              >
                {extracting ? <Loader2 size={16} className="spin" /> : <Search size={16} />}
                {extracting ? "Scanning PDF..." : "Extract Questions from Book"}
              </button>

              {progress && (
                <p style={{
                  fontSize:12,
                  color:"#315ceb",
                  marginTop:12,
                  lineHeight:1.6
                }}>
                  {progress}
                </p>
              )}

              {debugPreview && (
                <details style={{ marginTop:14 }}>
                  <summary style={{ cursor:"pointer", fontSize:12, fontWeight:700, color:"#475569" }}>
                    Debug: first pages text preview
                  </summary>
                  <pre style={{
                    marginTop:8,
                    padding:12,
                    background:"#f8fafc",
                    border:"1px solid #e2e8f0",
                    borderRadius:8,
                    fontSize:11,
                    whiteSpace:"pre-wrap",
                    maxHeight:220,
                    overflow:"auto",
                    color:"#334155"
                  }}>
                    {debugPreview}
                  </pre>
                </details>
              )}
            </Section>
          )}

          <Section
            title="03. Paper Details"
            subtitle="Document title and output."
            icon={FileText}
          >
            <Field label="DOCUMENT TITLE">
              <input
                style={inputStyle}
                value={title}
                onChange={e => setTitle(e.target.value)}
              />
            </Field>

            <div style={{
              display:"flex",
              gap:8,
              flexWrap:"wrap",
              marginTop:14
            }}>
              <button className="secondary" onClick={resetForm}>
                <RefreshCw size={14} /> Reset
              </button>

              {sourceMode === "online" && (
                <button
                  className="primary"
                  onClick={generateOnline}
                  disabled={loading}
                >
                  {loading ? <Loader2 size={16} /> : <WandSparkles size={16} />}
                  {loading ? "Generating..." : `Generate ${mode} Questions`}
                </button>
              )}
            </div>
          </Section>

          {error && (
            <div className="notice" style={{
              background:"#fff1f2",
              color:"#be123c"
            }}>
              <AlertCircle size={15} /> {error}
            </div>
          )}

          {notice && (
            <div className="notice" style={{
              background:"#ecfdf5",
              color:"#047857"
            }}>
              <CheckCircle2 size={15} /> {notice}
            </div>
          )}
        </div>

        <div className="no-print">
          <Section
            title="Paper Summary"
            subtitle="మీ ఎంపిక చేసిన వివరాలు."
            icon={Eye}
          >
            {[
              ["Mode", mode],
              ["Source", sourceMode === "online" ? "Online AI" : "Uploaded Book"],
              ["Exam", examName],
              ["Subject", subject],
              ["Chapter", chapter || "Not selected"],
              ["Topic", topic || "All Topics"],
              ["Subtopic", subtopic || "All Subtopics"],
              ["Selected", selectedCandidates.length],
              ["Paper Questions", questions.length],
              ["Difficulty", difficulty],
              ["Type", questionType]
            ].map(([k,v]) => (
              <div
                key={k}
                style={{
                  display:"flex",
                  justifyContent:"space-between",
                  gap:8,
                  padding:"9px 0",
                  borderBottom:"1px solid #edf1f6",
                  fontSize:11
                }}
              >
                <span style={{ color:"#8996aa" }}>{k}</span>
                <strong style={{ textAlign:"right" }}>{v}</strong>
              </div>
            ))}
          </Section>

          <Section
            title="Output Tools"
            subtitle="Final paper actions."
            icon={Download}
          >
            <button
              className="primary"
              style={{ width:"100%" }}
              onClick={printPaper}
            >
              <Download size={15} /> Print / Save as PDF
            </button>

            <button
              className="secondary"
              style={{ width:"100%", marginTop:9 }}
              onClick={() => setShowAnswers(!showAnswers)}
            >
              <Eye size={14} />
              {showAnswers ? "Hide Answers & Solutions" : "Show Answers & Solutions"}
            </button>

            <p style={{
              fontSize:11,
              color:"#8996aa",
              lineHeight:1.6
            }}>
              Review questions before printing. Use browser Print → Save as PDF.
            </p>
          </Section>
        </div>
      </div>

      {sourceMode === "book" && candidates.length > 0 && (
        <div className="no-print">
          <Section
            title="04. Extracted Questions – Review & Select"
            subtitle="ప్రశ్నలను పరిశీలించి అవసరమైనవి select చేయండి."
            icon={ScanText}
          >
            <div style={{
              display:"flex",
              gap:9,
              flexWrap:"wrap",
              marginBottom:13
            }}>
              <input
                style={{ ...inputStyle, maxWidth:300 }}
                placeholder="Search questions or PDF name..."
                value={searchText}
                onChange={e => setSearchText(e.target.value)}
              />

              <button
                className="secondary"
                onClick={allVisibleSelected ? clearSelection : selectAllCandidates}
              >
                <CheckSquare size={14} />
                {allVisibleSelected ? "Clear Visible" : "Select All"}
              </button>

              <button className="secondary" onClick={clearSelection}>
                Clear Selection
              </button>

              <button
                className="primary"
                onClick={addSelectedToPaper}
                disabled={!selectedCandidates.length}
              >
                <Plus size={15} />
                Add Selected to {mode} ({selectedCandidates.length})
              </button>
            </div>

            <div style={{
              fontSize:11,
              color:"#64748b",
              marginBottom:12
            }}>
              Showing {filteredCandidates.length} of {candidates.length} questions
              {" · "}
              {selectedCandidates.length} selected
            </div>

            {filteredCandidates.map((q, i) => (
              <div className="question-card" key={q.id}>
                <div style={{
                  display:"flex",
                  justifyContent:"space-between",
                  gap:10,
                  alignItems:"center",
                  flexWrap:"wrap",
                  marginBottom:10
                }}>
                  <label style={{
                    display:"flex",
                    gap:8,
                    alignItems:"center",
                    fontSize:12,
                    fontWeight:800
                  }}>
                    <input
                      type="checkbox"
                      checked={selectedCandidates.includes(q.id)}
                      onChange={() => toggleCandidate(q.id)}
                    />
                    Question {i + 1}
                  </label>

                  <div className="candidate-meta">
                    <span><FileText size={12} /> {q.bookName}</span>
                    <span>PDF Page: {q.page}</span>
                  </div>
                </div>

                <textarea
                  value={q.question}
                  onChange={e => updateCandidate(q.id, "question", e.target.value)}
                />

                <div className="fields" style={{ marginTop:10 }}>
                  <Field label="ANSWER">
                    <input
                      style={inputStyle}
                      value={q.answer}
                      onChange={e => updateCandidate(q.id, "answer", e.target.value)}
                      placeholder="Enter correct answer"
                    />
                  </Field>

                  <Field label="MARKS">
                    <input
                      style={inputStyle}
                      type="number"
                      value={q.marks}
                      onChange={e => updateCandidate(q.id, "marks", Number(e.target.value))}
                    />
                  </Field>
                </div>

                <Field label="SOLUTION">
                  <textarea
                    style={{ marginTop:10 }}
                    value={q.solution}
                    onChange={e => updateCandidate(q.id, "solution", e.target.value)}
                    placeholder="Enter solution if available..."
                  />
                </Field>
              </div>
            ))}
          </Section>
        </div>
      )}

      {questions.length > 0 && (
        <div
          className="print-paper"
          style={{
            background:"#fff",
            border:"1px solid #e7edf5",
            borderRadius:14,
            padding:20,
            marginTop:15
          }}
        >
          <div style={{
            textAlign:"center",
            borderBottom:"2px solid #172554",
            paddingBottom:13,
            marginBottom:16
          }}>
            <h2 style={{ margin:"0 0 5px", fontSize:20 }}>
              {paperTitle || title}
            </h2>

            <div style={{ fontSize:11, color:"#64748b" }}>
              {examName} · {subject} · {chapter} · {topic}
            </div>

            <div style={{ fontSize:11, marginTop:6 }}>
              Questions: {questions.length}
              {" · "}
              Marks: {questions.reduce(
                (s,q) => s + Number(q.marks || marks),
                0
              )}
            </div>
          </div>

          {questions.map((q,i) => (
            <div className="question-card" key={i}>
              <div style={{
                display:"flex",
                justifyContent:"space-between",
                gap:8,
                fontSize:11,
                color:"#64748b",
                marginBottom:9
              }}>
                <strong>Q{i+1}.</strong>
                <span>{q.marks || marks} Marks · {q.difficulty || difficulty}</span>
              </div>

              <div style={{
                fontSize:14,
                lineHeight:1.9,
                whiteSpace:"pre-wrap"
              }}>
                <MathText text={q.question || ""} />
              </div>

              {q.options && q.options.length > 0 && (
                <div style={{
                  display:"grid",
                  gridTemplateColumns:"1fr 1fr",
                  gap:8,
                  marginTop:10,
                  fontSize:13
                }}>
                  {q.options.map((option,j) => (
                    <div key={j}>
                      ({String.fromCharCode(65+j)}) <MathText text={option} />
                    </div>
                  ))}
                </div>
              )}

              {showAnswers && (
                <div style={{
                  marginTop:13,
                  padding:11,
                  background:"#f8fafc",
                  borderRadius:8,
                  fontSize:12
                }}>
                  <div>
                    <strong>Answer:</strong> {q.answer || "Not provided – verify manually."}
                  </div>
                  <div style={{
                    marginTop:7,
                    whiteSpace:"pre-wrap"
                  }}>
                    <strong>Solution:</strong> {q.solution || "Not provided – add solution manually."}
                  </div>
                </div>
              )}

              <div className="no-print" style={{ marginTop:10 }}>
                <label style={labelStyle}>EDIT QUESTION</label>

                <textarea
                  value={q.question || ""}
                  onChange={e => updateQuestion(i, "question", e.target.value)}
                />

                <div className="fields" style={{ marginTop:8 }}>
                  <Field label="ANSWER">
                    <input
                      style={inputStyle}
                      value={q.answer || ""}
                      onChange={e => updateQuestion(i, "answer", e.target.value)}
                    />
                  </Field>

                  <Field label="SOLUTION">
                    <input
                      style={inputStyle}
                      value={q.solution || ""}
                      onChange={e => updateQuestion(i, "solution", e.target.value)}
                    />
                  </Field>
                </div>

                <button
                  className="secondary"
                  style={{ marginTop:9 }}
                  onClick={() => setQuestions(old =>
                    old.filter((_,j) => j !== i)
                  )}
                >
                  <Trash2 size={13} /> Remove Question
                </button>
              </div>

              {q.source && (
                <div style={{
                  fontSize:10,
                  color:"#94a3b8",
                  marginTop:8
                }}>
                  Source: {q.source}
                </div>
              )}
            </div>
          ))}

          <div className="no-print" style={{
            display:"flex",
            gap:9,
            flexWrap:"wrap",
            marginTop:15
          }}>
            <button className="primary" onClick={printPaper}>
              <Download size={15} /> Print / Save PDF
            </button>

            <button
              className="secondary"
              onClick={() => setShowAnswers(!showAnswers)}
            >
              {showAnswers ? "Hide Answers" : "Show Answers"}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
