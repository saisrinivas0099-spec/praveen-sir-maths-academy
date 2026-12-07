
import React, { useMemo, useState } from "react";
import {
  Sparkles, BookOpen, Calculator, WandSparkles, RefreshCw,
  Download, Loader2, Eye, CheckCircle2, AlertCircle,
  FileText, ScanText, Trash2, Plus, Search, CheckSquare, ChevronDown
} from "lucide-react";

import { InlineMath, BlockMath } from "react-katex";
import "katex/dist/katex.min.css";
import * as pdfjsLib from "pdfjs-dist";
import { createWorker } from "tesseract.js";

import {
  EXAMS,
  getChapters,
  getTopics,
  getSubtopics
} from "./syllabusData";

pdfjsLib.GlobalWorkerOptions.workerSrc = new URL(
  "pdfjs-dist/build/pdf.worker.min.mjs",
  import.meta.url
).toString();

const DB_NAME = "PSMA_Files_DB";
const STORE_NAME = "uploadedFiles";
const LIBRARY_KEY = "psma-planner-books-v1";

// ======================================================
// STORAGE
// ======================================================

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
    return JSON.parse(
      localStorage.getItem(LIBRARY_KEY) || "{}"
    );
  } catch {
    return {};
  }
}

// ======================================================
// TEXT UTILITIES
// ======================================================

function cleanText(value) {
  return String(value || "")
    .replace(/\r/g, "\n")
    .replace(/[ \t]+/g, " ")
    .trim();
}

function normalizeText(value) {
  return String(value || "")
    .toLowerCase()
    .replace(/&/g, " and ")
    .replace(/[^a-z0-9]+/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function uniqueQuestions(list) {
  const seen = new Set();

  return list.filter(item => {
    const key = normalizeText(item.question);

    if (!key || seen.has(key)) return false;

    seen.add(key);
    return true;
  });
}

// ======================================================
// ANSWER KEY UTILITIES
// ======================================================

function getAnswerKeyLabel(answer, options = []) {
  const value = String(answer || "").trim();

  if (!value) return "—";

  const letterMatch = value.match(
    /^(?:option\s*)?[\(\[]?([A-D])[\)\].:]?$/i
  );

  if (letterMatch) {
    return letterMatch[1].toUpperCase();
  }

  const optionIndex = options.findIndex(option =>
    String(option).trim().toLowerCase() === value.toLowerCase()
  );

  if (optionIndex >= 0) {
    return String.fromCharCode(65 + optionIndex);
  }

  return value;
}

function getAnswerDetails(answer, options = []) {
  const value = String(answer || "").trim();
  if (!value) return { label: "Answer not provided", optionText: "" };

  const normalized = getAnswerKeyLabel(value, options);
  const index = /^[A-D]$/i.test(normalized)
    ? normalized.toUpperCase().charCodeAt(0) - 65
    : -1;

  if (index >= 0 && index < options.length) {
    return { label: `Option (${String.fromCharCode(65 + index)})`, optionText: options[index] };
  }
  return { label: "Final Answer", optionText: value };
}

// ======================================================
// MATHEMATICS RENDERER
// ======================================================

function MathText({ text = "" }) {
  const source = String(text || "");

  function renderPart(part, key) {
    if (
      part.startsWith("$$") &&
      part.endsWith("$$")
    ) {
      return (
        <BlockMath
          key={key}
          math={part.slice(2, -2).trim()}
          errorColor="#cc0000"
        />
      );
    }

    if (
      part.startsWith("\\[") &&
      part.endsWith("\\]")
    ) {
      return (
        <BlockMath
          key={key}
          math={part.slice(2, -2).trim()}
          errorColor="#cc0000"
        />
      );
    }

    if (
      part.startsWith("$") &&
      part.endsWith("$")
    ) {
      return (
        <InlineMath
          key={key}
          math={part.slice(1, -1).trim()}
          errorColor="#cc0000"
        />
      );
    }

    if (
      part.startsWith("\\(") &&
      part.endsWith("\\)")
    ) {
      return (
        <InlineMath
          key={key}
          math={part.slice(2, -2).trim()}
          errorColor="#cc0000"
        />
      );
    }

    return <React.Fragment key={key}>{part}</React.Fragment>;
  }

  function renderLine(line, lineIndex) {
    const trimmed = line.trim();

    if (!trimmed) {
      return <br key={lineIndex} />;
    }

    if (
      (trimmed.startsWith("$$") && trimmed.endsWith("$$")) ||
      (trimmed.startsWith("\\[") && trimmed.endsWith("\\]"))
    ) {
      return renderPart(trimmed, lineIndex);
    }

    const parts = trimmed.split(
      /(\$\$[\s\S]+?\$\$|\$[^$\n]+?\$|\\\[[\s\S]+?\\\]|\\\([\s\S]+?\\\))/g
    );

    if (parts.length > 1) {
      return (
        <div key={lineIndex} style={{ margin: "4px 0" }}>
          {parts.map((part, i) =>
            renderPart(part, `${lineIndex}-${i}`)
          )}
        </div>
      );
    }

    const latexPattern =
      /\\(?:frac|dfrac|tfrac|sqrt|sum|prod|int|lim|sin|cos|tan|cot|sec|log|ln|alpha|beta|gamma|theta|lambda|pi|sigma|infty|cdot|times|div|pm|leq|geq|neq|approx|left|right|begin|end|overline|underline|vec|hat|bar|binom|mathrm|partial|nabla|Delta|omega)\b/;

    const match = trimmed.match(latexPattern);

    if (match) {
      const before = trimmed.slice(0, match.index).trim();
      const math = trimmed.slice(match.index).trim();

      return (
        <div key={lineIndex} style={{ margin: "5px 0" }}>
          {before && <span>{before} </span>}
          {before ? (
            <InlineMath math={math} errorColor="#cc0000" />
          ) : (
            <BlockMath math={math} errorColor="#cc0000" />
          )}
        </div>
      );
    }

    return <div key={lineIndex}>{trimmed}</div>;
  }

  return (
    <div className="math-text">
      {source.split(/\r?\n/).map(renderLine)}
    </div>
  );
}

// ======================================================
// UI COMPONENTS
// ======================================================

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
    <section className="curation-section">
      <div className="section-heading">
        <div className="section-icon">
          <Icon size={19} />
        </div>
        <div>
          <h3>{title}</h3>
          <p>{subtitle}</p>
        </div>
      </div>
      {children}
    </section>
  );
}

// ======================================================
// PDF TEXT EXTRACTION
// ======================================================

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

  await page.render({
    canvasContext: context,
    viewport
  }).promise;

  const result = await worker.recognize(canvas);

  canvas.width = 0;
  canvas.height = 0;

  return result.data.text || "";
}

// ======================================================
// CHAPTER DETECTION
// ======================================================

function lineMatchesChapter(line, chapterName) {
  const a = normalizeText(line);
  const b = normalizeText(chapterName);

  return !!a && !!b && (a === b || a.includes(b));
}

function isSelectedChapterHeading(pageText, chapterName) {
  const lines = String(pageText || "")
    .split("\n")
    .map(x => x.trim())
    .filter(Boolean);

  const topLines = lines.slice(
    0,
    Math.max(15, Math.ceil(lines.length * 0.45))
  );

  return topLines.some(line =>
    lineMatchesChapter(line, chapterName)
  );
}

function isOtherChapterHeading(
  pageText,
  chapterName,
  allChapterNames
) {
  const lines = String(pageText || "")
    .split("\n")
    .map(x => x.trim())
    .filter(Boolean);

  const topLines = lines.slice(
    0,
    Math.max(15, Math.ceil(lines.length * 0.45))
  );

  const selected = normalizeText(chapterName);

  for (const line of topLines) {
    const normalizedLine = normalizeText(line);

    const numberedHeading =
      /^(chapter|unit|lesson)\s*[-:]?\s*\d+/i.test(line);

    if (
      numberedHeading &&
      !lineMatchesChapter(line, chapterName)
    ) {
      return true;
    }

    for (const otherName of allChapterNames) {
      const other = normalizeText(otherName);

      if (
        other &&
        other !== selected &&
        normalizedLine.includes(other)
      ) {
        return true;
      }
    }
  }

  return false;
}

// ======================================================
// QUESTION BLOCK DETECTION
// ======================================================

function splitQuestionCandidates(text, page, bookName) {
  const cleaned = cleanText(text)
    .replace(/\n{3,}/g, "\n\n");

  const lines = cleaned
    .split("\n")
    .map(x => x.trim())
    .filter(Boolean);

  const starts = [];

  lines.forEach((line, index) => {
    if (
      /^(\(?\d{1,3}\)?[.)]|\[\d{1,3}\]|Q(?:uestion)?\s*\d{1,3}[.):])/i.test(line)
    ) {
      starts.push(index);
    }
  });

  const blocks = [];

  if (starts.length) {
    starts.forEach((start, i) => {
      const end = starts[i + 1] ?? lines.length;
      const block = lines.slice(start, end).join("\n").trim();

      if (block.length >= 12 && block.length < 2500) {
        blocks.push({ text: block, page, bookName });
      }
    });
  } else {
    cleaned.split(/\n\s*\n/).forEach(block => {
      const value = block.trim();

      if (value.length > 25 && value.length < 1500) {
        blocks.push({ text: value, page, bookName });
      }
    });
  }

  return blocks;
}


// ======================================================
// MAIN CURATION COMPONENT
// ======================================================

export default function Curation({ mode = "DPP" }) {
  const [sourceMode, setSourceMode] = useState("online");

  const [exam, setExam] = useState("TG_EAPCET");
  const [subject, setSubject] = useState("Mathematics");
  const [selectedChapters, setSelectedChapters] = useState([]);
  const [chapterDropdownOpen, setChapterDropdownOpen] = useState(false);
  const [selectedTopics, setSelectedTopics] = useState([]);
  const [topicDropdownOpen, setTopicDropdownOpen] = useState(false);
  const [selectedSubtopics, setSelectedSubtopics] = useState([]);
  const [subtopicDropdownOpen, setSubtopicDropdownOpen] = useState(false);

  const [count, setCount] = useState(
    mode === "DPP" ? 10 : 25
  );

  const [selectedDifficulties, setSelectedDifficulties] = useState(["Easy", "Medium", "Hard"]);
  const [questionType, setQuestionType] = useState("MCQ");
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

  const [extracting, setExtracting] = useState(false);
  const [progress, setProgress] = useState("");

  const [candidates, setCandidates] = useState([]);
  const [selectedCandidates, setSelectedCandidates] = useState([]);
  const [searchText, setSearchText] = useState("");

  const [questions, setQuestions] = useState([]);
  const [paperTitle, setPaperTitle] = useState("");

  const [loading, setLoading] = useState(false);
  const [generationProgress, setGenerationProgress] = useState("");
  const [notice, setNotice] = useState("");
  const [error, setError] = useState("");
  const [showAnswers, setShowAnswers] = useState(true);
  const [driveFile, setDriveFile] = useState(null);
  const [driveUploading, setDriveUploading] = useState(false);

  const chapters = useMemo(
    () => getChapters(exam),
    [exam]
  );

  const topicOptions = useMemo(() => {
    return selectedChapters.flatMap(chapterName =>
      getTopics(exam, chapterName).map(item => ({
        chapter: chapterName,
        topic: item.topic
      }))
    );
  }, [exam, selectedChapters]);

  const subtopicOptions = useMemo(() => {
    return selectedTopics.flatMap(key => {
      const [chapterName, topicName] = key.split("|||");
      return getSubtopics(exam, chapterName, topicName).map(subtopic => ({
        chapter: chapterName,
        topic: topicName,
        subtopic
      }));
    });
  }, [exam, selectedTopics]);

  const examName =
    EXAMS.find(x => x.id === exam)?.name || exam;

  // ====================================================
  // EDIT QUESTIONS
  // ====================================================

  function updateQuestion(index, key, value) {
    setQuestions(old =>
      old.map((q, i) =>
        i === index ? { ...q, [key]: value } : q
      )
    );
  }

  // ====================================================
  // ONLINE GENERATION
  // ====================================================

  async function generateOnline() {
    setError("");
    setNotice("");

    if (!selectedChapters.length) {
      setError("దయచేసి కనీసం ఒక Chapter ఎంపిక చేయండి.");
      return;
    }
    if (!selectedDifficulties.length) {
      setError("దయచేసి కనీసం ఒక Difficulty ఎంపిక చేయండి.");
      return;
    }

    const requestedCount = Number(count);
    if (!Number.isInteger(requestedCount) || requestedCount < 1 || requestedCount > 50) {
      setError("Question count must be between 1 and 50.");
      return;
    }

    setLoading(true);
    setGenerationProgress("Preparing batches...");
    setQuestions([]);

    const allQuestions = [];
    const batchSize = 5;
    const totalBatches = Math.ceil(requestedCount / batchSize);

    try {
      for (let offset = 0; offset < requestedCount; offset += batchSize) {
        const batchNumber = Math.floor(offset / batchSize) + 1;
        const batchCount = Math.min(batchSize, requestedCount - offset);

        setGenerationProgress(`Generating batch ${batchNumber} of ${totalBatches} (${allQuestions.length}/${requestedCount} ready)`);

        const response = await fetch("/api/generate", {
          method: "POST",
          headers: {
            "Content-Type": "application/json"
          },
          body: JSON.stringify({
            mode,
            exam: examName,
            subject,
            chapters: selectedChapters,
            topics: [...new Set(selectedTopics.map(value => value.split("|||")[1]))],
            subtopics: [...new Set(selectedSubtopics.map(value => value.split("|||")[2]))],
            topicSelections: selectedTopics.map(value => {
              const [chapter, topic] = value.split("|||");
              return { chapter, topic };
            }),
            subtopicSelections: selectedSubtopics.map(value => {
              const [chapter, topic, subtopic] = value.split("|||");
              return { chapter, topic, subtopic };
            }),
            difficulties: selectedDifficulties,
            count: batchCount,
            questionType,
            title,
            sourceStyle,
            includeSolutions,
            excludeQuestions: allQuestions.map(q => q.question)
          })
        });

        const rawResponse = await response.text();
        let data;

        try {
          data = JSON.parse(rawResponse);
        } catch {
          console.error("SERVER RESPONSE:", rawResponse);
          throw new Error(
            `Batch ${batchNumber} returned invalid server JSON: ` +
            rawResponse.slice(0, 220)
          );
        }

        if (!response.ok || !data.success) {
          throw new Error(
            `Batch ${batchNumber}/${totalBatches} failed: ` +
            (data.error || `HTTP ${response.status}`)
          );
        }

        if (!Array.isArray(data.questions) || data.questions.length !== batchCount) {
          throw new Error(
            `Batch ${batchNumber} returned ${data.questions?.length || 0} questions; expected ${batchCount}.`
          );
        }

        const formatted = data.questions.map((q, i) => ({
          ...q,
          questionNumber: offset + i + 1,
          options: Array.isArray(q.options) ? q.options : [],
          source: "Online"
        }));

        allQuestions.push(...formatted);
        setQuestions(uniqueQuestions(allQuestions));
        setPaperTitle(data.paperTitle || title);

        setGenerationProgress(
          `Completed batch ${batchNumber} of ${totalBatches} — ${allQuestions.length}/${requestedCount} questions`
        );
      }

      const finalQuestions = uniqueQuestions(allQuestions).map((q, i) => ({
        ...q,
        questionNumber: i + 1
      }));

      setQuestions(finalQuestions);

      const removed = allQuestions.length - finalQuestions.length;
      setNotice(
        `DPP ready: ${finalQuestions.length} of ${requestedCount} questions generated.` +
        (removed ? ` ${removed} duplicate questions removed across batches.` : "")
      );

      if (finalQuestions.length < requestedCount) {
        setError(
          `Only ${finalQuestions.length} unique questions were generated. Please generate the missing ${requestedCount - finalQuestions.length} questions separately.`
        );
      }
    } catch (err) {
      const partial = uniqueQuestions(allQuestions).map((q, i) => ({
        ...q,
        questionNumber: i + 1
      }));
      setQuestions(partial);

      setError(
        (err.message || "Online generation failed.") +
        (partial.length
          ? ` Partial DPP saved on screen: ${partial.length}/${requestedCount} questions are ready. You can download these while we retry the failed batch.`
          : "")
      );
    } finally {
      setLoading(false);
      setGenerationProgress("");
    }
  }

  // ====================================================
  // BOOK PDF EXTRACTION
  // ====================================================

  async function extractFromBook() {
    setError("");
    setNotice("");
    setCandidates([]);
    setSelectedCandidates([]);

    if (!selectedChapters.length) {
      setError("దయచేసి కనీసం ఒక Chapter ఎంపిక చేయండి.");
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
      const totalPages = pdf.numPages;
      const pageTexts = new Map();

      // Read all pages so that selected chapters can be extracted even
      // when they are separated by other chapters in the same PDF.
      for (let pageNo = 1; pageNo <= totalPages; pageNo++) {
        setProgress(`Reading PDF: page ${pageNo} / ${totalPages}`);
        const page = await pdf.getPage(pageNo);
        let pageText = await getPageText(page);

        if (pageText.trim().length < 35 && ocrEnabled) {
          if (!worker) {
            setProgress("Starting English OCR...");
            worker = await createWorker("eng");
          }
          pageText = await getOcrText(page, worker);
        }
        pageTexts.set(pageNo, pageText);
      }

      if (worker) {
        await worker.terminate();
        worker = null;
      }

      const allChapterNames = chapters.map(item => item.chapter);
      const ranges = [];

      for (const chapterName of selectedChapters) {
        let startPage = -1;
        let endPage = totalPages + 1;

        for (let pageNo = 1; pageNo <= totalPages; pageNo++) {
          const pageText = pageTexts.get(pageNo) || "";
          if (startPage === -1) {
            if (isSelectedChapterHeading(pageText, chapterName)) startPage = pageNo;
            continue;
          }
          if (
            pageNo > startPage &&
            isOtherChapterHeading(pageText, chapterName, allChapterNames)
          ) {
            endPage = pageNo;
            break;
          }
        }

        if (startPage !== -1) {
          ranges.push({ chapter: chapterName, startPage, endPage: endPage - 1 });
        }
      }

      if (!ranges.length) {
        throw new Error("ఎంచుకున్న Chapters headings ఈ PDFలో గుర్తించబడలేదు. PDF text/OCR మరియు chapter heading పేర్లు పరిశీలించండి.");
      }

      let found = [];
      for (const range of ranges) {
        for (let pageNo = range.startPage; pageNo <= range.endPage; pageNo++) {
          setProgress(`${range.chapter}: extracting page ${pageNo} / ${range.endPage}`);
          const pageText = pageTexts.get(pageNo) || "";
          const blocks = splitQuestionCandidates(pageText, pageNo, stored.name);
          found = found.concat(blocks.map(item => ({ ...item, chapter: range.chapter })));
        }
      }

      const seen = new Set();
      const finalList = found
        .filter(item => {
          const key = normalizeText(item.text);
          if (!key || seen.has(key)) return false;
          seen.add(key);
          return true;
        })
        .map((item, i) => ({
          id: `${selectedBook}-${item.page}-${i}-${Date.now()}`,
          question: item.text,
          answer: "",
          solution: "",
          page: item.page,
          bookName: item.bookName,
          chapter: item.chapter,
          selected: false,
          difficulty: selectedDifficulties[0] || "Medium",
          source: "Book PDF"
        }));

      setCandidates(finalList);
      const rangeSummary = ranges
        .map(range => `${range.chapter} (pp. ${range.startPage}–${range.endPage})`)
        .join("; ");
      setNotice(`${finalList.length} unique question blocks found across ${ranges.length} selected chapter(s). ${rangeSummary}`);

      if (!finalList.length) {
        setError("ఎంచుకున్న Chapters పరిధిలో question blocks గుర్తించబడలేదు. OCR లేదా question numbering పరిశీలించండి.");
      }
    } catch (err) {
      if (worker) await worker.terminate().catch(() => {});
      setError(err.message || "PDF extraction failed.");
    } finally {
      setExtracting(false);
      setProgress("");
    }
  }

  // ====================================================
  // CANDIDATE SELECTION
  // ====================================================

  function toggleCandidate(id) {
    setSelectedCandidates(old =>
      old.includes(id)
        ? old.filter(x => x !== id)
        : [...old, id]
    );
  }

  const filteredCandidates = candidates.filter(q =>
    `${q.question} ${q.page} ${q.bookName}`
      .toLowerCase()
      .includes(searchText.toLowerCase())
  );

  const allVisibleSelected =
    filteredCandidates.length > 0 &&
    filteredCandidates.every(q =>
      selectedCandidates.includes(q.id)
    );

  function selectAllCandidates() {
    setSelectedCandidates(old => [
      ...new Set([
        ...old,
        ...filteredCandidates.map(q => q.id)
      ])
    ]);
  }

  function clearSelection() {
    setSelectedCandidates([]);
  }

  function updateCandidate(id, key, value) {
    setCandidates(old =>
      old.map(q =>
        q.id === id ? { ...q, [key]: value } : q
      )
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
      chapter: q.chapter,
      source: `Book PDF · ${q.bookName} · Page ${q.page}`
    }));

    const combined = uniqueQuestions([
      ...questions,
      ...additions
    ]);

    const addedCount = combined.length - questions.length;

    setQuestions(combined);
    setPaperTitle(title);
    setSelectedCandidates([]);

    setNotice(
      `${addedCount} new questions added. Duplicate questions skipped.`
    );

    setError("");
  }

  // ====================================================
  // RESET AND PRINT
  // ====================================================

  function resetForm() {
    setSelectedChapters([]);
    setSelectedTopics([]);
    setSelectedDifficulties(["Easy", "Medium", "Hard"]);
    setQuestions([]);
    setCandidates([]);
    setSelectedCandidates([]);
    setNotice("");
    setError("");
    setSearchText("");
    setCount(mode === "DPP" ? 10 : 25);
  }

  function printPaper(copyType = "faculty") {
    if (!questions.length) {
      setError("ముందుగా questions add/generate చేయండి.");
      return;
    }

    setShowAnswers(copyType === "faculty");

    setTimeout(() => {
      window.print();
      setShowAnswers(true);
    }, 500);
  }

  async function uploadPdfToDrive() {
    if (!driveFile) {
      setError("ముందుగా PDF file select చేయండి.");
      return;
    }
    setDriveUploading(true);
    setError("");
    setNotice("");

    try {
      const bytes = new Uint8Array(await driveFile.arrayBuffer());
      let binary = "";
      const chunkSize = 0x8000;
      for (let i = 0; i < bytes.length; i += chunkSize) {
        binary += String.fromCharCode(...bytes.subarray(i, i + chunkSize));
      }
      const fileBase64 = btoa(binary);

      const response = await fetch("/api/drive-upload", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          fileName: driveFile.name,
          mimeType: driveFile.type || "application/pdf",
          fileBase64,
          date: new Date().toISOString().slice(0, 10),
          exam: examName,
          chapterTopic: selectedChapters.length ? selectedChapters.join(", ") : "General PDF",
          difficulty: selectedDifficulties.length ? selectedDifficulties.join(", ") : "Not specified",
          questions: questions.length,
          qcStatus: questions.length ? "Passed" : "Not applicable"
        })
      });

      const result = await response.json();
      if (!response.ok || !result.success) {
        throw new Error(result.error || "Google Drive upload failed.");
      }

      setNotice("PDF Driveలో upload అయింది. Master Sheet row " + result.sheetRow + " update అయింది. " + result.fileUrl);
      setDriveFile(null);
    } catch (err) {
      setError(err.message || "Drive upload failed.");
    } finally {
      setDriveUploading(false);
    }
  }


  // ====================================================
  // UI
  // ====================================================

  return (
    <div
      className="curation-page"
      style={{
        color: "#172554",
        fontFamily: "Arial,sans-serif"
      }}
    >
      <style>{`
        .curation-page * {
          box-sizing:border-box;
        }

        .curation-page button {
          font-family:inherit;
          cursor:pointer;
        }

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

        .curation-section {
          background:#fff;
          border:1px solid #e7edf5;
          border-radius:14px;
          padding:18px;
          margin-bottom:15px;
          box-shadow:0 4px 16px #17255408;
        }

        .section-heading {
          display:flex;
          gap:10px;
          align-items:center;
          margin-bottom:17px;
        }

        .section-icon {
          width:38px;
          height:38px;
          border-radius:10px;
          display:grid;
          place-items:center;
          background:#edf3ff;
          color:#315ceb;
          flex-shrink:0;
        }

        .section-heading h3 {
          margin:0;
          font-size:15px;
          color:#172554;
        }

        .section-heading p {
          margin:4px 0 0;
          font-size:11px;
          color:#8996aa;
        }

        .primary {
          border:0;
          background:#102B50;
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

        .primary:disabled {
          opacity:.55;
          cursor:not-allowed;
        }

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
          border:2px solid #D9A441;
          background:#fffaf0;
          color:#102B50;
        }

        .question-card {
          border:1px solid #e7edf5;
          border-left:3px solid #D9A441;
          border-radius:10px;
          padding:15px;
          margin:12px 0;
          background:white;
          break-inside:avoid;
          page-break-inside:avoid;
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

        .print-banner {
          display:block;
          margin:0 0 16px;
          padding:12px 16px;
          border-left:4px solid #D9A441;
          border-radius:6px;
          background:#f1f5fb;
          color:#17345f;
          font-size:13px;
          font-weight:800;
          line-height:1.6;
          letter-spacing:.25px;
          -webkit-print-color-adjust:exact;
          print-color-adjust:exact;
        }

        .answer-panel {
          margin-top:12px;
          padding:12px 14px;
          background:#F4F7FC;
          border-left:3px solid #D9A441;
          border-radius:7px;
          line-height:1.8;
          -webkit-print-color-adjust:exact;
          print-color-adjust:exact;
        }

        .answer-key {
          margin-top:24px;
          padding:15px 16px;
          border:1px solid #dbe3ee;
          border-top:3px solid #D9A441;
          background:#f8fafc;
          break-inside:avoid;
          page-break-inside:avoid;
        }

        .answer-key h3 {
          margin:0 0 13px;
          color:#102B50;
          font-size:13px;
          letter-spacing:1px;
        }

        .answer-key-grid {
          display:grid;
          grid-template-columns:repeat(5,minmax(0,1fr));
          gap:10px 14px;
          font-size:11px;
          line-height:1.5;
        }

        .final-footer {
          margin-top:24px;
          padding-top:10px;
          border-top:2px solid #D9A441;
          color:#64748b;
          font-size:9px;
          text-align:center;
        }

        .katex-display {
          overflow-x:auto;
          overflow-y:hidden;
          padding:3px 0;
        }

        @media(max-width:850px) {
          .curation-grid {
            grid-template-columns:1fr;
          }
        }

        @media(max-width:540px) {
          .fields {
            grid-template-columns:1fr;
          }
        }

        /* ==========================================
           CLEAN A4 PDF
        ========================================== */
        @media print {
          @page {
            size: A4 portrait;
            margin: 13mm 14mm;
            @bottom-center {
              content: counter(page);
              color: #9ca3af;
              font: 8pt Arial, sans-serif;
            }
          }

          html, body {
            margin: 0 !important;
            padding: 0 !important;
            width: 100% !important;
            background: #fff !important;
            color: #111827 !important;
            font-family: Arial, Helvetica, sans-serif !important;
            font-size: 10.5pt !important;
            -webkit-print-color-adjust: exact !important;
            print-color-adjust: exact !important;
          }

          .no-print,
          .final-footer {
            display: none !important;
          }

          .print-banner {
            display:block !important;
            margin:0 0 14px !important;
            padding:9px 12px !important;
            border:0 !important;
            border-left:4px solid #c79a3b !important;
            border-radius:5px !important;
            background:#f1f5fb !important;
            color:#17345f !important;
            font-size:11pt !important;
            font-weight:800 !important;
            line-height:1.55 !important;
            letter-spacing:.2px !important;
            -webkit-print-color-adjust:exact !important;
            print-color-adjust:exact !important;
          }

          .question-card .question-text {
            color: #142b4c !important;
            font-size: 10.5pt !important;
            line-height: 1.75 !important;
          }

          .question-card > div:first-child strong {
            display: inline-block !important;
            padding: 3px 8px !important;
            border-radius: 5px !important;
            background: #eaf1ff !important;
            color: #17458a !important;
            -webkit-print-color-adjust: exact !important;
            print-color-adjust: exact !important;
          }

          .print-banner p {
            margin: 5px 0 0 !important;
            color: #dbeafe !important;
            font-size: 8.5pt !important;
          }

          .curation-page {
            width: 100% !important;
            margin: 0 !important;
            padding: 0 !important;
          }

          .print-paper {
            display: block !important;
            width: 100% !important;
            max-width: none !important;
            margin: 0 !important;
            padding: 0 !important;
            border: 0 !important;
            border-radius: 0 !important;
            box-shadow: none !important;
            background: #fff !important;
          }

          .question-card {
            display: block !important;
            width: 100% !important;
            margin: 0 0 12px !important;
            padding: 11px 13px 12px !important;
            border: 1px solid #dbe5f2 !important;
            border-left: 3px solid #315ceb !important;
            border-bottom: 2px solid #e8eef7 !important;
            border-radius: 8px !important;
            background: #ffffff !important;
            color: #111827 !important;
            break-inside: avoid !important;
            page-break-inside: avoid !important;
          }

          .question-card > div:first-child {
            margin: 0 0 6px !important;
          }

          .question-card > div:first-child strong {
            color: #111827 !important;
            font-size: 10.5pt !important;
            font-weight: 700 !important;
          }

          .question-text,
          .question-card .math-text {
            color: #111827 !important;
            font-family: Arial, Helvetica, sans-serif !important;
            font-size: 10.5pt !important;
            line-height: 1.65 !important;
            overflow-wrap: anywhere !important;
          }

          .options-grid {
            display: grid !important;
            grid-template-columns: 1fr 1fr !important;
            gap: 7px 10px !important;
            margin-top: 9px !important;
            color: #1e3a8a !important;
            font-size: 10pt !important;
            line-height: 1.6 !important;
          }

          .options-grid > div {
            padding: 5px 8px !important;
            border: 1px solid #bfdbfe !important;
            border-radius: 5px !important;
            background: #eff6ff !important;
            color: #1e40af !important;
            -webkit-print-color-adjust: exact !important;
            print-color-adjust: exact !important;
          }

          .katex-display {
            display:block !important;
            width:100% !important;
            overflow:visible !important;
            margin:7px 0 !important;
            padding:3px 0 !important;
            text-align:center !important;
            break-inside:avoid !important;
            page-break-inside:avoid !important;
          }

          .katex-display > .katex {
            display:inline-block !important;
            max-width:100% !important;
            white-space:normal !important;
            text-align:initial !important;
          }

          .katex {
            font-size:1.04em !important;
            line-height:1.35 !important;
          }

          .math-text {
            overflow-wrap:normal !important;
            word-break:normal !important;
          }

          .math-text,
          .answer-panel,
          .question-card {
            overflow: visible !important;
          }

          .answer-panel {
            margin: 10px 0 0 !important;
            padding: 11px 13px !important;
            border: 1px solid #d8e3f2 !important;
            border-left: 4px solid #315ceb !important;
            border-radius: 8px !important;
            background: #f5f8ff !important;
            color: #243b63 !important;
            font-size: 9.5pt !important;
            line-height: 1.65 !important;
            break-inside: avoid !important;
            page-break-inside: avoid !important;
            -webkit-print-color-adjust: exact !important;
            print-color-adjust: exact !important;
          }

          .answer-heading {
            display: block !important;
            margin: 0 0 7px !important;
            padding: 6px 9px !important;
            border-radius: 5px !important;
            background: #dcfce7 !important;
            color: #166534 !important;
            font-weight: 800 !important;
            -webkit-print-color-adjust: exact !important;
            print-color-adjust: exact !important;
          }

          .answer-heading .katex,
          .answer-heading .katex * {
            color: #166534 !important;
          }

          .solution-heading {
            display: block !important;
            margin: 8px 0 4px !important;
            padding: 5px 9px !important;
            border-radius: 5px !important;
            background: #ffedd5 !important;
            color: #9a3412 !important;
            font-weight: 800 !important;
            -webkit-print-color-adjust: exact !important;
            print-color-adjust: exact !important;
          }

          .solution-content {
            margin-top: 5px !important;
            padding: 12px 14px !important;
            border: 1px solid #e5d5ad !important;
            border-left: 4px solid #c79a3b !important;
            border-radius: 8px !important;
            background: linear-gradient(135deg,#fffdf7 0%,#fff8e9 100%) !important;
            color: #243653 !important;
            white-space: pre-wrap !important;
            overflow-wrap: anywhere !important;
            font-size: 10pt !important;
            line-height: 1.8 !important;
            -webkit-print-color-adjust: exact !important;
            print-color-adjust: exact !important;
          }

          .solution-content .math-text > div {
            display: block !important;
            margin: 5px 0 !important;
            padding: 0 !important;
            line-height: 1.75 !important;
            break-inside: avoid !important;
            page-break-inside: avoid !important;
          }

          .solution-content .katex-display {
            display:block !important;
            margin:6px 0 !important;
            padding:2px 0 !important;
            text-align:center !important;
          }

          .solution-content .katex {
            font-size:1.04em !important;
          }

          .solution-content .math-text > div:empty {
            display:none !important;
          }

          .answer-panel {
            box-shadow: 0 2px 8px rgba(25,55,95,.05) !important;
          }

          .solution-content .katex,
          .solution-content .katex * {
            color: #7c2d12 !important;
          }

          .final-answer {
            margin-top: 7px !important;
            padding: 7px 10px !important;
            border: 1px solid #86efac !important;
            border-radius: 5px !important;
            background: #dcfce7 !important;
            color: #166534 !important;
            font-weight: 800 !important;
            -webkit-print-color-adjust: exact !important;
            print-color-adjust: exact !important;
          }

          .final-answer .katex,
          .final-answer .katex * {
            color: #166534 !important;
          }

          .answer-key {
            margin-top: 0 !important;
            padding: 0 !important;
            border: 0 !important;
            background: #fff !important;
            break-before: page !important;
            page-break-before: always !important;
          }

          .answer-key h3 {
            margin: 0 0 12px !important;
            color: #111827 !important;
            font-size: 12pt !important;
            font-weight: 700 !important;
            letter-spacing: 0 !important;
          }

          .answer-key-grid {
            display: grid !important;
            grid-template-columns: repeat(5, minmax(0, 1fr)) !important;
            gap: 8px 12px !important;
            color: #111827 !important;
            font-size: 10pt !important;
            line-height: 1.5 !important;
          }

          .answer-key-grid > div {
            break-inside: avoid !important;
          }
        }


        /* ==========================================
           PREMIUM PDF OVERRIDES — NAVY & GOLD
        ========================================== */
        @media print {
          html, body, #root {
            width:100% !important;
            min-height:0 !important;
            margin:0 !important;
            padding:0 !important;
            background:#ffffff !important;
          }

          /* Print only the generated paper, never the app interface. */
          body * {
            visibility:hidden !important;
          }
          .print-paper,
          .print-paper * {
            visibility:visible !important;
          }
          .print-paper {
            position:absolute !important;
            inset:0 auto auto 0 !important;
            width:100% !important;
            max-width:none !important;
            margin:0 !important;
            padding:0 !important;
            border:0 !important;
            border-radius:0 !important;
            box-shadow:none !important;
            background:#ffffff !important;
          }
          .print-paper .no-print,
          .print-paper .final-footer {
            display:none !important;
          }

          .print-banner {
            display:block !important;
            margin:0 0 16px !important;
            padding:10px 14px !important;
            border:1px solid #d7bd82 !important;
            border-left:5px solid #b58a3b !important;
            border-radius:7px !important;
            background:#f5f1e7 !important;
            color:#142b49 !important;
            font-family:Arial,Helvetica,sans-serif !important;
            font-size:11pt !important;
            font-weight:800 !important;
            line-height:1.55 !important;
            letter-spacing:.25px !important;
            -webkit-print-color-adjust:exact !important;
            print-color-adjust:exact !important;
          }

          .question-card {
            margin:0 0 13px !important;
            padding:12px 14px !important;
            border:1px solid #dce3ec !important;
            border-left:4px solid #173653 !important;
            border-radius:7px !important;
            background:#ffffff !important;
            color:#172638 !important;
            box-shadow:none !important;
            break-inside:avoid !important;
            page-break-inside:avoid !important;
          }
          .question-card > div:first-child strong {
            padding:3px 8px !important;
            border-radius:4px !important;
            background:#eaf0f5 !important;
            color:#173653 !important;
            font-size:10pt !important;
            -webkit-print-color-adjust:exact !important;
            print-color-adjust:exact !important;
          }
          .question-text,
          .question-card .math-text {
            color:#172638 !important;
            font-size:10.5pt !important;
            line-height:1.72 !important;
          }

          .options-grid {
            gap:7px 10px !important;
            margin-top:10px !important;
            color:#243b53 !important;
          }
          .options-grid > div {
            padding:6px 9px !important;
            border:1px solid #d8e1eb !important;
            border-radius:5px !important;
            background:#f4f7fa !important;
            color:#243b53 !important;
            -webkit-print-color-adjust:exact !important;
            print-color-adjust:exact !important;
          }

          .answer-panel {
            margin-top:11px !important;
            padding:11px 13px !important;
            border:1px solid #dce3ec !important;
            border-left:4px solid #b58a3b !important;
            border-radius:7px !important;
            background:#faf8f2 !important;
            color:#26384b !important;
            line-height:1.7 !important;
            -webkit-print-color-adjust:exact !important;
            print-color-adjust:exact !important;
            break-inside:avoid !important;
            page-break-inside:avoid !important;
          }
          .answer-heading {
            margin:0 0 8px !important;
            padding:6px 9px !important;
            border-radius:4px !important;
            background:#eaf1ed !important;
            color:#24513d !important;
            font-weight:800 !important;
            -webkit-print-color-adjust:exact !important;
            print-color-adjust:exact !important;
          }
          .solution-heading {
            margin:8px 0 5px !important;
            padding:5px 9px !important;
            border-radius:4px !important;
            background:#f1eadb !important;
            color:#795b27 !important;
            font-weight:800 !important;
            -webkit-print-color-adjust:exact !important;
            print-color-adjust:exact !important;
          }
          .solution-content {
            margin-top:5px !important;
            padding:10px 12px !important;
            border:1px solid #e5ddca !important;
            border-radius:5px !important;
            background:#fffdf8 !important;
            color:#26384b !important;
            font-size:10pt !important;
            line-height:1.8 !important;
            white-space:pre-wrap !important;
            overflow-wrap:anywhere !important;
            -webkit-print-color-adjust:exact !important;
            print-color-adjust:exact !important;
          }
          .solution-content .math-text > div {
            margin:5px 0 !important;
            line-height:1.75 !important;
            break-inside:avoid !important;
            page-break-inside:avoid !important;
          }
          .solution-content .katex,
          .solution-content .katex * {
            color:#26384b !important;
          }
          .final-answer {
            margin-top:8px !important;
            padding:7px 10px !important;
            border:1px solid #c5d8ca !important;
            border-radius:5px !important;
            background:#edf5ef !important;
            color:#24513d !important;
            font-weight:800 !important;
            -webkit-print-color-adjust:exact !important;
            print-color-adjust:exact !important;
          }

          .answer-key {
            margin-top:0 !important;
            padding:14px 15px !important;
            border:1px solid #dce3ec !important;
            border-top:4px solid #173653 !important;
            border-radius:6px !important;
            background:#f7f9fb !important;
            break-before:page !important;
            page-break-before:always !important;
            -webkit-print-color-adjust:exact !important;
            print-color-adjust:exact !important;
          }
          .answer-key h3 {
            color:#173653 !important;
            font-size:12pt !important;
            letter-spacing:.7px !important;
          }
          .answer-key-grid {
            color:#243b53 !important;
            font-size:10pt !important;
          }

          .katex-display {
            max-width:100% !important;
            overflow:visible !important;
            margin:7px 0 !important;
            text-align:center !important;
          }
          .katex {
            font-size:1.04em !important;
          }
        }


        /* ==========================================
           TEXTBOOK-GRADE A4 PRINT EDITION
        ========================================== */
        @media print {
          @page {
            size: A4 portrait;
            margin: 15mm 16mm 16mm !important;
          }

          html, body, #root {
            background:#fff !important;
            -webkit-print-color-adjust:exact !important;
            print-color-adjust:exact !important;
          }

          /* A restrained double-line frame is repeated on every printed page. */
          .print-paper::before {
            content:"";
            position:fixed;
            inset:5mm;
            border:1px solid #193653;
            box-shadow:inset 0 0 0 2px #fff, inset 0 0 0 3px #d8bd83;
            pointer-events:none;
            z-index:99999;
          }

          .print-paper {
            color:#172638 !important;
            font-family:Georgia,"Times New Roman",serif !important;
            font-size:10.5pt !important;
            line-height:1.62 !important;
          }

          .print-banner {
            display:block !important;
            margin:0 0 17px !important;
            padding:0 0 12px !important;
            border:0 !important;
            border-bottom:2px solid #193653 !important;
            border-radius:0 !important;
            background:#fff !important;
            color:#172638 !important;
            text-align:center !important;
          }
          .print-brand {
            color:#193653 !important;
            font-family:Arial,Helvetica,sans-serif !important;
            font-size:9pt !important;
            font-weight:800 !important;
            letter-spacing:2px !important;
            margin-bottom:7px !important;
          }
          .print-document-title {
            color:#142b49 !important;
            font-family:Georgia,"Times New Roman",serif !important;
            font-size:19pt !important;
            font-weight:700 !important;
            line-height:1.25 !important;
            margin:0 0 8px !important;
          }
          .print-meta {
            display:flex !important;
            justify-content:center !important;
            flex-wrap:wrap !important;
            gap:7px 18px !important;
            color:#8a692c !important;
            font:700 8pt Arial,Helvetica,sans-serif !important;
            letter-spacing:.5px !important;
            text-transform:uppercase !important;
          }
          .print-chapters {
            margin-top:9px !important;
            color:#3b4654 !important;
            font:9pt Arial,Helvetica,sans-serif !important;
            line-height:1.5 !important;
          }
          .print-student-line {
            display:flex !important;
            justify-content:space-between !important;
            gap:16px !important;
            margin-top:13px !important;
            padding-top:8px !important;
            border-top:1px solid #d9e0e8 !important;
            color:#586575 !important;
            font:8.5pt Arial,Helvetica,sans-serif !important;
          }

          .question-card {
            margin:0 0 12px !important;
            padding:0 0 11px !important;
            border:0 !important;
            border-bottom:1px solid #d9e0e8 !important;
            border-radius:0 !important;
            background:#fff !important;
            box-shadow:none !important;
            break-inside:auto !important;
            page-break-inside:auto !important;
          }
          .question-card > div:first-child {
            margin-bottom:5px !important;
          }
          .question-card > div:first-child strong {
            display:inline-block !important;
            min-width:27px !important;
            padding:2px 6px !important;
            border:1px solid #d7bd83 !important;
            border-radius:3px !important;
            background:#f8f5ed !important;
            color:#193653 !important;
            font:700 9pt Arial,Helvetica,sans-serif !important;
          }
          .question-text,
          .question-card .math-text {
            color:#172638 !important;
            font-family:Georgia,"Times New Roman",serif !important;
            font-size:10.5pt !important;
            line-height:1.65 !important;
          }
          .options-grid {
            display:grid !important;
            grid-template-columns:1fr 1fr !important;
            gap:5px 16px !important;
            margin:8px 0 0 27px !important;
            color:#29394b !important;
            font:9.5pt Georgia,"Times New Roman",serif !important;
          }
          .options-grid > div {
            padding:3px 0 !important;
            border:0 !important;
            border-radius:0 !important;
            background:transparent !important;
            color:#29394b !important;
          }

          .answer-panel {
            margin:9px 0 0 27px !important;
            padding:8px 11px !important;
            border:1px solid #e0e5eb !important;
            border-left:3px solid #b58a3b !important;
            border-radius:2px !important;
            background:#faf9f6 !important;
            color:#25364a !important;
            font:9.5pt Georgia,"Times New Roman",serif !important;
            line-height:1.6 !important;
          }
          .answer-heading,.solution-heading {
            color:#193653 !important;
            font:700 9pt Arial,Helvetica,sans-serif !important;
            margin-bottom:4px !important;
          }
          .solution-content {
            color:#25364a !important;
            font:9.5pt Georgia,"Times New Roman",serif !important;
            line-height:1.65 !important;
          }
          .final-answer {
            margin-top:7px !important;
            padding-top:6px !important;
            border-top:1px solid #e0e5eb !important;
            color:#72551f !important;
            font:700 8.5pt Arial,Helvetica,sans-serif !important;
          }

          .answer-key {
            margin-top:18px !important;
            padding:12px 14px !important;
            border:1px solid #cbd5df !important;
            border-top:3px solid #b58a3b !important;
            background:#faf9f6 !important;
            break-inside:avoid !important;
            page-break-inside:avoid !important;
          }
          .answer-key h3 {
            color:#193653 !important;
            font:700 10pt Arial,Helvetica,sans-serif !important;
            letter-spacing:1.5px !important;
          }
          .answer-key-grid {
            grid-template-columns:repeat(5,minmax(0,1fr)) !important;
            gap:7px 12px !important;
            color:#29394b !important;
            font:9pt Arial,Helvetica,sans-serif !important;
          }

          .katex-display {
            max-width:100% !important;
            overflow:visible !important;
            margin:6px 0 !important;
            text-align:center !important;
          }
          .katex { font-size:1.02em !important; }
          .math-text > div { break-inside:avoid !important; }
          .no-print,.final-footer { display:none !important; }
        }

        @media screen {
          .print-brand,.print-document-title,.print-meta,.print-chapters,.print-student-line {
            display:none;
          }
        }

      `}

        /* PRINT EDITORIAL LAYOUT — STUDENT HANDOUT */
        @media print {
          @page { size:A4 portrait; margin:16mm 17mm; }

          /* Keep only the selected chapter name as the paper's small running heading. */
          .print-banner {
            display:block !important;
            margin:0 0 12pt !important;
            padding:0 0 6pt !important;
            border:0 !important;
            border-bottom:1pt solid #b18a45 !important;
            border-radius:0 !important;
            background:transparent !important;
            color:#173653 !important;
            font-family:Arial,Helvetica,sans-serif !important;
            font-size:10pt !important;
            font-weight:700 !important;
            letter-spacing:.15pt !important;
            line-height:1.35 !important;
          }

          /* Four elegant L-shaped corner rules — not a full box border. */
          .print-paper::before {
            content:"";
            position:fixed;
            inset:4mm;
            border:0 !important;
            outline:0 !important;
            background:
              linear-gradient(#9aa9b8,#9aa9b8) left top / 18mm .75pt no-repeat,
              linear-gradient(#9aa9b8,#9aa9b8) left top / .75pt 18mm no-repeat,
              linear-gradient(#9aa9b8,#9aa9b8) right top / 18mm .75pt no-repeat,
              linear-gradient(#9aa9b8,#9aa9b8) right top / .75pt 18mm no-repeat,
              linear-gradient(#9aa9b8,#9aa9b8) left bottom / 18mm .75pt no-repeat,
              linear-gradient(#9aa9b8,#9aa9b8) left bottom / .75pt 18mm no-repeat,
              linear-gradient(#9aa9b8,#9aa9b8) right bottom / 18mm .75pt no-repeat,
              linear-gradient(#9aa9b8,#9aa9b8) right bottom / .75pt 18mm no-repeat;
            pointer-events:none;
            z-index:99999;
          }

          .print-paper {
            color:#172638 !important;
            font-family:Georgia,"Times New Roman",serif !important;
            font-size:10.5pt !important;
            line-height:1.62 !important;
          }

          .question-card {
            margin:0 0 13pt !important;
            padding:0 0 11pt !important;
            border:0 !important;
            border-bottom:.55pt solid #d8dee6 !important;
            border-radius:0 !important;
            background:transparent !important;
            box-shadow:none !important;
            break-inside:avoid !important;
            page-break-inside:avoid !important;
          }

          .question-card > div:first-child { margin-bottom:5pt !important; }
          .question-card > div:first-child strong {
            padding:0 !important;
            background:transparent !important;
            color:#173653 !important;
            font-family:Arial,Helvetica,sans-serif !important;
            font-size:10pt !important;
            font-weight:800 !important;
          }

          .question-text, .question-card .math-text {
            color:#182536 !important;
            font-family:Georgia,"Times New Roman",serif !important;
            font-size:10.5pt !important;
            line-height:1.68 !important;
          }

          .options-grid {
            display:grid !important;
            grid-template-columns:1fr 1fr !important;
            gap:5pt 16pt !important;
            margin:8pt 0 0 8pt !important;
          }
          .options-grid > div {
            padding:2pt 0 !important;
            border:0 !important;
            border-radius:0 !important;
            background:transparent !important;
            color:#26384a !important;
            font-family:Georgia,"Times New Roman",serif !important;
            font-size:10pt !important;
            line-height:1.5 !important;
          }

          .answer-panel {
            margin-top:8pt !important;
            padding:8pt 10pt !important;
            border:.6pt solid #d5dde6 !important;
            border-left:2pt solid #b18a45 !important;
            border-radius:2pt !important;
            background:#faf9f6 !important;
            color:#253447 !important;
            break-inside:avoid !important;
            page-break-inside:avoid !important;
          }
          .answer-heading, .solution-heading {
            color:#173653 !important;
            font-family:Arial,Helvetica,sans-serif !important;
            font-size:9pt !important;
            font-weight:700 !important;
          }
          .solution-content {
            color:#253447 !important;
            font-family:Georgia,"Times New Roman",serif !important;
            font-size:9.8pt !important;
            line-height:1.62 !important;
          }
          .final-answer {
            margin-top:7pt !important;
            padding-top:5pt !important;
            border-top:.5pt solid #d8dee6 !important;
            color:#173653 !important;
            font-family:Arial,Helvetica,sans-serif !important;
            font-size:8.8pt !important;
            font-weight:700 !important;
          }
          .answer-key {
            margin-top:16pt !important;
            padding:10pt 12pt !important;
            border:.7pt solid #b9c4cf !important;
            border-top:2pt solid #b18a45 !important;
            background:#fbfbfa !important;
            break-inside:avoid !important;
            page-break-inside:avoid !important;
          }
          .katex-display {
            max-width:100% !important;
            overflow:visible !important;
            margin:7pt 0 !important;
            text-align:center !important;
          }
          .katex { font-size:1.02em !important; }
        }

      </style>

      {/* HEADER */}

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
          <Sparkles size={15} />
          PRAVEEN SIR MATHS ACADEMY
        </div>

        <h1 style={{ margin:"12px 0 6px", fontSize:25 }}>
          {mode === "DPP"
            ? "DPP Curation Studio"
            : "Test Curation Studio"}
        </h1>

        <p style={{
          margin:0,
          color:"#dbeafe",
          fontSize:12,
          lineHeight:1.7
        }}>
          Curate Mathematics questions from AI or uploaded books.
        </p>
      </div>

      {/* SOURCE MODE */}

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

        {/* LEFT SIDE */}

        <div className="no-print">

          <Section
            title="01. Select Syllabus"
            subtitle="Select one or more Chapters and optional Topics."
            icon={BookOpen}
          >
            <div className="fields">

              <Field label="EXAM">
                <select
                  style={inputStyle}
                  value={exam}
                  onChange={e => {
                    setExam(e.target.value);
                    setSelectedChapters([]);
                    setSelectedTopics([]);
                  }}
                >
                  {EXAMS.map(x => (
                    <option key={x.id} value={x.id}>
                      {x.name}
                    </option>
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

              <Field label="CHAPTERS * · MULTI SELECT">
                <div style={{ position:"relative", width:"100%" }}>
                  <button
                    type="button"
                    className="secondary"
                    onClick={() => setChapterDropdownOpen(open => !open)}
                    aria-expanded={chapterDropdownOpen}
                    style={{
                      width:"100%",
                      minHeight:50,
                      display:"flex",
                      alignItems:"center",
                      justifyContent:"space-between",
                      gap:12,
                      padding:"10px 13px",
                      borderRadius:12,
                      border:chapterDropdownOpen ? "1.5px solid #4778e8" : "1px solid #d7e1ef",
                      background:"linear-gradient(110deg,#ffffff,#f6f9ff)",
                      color:"#18365f",
                      boxShadow:chapterDropdownOpen ? "0 0 0 3px rgba(49,92,235,.09)" : "0 3px 12px rgba(15,35,75,.04)",
                      textAlign:"left"
                    }}
                  >
                    <span style={{ minWidth:0, display:"flex", flexDirection:"column", gap:3 }}>
                      <span style={{ fontSize:12, fontWeight:850 }}>
                        {selectedChapters.length ? `${selectedChapters.length} Chapters Selected` : "Select Chapters"}
                      </span>
                      <span style={{ fontSize:10, color:"#8190a6", fontWeight:500, overflow:"hidden", textOverflow:"ellipsis", whiteSpace:"nowrap", maxWidth:"min(65vw,420px)" }}>
                        {selectedChapters.length ? selectedChapters.slice(0,2).join(" · ") + (selectedChapters.length > 2 ? ` +${selectedChapters.length - 2} more` : "") : "Choose one or more chapters from the list"}
                      </span>
                    </span>
                    <span style={{ display:"flex", alignItems:"center", gap:9, flexShrink:0 }}>
                      <span style={{ background:"#eaf1ff", color:"#214b9b", borderRadius:999, padding:"5px 9px", fontSize:10, fontWeight:900 }}>
                        {selectedChapters.length}/{chapters.length}
                      </span>
                      <ChevronDown size={17} style={{ color:"#315ceb", transform:chapterDropdownOpen ? "rotate(180deg)" : "none", transition:"transform .18s" }} />
                    </span>
                  </button>

                  {chapterDropdownOpen && (
                    <div style={{
                      position:"absolute",
                      zIndex:30,
                      top:"calc(100% + 7px)",
                      left:0,
                      right:0,
                      padding:12,
                      border:"1px solid #d8e3f2",
                      borderRadius:14,
                      background:"#fff",
                      boxShadow:"0 16px 38px rgba(15,35,75,.16)"
                    }}>
                      <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", gap:8, marginBottom:10 }}>
                        <div style={{ color:"#18365f", fontSize:11, fontWeight:900 }}>CHOOSE CHAPTERS</div>
                        <div style={{ color:"#718198", fontSize:10, fontWeight:700 }}>{selectedChapters.length} selected</div>
                      </div>
                      <div style={{ display:"flex", gap:7, marginBottom:10 }}>
                        <button
                          type="button"
                          className="secondary"
                          style={{ padding:"6px 10px", fontSize:10, borderRadius:8 }}
                          onClick={() => setSelectedChapters(chapters.map(x => x.chapter))}
                        >
                          <CheckSquare size={12} /> Select All
                        </button>
                        <button
                          type="button"
                          className="secondary"
                          style={{ padding:"6px 10px", fontSize:10, borderRadius:8 }}
                          onClick={() => { setSelectedChapters([]); setSelectedTopics([]); }}
                        >
                          Clear All
                        </button>
                      </div>
                      <div style={{ maxHeight:260, overflowY:"auto", display:"grid", gridTemplateColumns:"1fr", gap:6, paddingRight:2 }}>
                        {chapters.map((x, index) => {
                          const checked = selectedChapters.includes(x.chapter);
                          return (
                            <label key={x.chapter} style={{
                              display:"flex", alignItems:"center", gap:10,
                              minHeight:43, padding:"8px 10px", borderRadius:10,
                              cursor:"pointer",
                              border:checked ? "1px solid #8eafff" : "1px solid #e7edf5",
                              background:checked ? "linear-gradient(100deg,#edf4ff,#f8faff)" : "#fff"
                            }}>
                              <input
                                type="checkbox"
                                checked={checked}
                                onChange={() => {
                                  const next = checked
                                    ? selectedChapters.filter(name => name !== x.chapter)
                                    : [...selectedChapters, x.chapter];
                                  setSelectedChapters(next);
                                  if (checked) setSelectedTopics(old => old.filter(value => value.split("|||")[0] !== x.chapter));
                                }}
                                style={{ width:18, height:18, accentColor:"#315ceb", flexShrink:0, cursor:"pointer" }}
                              />
                              <span style={{ color:checked ? "#163c83" : "#34445c", fontSize:12, fontWeight:checked ? 800 : 650, lineHeight:1.35, flex:1 }}>
                                <span style={{ color:checked ? "#315ceb" : "#9aa8ba", marginRight:7, fontSize:10 }}>{String(index + 1).padStart(2,"0")}</span>
                                {x.chapter}
                              </span>
                              {checked && <CheckCircle2 size={15} style={{ color:"#315ceb", flexShrink:0 }} />}
                            </label>
                          );
                        })}
                      </div>
                      <button
                        type="button"
                        className="primary"
                        onClick={() => setChapterDropdownOpen(false)}
                        style={{ width:"100%", marginTop:10, justifyContent:"center", borderRadius:9 }}
                      >
                        Done · Apply Selection
                      </button>
                    </div>
                  )}
                </div>
              </Field>

              <Field label="TOPICS · MULTI SELECT">
                <div style={{ position:"relative", width:"100%" }}>
                  <button type="button" className="secondary" disabled={!selectedChapters.length}
                    onClick={() => setTopicDropdownOpen(open => !open)}
                    style={{ width:"100%", minHeight:50, display:"flex", alignItems:"center", justifyContent:"space-between", gap:12, padding:"10px 13px", borderRadius:12, border:topicDropdownOpen ? "1.5px solid #4778e8" : "1px solid #d7e1ef", background:"linear-gradient(110deg,#ffffff,#f6f9ff)", color:"#18365f", textAlign:"left" }}>
                    <span style={{ minWidth:0, display:"flex", flexDirection:"column", gap:3 }}>
                      <span style={{ fontSize:12, fontWeight:850 }}>{selectedTopics.length ? `${selectedTopics.length} Topics Selected` : "Select Topics"}</span>
                      <span style={{ fontSize:10, color:"#8190a6", overflow:"hidden", textOverflow:"ellipsis", whiteSpace:"nowrap", maxWidth:"min(65vw,420px)" }}>{selectedTopics.length ? selectedTopics.map(key => key.split("|||")[1]).slice(0,2).join(" · ") + (selectedTopics.length > 2 ? ` +${selectedTopics.length-2} more` : "") : "Choose topics from selected chapters"}</span>
                    </span>
                    <span style={{ display:"flex", alignItems:"center", gap:9, flexShrink:0 }}><span style={{ background:"#eaf1ff", color:"#214b9b", borderRadius:999, padding:"5px 9px", fontSize:10, fontWeight:900 }}>{selectedTopics.length}/{topicOptions.length}</span><ChevronDown size={17} style={{ color:"#315ceb", transform:topicDropdownOpen ? "rotate(180deg)" : "none" }} /></span>
                  </button>
                  {topicDropdownOpen && <div style={{ position:"absolute", zIndex:29, top:"calc(100% + 7px)", left:0, right:0, padding:12, border:"1px solid #d8e3f2", borderRadius:14, background:"#fff", boxShadow:"0 16px 38px rgba(15,35,75,.16)" }}>
                    <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:10 }}><div style={{ color:"#18365f", fontSize:11, fontWeight:900 }}>CHOOSE TOPICS</div><div style={{ color:"#718198", fontSize:10, fontWeight:700 }}>{selectedTopics.length} selected</div></div>
                    <div style={{ display:"flex", gap:7, marginBottom:10 }}>
                      <button type="button" className="secondary" style={{ padding:"6px 10px", fontSize:10, borderRadius:8 }} onClick={() => setSelectedTopics(topicOptions.map(x => `${x.chapter}|||${x.topic}`))}> <CheckSquare size={12}/> Select All</button>
                      <button type="button" className="secondary" style={{ padding:"6px 10px", fontSize:10, borderRadius:8 }} onClick={() => { setSelectedTopics([]); setSelectedSubtopics([]); }}>Clear All</button>
                    </div>
                    <div style={{ maxHeight:250, overflowY:"auto", display:"grid", gap:6 }}>
                      {topicOptions.map((item,index) => { const key=`${item.chapter}|||${item.topic}`; const checked=selectedTopics.includes(key); return <label key={key} style={{ display:"flex", alignItems:"center", gap:10, minHeight:42, padding:"8px 10px", borderRadius:10, cursor:"pointer", border:checked?"1px solid #8eafff":"1px solid #e7edf5", background:checked?"linear-gradient(100deg,#edf4ff,#f8faff)":"#fff" }}>
                        <input type="checkbox" checked={checked} onChange={() => { setSelectedTopics(old => checked ? old.filter(v=>v!==key) : [...old,key]); if(checked) setSelectedSubtopics(old=>old.filter(v=>!v.startsWith(key+"|||"))); }} style={{ width:18,height:18,accentColor:"#315ceb",flexShrink:0 }}/>
                        <span style={{ color:checked?"#163c83":"#34445c",fontSize:12,fontWeight:checked?800:650,flex:1 }}><span style={{ color:"#8b9bb0",fontSize:10,marginRight:6 }}>{item.chapter} ·</span>{item.topic}</span>
                        {checked && <CheckCircle2 size={15} style={{color:"#315ceb"}}/>}
                      </label>; })}
                    </div>
                    <button type="button" className="primary" onClick={()=>setTopicDropdownOpen(false)} style={{width:"100%",marginTop:10,justifyContent:"center",borderRadius:9}}>Done · Apply Selection</button>
                  </div>}
                </div>
                <div style={{ fontSize:10,color:"#64748b",marginTop:5 }}>Topics ఎంచుకోకపోతే selected Chapters లోని అన్ని Topics ఉపయోగించబడతాయి.</div>
              </Field>

              <Field label="SUBTOPICS · MULTI SELECT">
                <div style={{ position:"relative", width:"100%" }}>
                  <button type="button" className="secondary" disabled={!selectedTopics.length}
                    onClick={() => setSubtopicDropdownOpen(open => !open)}
                    style={{ width:"100%", minHeight:50, display:"flex", alignItems:"center", justifyContent:"space-between", gap:12, padding:"10px 13px", borderRadius:12, border:subtopicDropdownOpen ? "1.5px solid #4778e8" : "1px solid #d7e1ef", background:"linear-gradient(110deg,#ffffff,#f6f9ff)", color:"#18365f", textAlign:"left" }}>
                    <span style={{ minWidth:0, display:"flex", flexDirection:"column", gap:3 }}><span style={{fontSize:12,fontWeight:850}}>{selectedSubtopics.length ? `${selectedSubtopics.length} Subtopics Selected` : "Select Subtopics"}</span><span style={{fontSize:10,color:"#8190a6",overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap",maxWidth:"min(65vw,420px)"}}>{selectedSubtopics.length ? selectedSubtopics.map(v=>v.split("|||")[2]).slice(0,2).join(" · ")+(selectedSubtopics.length>2?` +${selectedSubtopics.length-2} more`:"") : "Choose subtopics from selected topics"}</span></span>
                    <span style={{display:"flex",alignItems:"center",gap:9,flexShrink:0}}><span style={{background:"#eaf1ff",color:"#214b9b",borderRadius:999,padding:"5px 9px",fontSize:10,fontWeight:900}}>{selectedSubtopics.length}/{subtopicOptions.length}</span><ChevronDown size={17} style={{color:"#315ceb",transform:subtopicDropdownOpen?"rotate(180deg)":"none"}}/></span>
                  </button>
                  {subtopicDropdownOpen && <div style={{position:"absolute",zIndex:28,top:"calc(100% + 7px)",left:0,right:0,padding:12,border:"1px solid #d8e3f2",borderRadius:14,background:"#fff",boxShadow:"0 16px 38px rgba(15,35,75,.16)"}}>
                    <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:10}}><div style={{color:"#18365f",fontSize:11,fontWeight:900}}>CHOOSE SUBTOPICS</div><div style={{color:"#718198",fontSize:10,fontWeight:700}}>{selectedSubtopics.length} selected</div></div>
                    <div style={{display:"flex",gap:7,marginBottom:10}}><button type="button" className="secondary" style={{padding:"6px 10px",fontSize:10,borderRadius:8}} onClick={()=>setSelectedSubtopics(subtopicOptions.map(x=>`${x.chapter}|||${x.topic}|||${x.subtopic}`))}><CheckSquare size={12}/> Select All</button><button type="button" className="secondary" style={{padding:"6px 10px",fontSize:10,borderRadius:8}} onClick={()=>setSelectedSubtopics([])}>Clear All</button></div>
                    <div style={{maxHeight:250,overflowY:"auto",display:"grid",gap:6}}>{subtopicOptions.map((item,index)=>{const key=`${item.chapter}|||${item.topic}|||${item.subtopic}`;const checked=selectedSubtopics.includes(key);return <label key={key} style={{display:"flex",alignItems:"center",gap:10,minHeight:40,padding:"8px 10px",borderRadius:10,cursor:"pointer",border:checked?"1px solid #8eafff":"1px solid #e7edf5",background:checked?"linear-gradient(100deg,#edf4ff,#f8faff)":"#fff"}}><input type="checkbox" checked={checked} onChange={()=>setSelectedSubtopics(old=>checked?old.filter(v=>v!==key):[...old,key])} style={{width:18,height:18,accentColor:"#315ceb",flexShrink:0}}/><span style={{color:checked?"#163c83":"#34445c",fontSize:12,fontWeight:checked?800:650,flex:1}}><span style={{color:"#8b9bb0",fontSize:10,marginRight:6}}>{item.topic} ·</span>{item.subtopic}</span>{checked&&<CheckCircle2 size={15} style={{color:"#315ceb"}}/>}</label>})}</div>
                    <button type="button" className="primary" onClick={()=>setSubtopicDropdownOpen(false)} style={{width:"100%",marginTop:10,justifyContent:"center",borderRadius:9}}>Done · Apply Selection</button>
                  </div>}
                </div>
                <div style={{fontSize:10,color:"#64748b",marginTop:5}}>Subtopics ఎంచుకోకపోతే selected Topics లోని అన్ని Subtopics పరిగణించబడతాయి.</div>
              </Field>

            </div>

            {sourceMode === "book" && (
              <div
                className="notice"
                style={{
                  background:"#eff6ff",
                  color:"#1e40af"
                }}
              >
                <strong>Multi-chapter extraction:</strong>
                {" "}ఎంచుకున్న ప్రతి Chapter heading నుంచి తదుపరి Chapter heading వరకు PDF scan అవుతుంది.
                Book extractionలో Topic ఆధారంగా text filtering చేయకుండా, Chapter పరిధిలోని question blocks చూపిస్తాము.
              </div>
            )}
          </Section>

          {/* ONLINE SETTINGS */}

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

                <Field label="DIFFICULTY (SELECT MULTIPLE)">
                  <div style={{ display:"flex", gap:8, flexWrap:"wrap", minHeight:42, alignItems:"center" }}>
                    {["Easy","Medium","Hard"].map(level => (
                      <label key={level} style={{
                        display:"inline-flex", alignItems:"center", gap:6,
                        padding:"9px 11px", border:"1px solid #dce4f0",
                        borderRadius:8,
                        background:selectedDifficulties.includes(level) ? "#eff6ff" : "#fff",
                        color:"#172554", fontSize:12, fontWeight:700
                      }}>
                        <input
                          type="checkbox"
                          checked={selectedDifficulties.includes(level)}
                          onChange={e => setSelectedDifficulties(old =>
                            e.target.checked ? [...old, level] : old.filter(item => item !== level)
                          )}
                        />
                        {level}
                      </label>
                    ))}
                  </div>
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
                    ].map(x => (
                      <option key={x}>{x}</option>
                    ))}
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
                Generate solutions (6–7 lines, no step numbering)
              </label>
            </Section>
          ) : (

            <Section
              title="02. Select Uploaded Book"
              subtitle="Planner & Books లో upload చేసిన PDF ఎంచుకోండి."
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
                <div
                  className="notice"
                  style={{
                    background:"#fff7ed",
                    color:"#9a3412"
                  }}
                >
                  Books కనిపించడం లేదు. Sidebar → Planner & Books లో PDF upload చేయండి.
                </div>
              )}

              <div className="fields" style={{ marginTop:14 }}>
                <Field label="SCANNED PDF OCR">
                  <select
                    style={inputStyle}
                    value={ocrEnabled ? "yes" : "no"}
                    onChange={e =>
                      setOcrEnabled(e.target.value === "yes")
                    }
                  >
                    <option value="yes">Enable English OCR</option>
                    <option value="no">Text PDFs only</option>
                  </select>
                </Field>
              </div>

              <div
                className="notice"
                style={{
                  background:"#eff6ff",
                  color:"#1e40af"
                }}
              >
                <ScanText
                  size={15}
                  style={{ verticalAlign:"middle" }}
                />
                {" "}PDF మొత్తం Chapter heading కోసం పరిశీలించబడుతుంది.
                Scanned PDF అయితే English OCR ఉపయోగించబడుతుంది.
              </div>

              <button
                className="primary"
                onClick={extractFromBook}
                disabled={
                  extracting ||
                  !books.length ||
                  !selectedChapters.length ||
                  !selectedBook
                }
              >
                {extracting
                  ? <Loader2 size={16} />
                  : <Search size={16} />
                }

                {extracting
                  ? "Scanning PDF..."
                  : "Find Chapter & Extract Questions"
                }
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
            </Section>
          )}

          {/* PAPER DETAILS */}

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
              <button
                className="secondary"
                onClick={resetForm}
              >
                <RefreshCw size={14} />
                Reset
              </button>

              {sourceMode === "online" && (
                <button
                  className="primary"
                  onClick={generateOnline}
                  disabled={loading || !selectedChapters.length || !selectedDifficulties.length}
                >
                  {loading
                    ? <Loader2 size={16} />
                    : <WandSparkles size={16} />
                  }

                  {loading
                    ? (generationProgress || "Generating...")
                    : `Generate ${mode} Questions`
                  }
                </button>
              )}
            </div>
          </Section>

          {error && (
            <div
              className="notice"
              style={{
                background:"#fff1f2",
                color:"#be123c"
              }}
            >
              <AlertCircle size={15} /> {error}
            </div>
          )}

          {notice && (
            <div
              className="notice"
              style={{
                background:"#ecfdf5",
                color:"#047857"
              }}
            >
              <CheckCircle2 size={15} /> {notice}
            </div>
          )}
        </div>

        {/* RIGHT SIDE */}

        <div className="no-print">

          <Section
            title="Paper Summary"
            subtitle="మీ ఎంపిక చేసిన వివరాలు."
            icon={Eye}
          >
            {[
              ["Mode", mode],
              [
                "Source",
                sourceMode === "online" ? "Online AI" : "Uploaded Book"
              ],
              ["Exam", examName],
              ["Subject", subject],
              ["Chapters", selectedChapters.length ? selectedChapters.join(", ") : "Not selected"],
              ["Topics", selectedTopics.length ? selectedTopics.map(value => value.split("|||")[1]).join(", ") : "All Topics"],
              ["Selected", selectedCandidates.length],
              ["Paper Questions", questions.length],
              ["Difficulty", selectedDifficulties.join(", ") || "Not selected"],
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
            subtitle="Student and Faculty copies."
            icon={Download}
          >
            <button
              className="primary"
              style={{
                width:"100%",
                background:"#102B50"
              }}
              onClick={() => printPaper("student")}
            >
              <Download size={15} />
              Download Student PDF
            </button>

            <button
              className="primary"
              style={{
                width:"100%",
                marginTop:9,
                background:"#F5D78E",
                color:"#102B50"
              }}
              onClick={() => printPaper("faculty")}
            >
              <Download size={15} />
              Download Faculty PDF
            </button>

            <div style={{ marginTop: 14, padding: 12, border: "1px solid #dce4f0", borderRadius: 10, background: "#f8fafc" }}>
              <div style={{ fontSize: 12, fontWeight: 800, color: "#102B50", marginBottom: 8 }}>
                Google Drive + Master Sheet
              </div>
              <input
                type="file"
                accept="application/pdf,.pdf"
                onChange={e => setDriveFile(e.target.files?.[0] || null)}
                style={{ width: "100%", fontSize: 11, marginBottom: 8 }}
              />
              <button
                className="primary"
                style={{ width: "100%", background: "#166534" }}
                onClick={uploadPdfToDrive}
                disabled={driveUploading || !driveFile}
              >
                {driveUploading ? "Uploading..." : "Upload PDF + Update Master Sheet"}
              </button>
              <p style={{ fontSize: 10, color: "#64748b", lineHeight: 1.5, margin: "7px 0 0" }}>
                PDFని ముందుగా Save as PDF చేసి, ఇక్కడ select చేయండి.
              </p>
            </div>

            <button
              className="secondary"
              style={{
                width:"100%",
                marginTop:9
              }}
              onClick={() => setShowAnswers(!showAnswers)}
            >
              <Eye size={14} />
              {showAnswers
                ? "Hide Answers & Solutions"
                : "Show Answers & Solutions"
              }
            </button>

            <p style={{
              fontSize:11,
              color:"#8996aa",
              lineHeight:1.6
            }}>
              Browser Print windowలో Save as PDF ఎంచుకోండి.
            </p>
          </Section>
        </div>
      </div>

      {/* EXTRACTED QUESTION REVIEW */}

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
                style={{
                  ...inputStyle,
                  maxWidth:300
                }}
                placeholder="Search questions or PDF name..."
                value={searchText}
                onChange={e => setSearchText(e.target.value)}
              />

              <button
                className="secondary"
                onClick={
                  allVisibleSelected
                    ? clearSelection
                    : selectAllCandidates
                }
              >
                <CheckSquare size={14} />
                {allVisibleSelected
                  ? "Clear Visible"
                  : "Select All"
                }
              </button>

              <button
                className="secondary"
                onClick={clearSelection}
              >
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
                    <span>
                      <FileText size={12} /> {q.bookName}
                    </span>
                    <span>PDF Page: {q.page}</span>
                  </div>
                </div>

                <textarea
                  value={q.question}
                  onChange={e =>
                    updateCandidate(q.id, "question", e.target.value)
                  }
                />

                <div className="fields" style={{ marginTop:10 }}>
                  <Field label="ANSWER">
                    <input
                      style={inputStyle}
                      value={q.answer}
                      onChange={e =>
                        updateCandidate(q.id, "answer", e.target.value)
                      }
                      placeholder="Enter correct answer"
                    />
                  </Field>


                </div>

                <Field label="SOLUTION">
                  <textarea
                    style={{ marginTop:10 }}
                    value={q.solution}
                    onChange={e =>
                      updateCandidate(q.id, "solution", e.target.value)
                    }
                    placeholder="Enter solution without step numbering..."
                  />
                </Field>
              </div>
            ))}
          </Section>
        </div>
      )}

      {/* FINAL QUESTION PAPER */}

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
          {/* Preview banner: hidden in PDF */}

          <div className="print-banner">
            <div className="print-brand">PRAVEEN SIR MATHS ACADEMY</div>
            <div className="print-document-title">{paperTitle || title || "Mathematics Daily Practice Paper"}</div>
            <div className="print-meta">
              <span>{examName}</span>
              <span>{subject}</span>
              <span>{mode === "DPP" ? "DAILY PRACTICE PAPER" : "PRACTICE TEST"}</span>
            </div>
            <div className="print-chapters">
              <strong>Chapter(s):</strong> {selectedChapters.join(" · ")}
              {selectedTopics.length > 0 && <><span className="print-meta-separator"> | </span><strong>Topic(s):</strong> {selectedTopics.map(value => value.split("|||")[1]).join(", ")}</>}
            </div>
            <div className="print-student-line">
              <span>Name: __________________________________</span>
              <span>Date: __________________</span>
            </div>
          </div>

          {questions.map((q, i) => (
            <div className="question-card" key={i}>
              <div style={{
                display:"flex",
                justifyContent:"space-between",
                gap:8,
                fontSize:11,
                color:"#64748b",
                marginBottom:9
              }}>
                <strong style={{ color:"#102B50" }}>
                  Q{i + 1}.
                </strong>


              </div>

              <div className="question-text">
                <MathText text={q.question || ""} />
              </div>

              {q.options && q.options.length > 0 && (
                <div className="options-grid">
                  {q.options.map((option, j) => (
                    <div key={j}>
                      ({String.fromCharCode(65 + j)}){" "}
                      <MathText text={option} />
                    </div>
                  ))}
                </div>
              )}

              {showAnswers && (
                <div className="answer-panel">
                  <div className="answer-heading">
                    Answer:{" "}
                    <MathText text={q.answer || "Not provided – verify manually."} />
                  </div>

                  <div className="solution-heading">Solution:</div>
                  <div className="solution-content">
                    <MathText text={q.solution || "Not provided – add solution manually."} />
                  </div>

                  <div className="final-answer">
                    {(() => {
                      const details = getAnswerDetails(q.answer, q.options || []);
                      return (
                        <>
                          {details.label}
                          {details.optionText && (
                            <>{" — "}<MathText text={details.optionText} /></>
                          )}
                        </>
                      );
                    })()}
                  </div>
                </div>
              )}

              {/* EDITING */}

              <div className="no-print" style={{ marginTop:10 }}>
                <label style={labelStyle}>
                  EDIT QUESTION
                </label>

                <textarea
                  value={q.question || ""}
                  onChange={e =>
                    updateQuestion(i, "question", e.target.value)
                  }
                />

                <div className="fields" style={{ marginTop:8 }}>
                  <Field label="ANSWER">
                    <input
                      style={inputStyle}
                      value={q.answer || ""}
                      onChange={e =>
                        updateQuestion(i, "answer", e.target.value)
                      }
                    />
                  </Field>

                  <Field label="SOLUTION">
                    <textarea
                      style={{ minHeight:90 }}
                      value={q.solution || ""}
                      onChange={e =>
                        updateQuestion(i, "solution", e.target.value)
                      }
                    />
                  </Field>
                </div>

                <button
                  className="secondary"
                  style={{ marginTop:9 }}
                  onClick={() =>
                    setQuestions(old =>
                      old.filter((_, j) => j !== i)
                    )
                  }
                >
                  <Trash2 size={13} />
                  Remove Question
                </button>
              </div>

              {q.source && (
                <div className="no-print" style={{
                  fontSize:10,
                  color:"#94a3b8",
                  marginTop:8
                }}>
                  Source: {q.source}
                </div>
              )}
            </div>
          ))}

          {/* FACULTY ANSWER KEY - only in Faculty PDF */}

          {showAnswers && (
            <section className="answer-key">
              <h3>ANSWER KEY</h3>

              <div className="answer-key-grid">
                {questions.map((q, i) => (
                  <div key={q.id || i}>
                    <strong>{i + 1}.</strong>{" "}
                    {getAnswerKeyLabel(q.answer, q.options || [])}
                  </div>
                ))}
              </div>
            </section>
          )}

          <div className="final-footer">
            PRAVEEN SIR MATHS ACADEMY · MATHEMATICS
          </div>

          <div className="no-print" style={{
            display:"flex",
            gap:9,
            flexWrap:"wrap",
            marginTop:15
          }}>
            <button
              className="primary"
              onClick={() => printPaper("student")}
            >
              <Download size={15} />
              Student PDF
            </button>

            <button
              className="primary"
              style={{
                background:"#D9A441",
                color:"#102B50"
              }}
              onClick={() => printPaper("faculty")}
            >
              <Download size={15} />
              Faculty PDF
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
