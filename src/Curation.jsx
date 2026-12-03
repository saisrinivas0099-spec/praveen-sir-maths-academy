
import React, { useMemo, useState } from "react";
import {
  Sparkles, BookOpen, Calculator, WandSparkles,
  RefreshCw, Download, Trash2, Loader2, Eye,
  ChevronRight, CheckCircle2, AlertCircle
} from "lucide-react";
import { InlineMath, BlockMath } from "react-katex";
import "katex/dist/katex.min.css";

import {
  EXAMS,
  getChapters,
  getTopics,
  getSubtopics
} from "./syllabusData";

function MathText({ text = "" }) {
  const parts = String(text).split(
    /(\$\$[\s\S]+?\$\$|\$[^$\n]+?\$|\\\[[\s\S]+?\\\]|\\\([\s\S]+?\\\))/g
  );

  return (
    <span>
      {parts.map((part, i) => {
        if (
          (part.startsWith("$$") && part.endsWith("$$")) ||
          (part.startsWith("\\[") && part.endsWith("\\]"))
        ) {
          const math = part.startsWith("$$")
            ? part.slice(2, -2)
            : part.slice(2, -2);
          return <BlockMath key={i} math={math} />;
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

const fieldStyle = {
  width: "100%",
  padding: "12px 13px",
  border: "1px solid #dfe6f1",
  borderRadius: 9,
  background: "#fff",
  color: "#172554",
  fontSize: 13,
  outline: "none"
};

const labelStyle = {
  display: "block",
  fontSize: 11,
  fontWeight: 800,
  color: "#52617a",
  marginBottom: 8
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
      border: "1px solid #e8edf5",
      borderRadius: 15,
      padding: 19,
      marginBottom: 16,
      boxShadow: "0 4px 16px #17255408"
    }}>
      <div style={{
        display: "flex",
        gap: 11,
        alignItems: "center",
        marginBottom: 19
      }}>
        <div style={{
          width: 39,
          height: 39,
          display: "grid",
          placeItems: "center",
          background: "#edf3ff",
          color: "#315ceb",
          borderRadius: 10
        }}>
          <Icon size={19} />
        </div>
        <div>
          <h3 style={{ margin: 0, fontSize: 15, color: "#172554" }}>
            {title}
          </h3>
          <p style={{ margin: "4px 0 0", fontSize: 11, color: "#8996aa" }}>
            {subtitle}
          </p>
        </div>
      </div>
      {children}
    </section>
  );
}

export default function Curation({ mode = "DPP" }) {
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

  const [questions, setQuestions] = useState([]);
  const [paperTitle, setPaperTitle] = useState("");
  const [loading, setLoading] = useState(false);
  const [notice, setNotice] = useState("");
  const [error, setError] = useState("");
  const [showAnswers, setShowAnswers] = useState(true);

  const chapters = useMemo(
    () => getChapters(exam),
    [exam]
  );

  const topics = useMemo(
    () => getTopics(exam, chapter),
    [exam, chapter]
  );

  const subtopics = useMemo(
    () => getSubtopics(exam, chapter, topic),
    [exam, chapter, topic]
  );

  const examName =
    EXAMS.find(x => x.id === exam)?.name || exam;

  const updateQuestion = (index, key, value) => {
    setQuestions(old =>
      old.map((q, i) =>
        i === index ? { ...q, [key]: value } : q
      )
    );
  };

  async function generateQuestions() {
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
        headers: {
          "Content-Type": "application/json"
        },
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
        throw new Error(
          data.error || "Question generation failed."
        );
      }

      setPaperTitle(data.paperTitle || title);

      setQuestions(
        (data.questions || []).map((q, i) => ({
          ...q,
          questionNumber: i + 1
        }))
      );

      setNotice(
        `${(data.questions || []).length} questions generated successfully.`
      );
    } catch (err) {
      setError(
        err.message || "Something went wrong. Please try again."
      );
    } finally {
      setLoading(false);
    }
  }

  function resetForm() {
    setChapter("");
    setTopic("");
    setSubtopic("");
    setQuestions([]);
    setNotice("");
    setError("");
    setCount(mode === "DPP" ? 10 : 25);
  }

  function printPaper() {
    if (!questions.length) {
      setError("ముందుగా Questions Generate చేయండి.");
      return;
    }
    window.print();
  }

  const cardButton = active => ({
    padding: "11px 15px",
    borderRadius: 9,
    border: active
      ? "1px solid #315ceb"
      : "1px solid #dfe6f1",
    background: active ? "#edf3ff" : "#fff",
    color: active ? "#2455d6" : "#64748b",
    fontSize: 12,
    fontWeight: 800,
    cursor: "pointer"
  });

  return (
    <div className="curation-page" style={{ color: "#172554" }}>
      <style>{`
        .curation-page * { box-sizing: border-box; }
        .curation-page button { font-family: inherit; }
        .curation-page .curation-grid {
          display:grid;
          grid-template-columns:minmax(0,1.2fr) minmax(260px,.8fr);
          gap:17px;
          align-items:start;
        }
        .curation-page .fields {
          display:grid;
          grid-template-columns:1fr 1fr;
          gap:15px;
        }
        .curation-page .primary {
          border:0;
          background:#315ceb;
          color:white;
          padding:13px 18px;
          border-radius:9px;
          font-size:12px;
          font-weight:800;
          cursor:pointer;
          display:inline-flex;
          align-items:center;
          justify-content:center;
          gap:8px;
        }
        .curation-page .primary:disabled {
          opacity:.6;
          cursor:not-allowed;
        }
        .curation-page .secondary {
          border:1px solid #dfe6f1;
          background:white;
          color:#475569;
          padding:11px 14px;
          border-radius:9px;
          font-size:12px;
          font-weight:750;
          cursor:pointer;
        }
        .curation-page textarea {
          width:100%;
          min-height:75px;
          padding:11px;
          border:1px solid #dfe6f1;
          border-radius:9px;
          font:13px inherit;
          color:#172554;
          resize:vertical;
        }
        .curation-page .question-card {
          border:1px solid #e7edf5;
          border-radius:12px;
          padding:16px;
          margin:13px 0;
          background:#fff;
          break-inside:avoid;
        }
        .curation-page .math-content {
          font-size:14px;
          line-height:1.9;
        }
        @media(max-width:850px) {
          .curation-page .curation-grid {
            grid-template-columns:1fr;
          }
        }
        @media(max-width:540px) {
          .curation-page .fields {
            grid-template-columns:1fr;
          }
        }
        @media print {
          body { background:white !important; }
          .no-print { display:none !important; }
          .curation-page { color:#111 !important; }
          .curation-page .question-card {
            border:0;
            border-bottom:1px solid #ddd;
          }
          .curation-page textarea {
            border:0;
            padding:0;
          }
          .curation-page .print-paper {
            display:block !important;
          }
          @page { size:A4; margin:16mm; }
        }
      `}</style>

      <div className="no-print" style={{
        padding: 23,
        borderRadius: 16,
        color: "#fff",
        background: "linear-gradient(115deg,#101d43,#244a9d,#315ceb)",
        marginBottom: 18
      }}>
        <div style={{
          display: "inline-flex",
          gap: 7,
          alignItems: "center",
          fontSize: 10,
          fontWeight: 800,
          color: "#ffe08a"
        }}>
          <Sparkles size={15} /> GEMINI AI WORKSPACE
        </div>

        <h1 style={{ margin: "12px 0 6px", fontSize: 25 }}>
          {mode === "DPP"
            ? "DPP Curation Studio"
            : "Test Curation Studio"}
        </h1>

        <p style={{
          margin: 0,
          color: "#dbeafe",
          fontSize: 12,
          lineHeight: 1.7
        }}>
          Praveen Sir Maths Academy · Create and curate Mathematics questions.
        </p>
      </div>

      <div className="curation-grid">
        <div className="no-print">
          <Section
            title="01. Select Syllabus"
            subtitle="Exam నుంచి Subtopic వరకు ఎంపిక చేయండి."
            icon={BookOpen}
          >
            <div className="fields">
              <Field label="EXAM">
                <select
                  style={fieldStyle}
                  value={exam}
                  onChange={e => {
                    setExam(e.target.value);
                    setChapter("");
                    setTopic("");
                    setSubtopic("");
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
                  style={fieldStyle}
                  value={subject}
                  onChange={e => setSubject(e.target.value)}
                >
                  <option value="Mathematics">Mathematics</option>
                </select>
              </Field>

              <Field label="CHAPTER">
                <select
                  style={fieldStyle}
                  value={chapter}
                  onChange={e => {
                    setChapter(e.target.value);
                    setTopic("");
                    setSubtopic("");
                  }}
                >
                  <option value="">Select Chapter</option>
                  {chapters.map(x => (
                    <option key={x.chapter} value={x.chapter}>
                      {x.chapter}
                    </option>
                  ))}
                </select>
              </Field>

              <Field label="TOPIC">
                <select
                  style={fieldStyle}
                  value={topic}
                  disabled={!chapter}
                  onChange={e => {
                    setTopic(e.target.value);
                    setSubtopic("");
                  }}
                >
                  <option value="">Select Topic</option>
                  {topics.map(x => (
                    <option key={x.topic} value={x.topic}>
                      {x.topic}
                    </option>
                  ))}
                </select>
              </Field>

              <Field label="SUBTOPIC">
                <select
                  style={fieldStyle}
                  value={subtopic}
                  disabled={!topic}
                  onChange={e => setSubtopic(e.target.value)}
                >
                  <option value="">Select Subtopic</option>
                  {subtopics.map(x => (
                    <option key={x} value={x}>
                      {x}
                    </option>
                  ))}
                </select>
              </Field>
            </div>
          </Section>

          <Section
            title="02. Question Settings"
            subtitle="మీ అవసరానికి తగ్గట్టుగా ప్రశ్నలను తయారు చేయండి."
            icon={Calculator}
          >
            <Field label="NUMBER OF QUESTIONS">
              <div style={{
                display: "flex",
                gap: 8,
                flexWrap: "wrap"
              }}>
                {[5, 10, 20, 25, 30, 50].map(n => (
                  <button
                    key={n}
                    style={cardButton(count === n)}
                    onClick={() => setCount(n)}
                  >
                    {n}
                  </button>
                ))}
              </div>
            </Field>

            <div className="fields" style={{ marginTop: 18 }}>
              <Field label="DIFFICULTY">
                <select
                  style={fieldStyle}
                  value={difficulty}
                  onChange={e => setDifficulty(e.target.value)}
                >
                  {["Easy", "Medium", "Hard", "Mixed"].map(x => (
                    <option key={x}>{x}</option>
                  ))}
                </select>
              </Field>

              <Field label="QUESTION TYPE">
                <select
                  style={fieldStyle}
                  value={questionType}
                  onChange={e => setQuestionType(e.target.value)}
                >
                  {["MCQ", "Integer", "VSAQ", "SAQ", "LAQ", "Mixed"].map(x => (
                    <option key={x}>{x}</option>
                  ))}
                </select>
              </Field>

              <Field label="MARKS PER QUESTION">
                <select
                  style={fieldStyle}
                  value={marks}
                  onChange={e => setMarks(Number(e.target.value))}
                >
                  {[1, 2, 3, 4, 5, 6, 8, 10].map(x => (
                    <option key={x} value={x}>
                      {x} Marks
                    </option>
                  ))}
                </select>
              </Field>

              <Field label="QUESTION SOURCE STYLE">
                <select
                  style={fieldStyle}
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

            <div style={{ marginTop: 16 }}>
              <Field label="DOCUMENT TITLE">
                <input
                  style={fieldStyle}
                  value={title}
                  onChange={e => setTitle(e.target.value)}
                />
              </Field>
            </div>

            <label style={{
              display: "flex",
              gap: 9,
              alignItems: "center",
              fontSize: 12,
              marginTop: 16,
              color: "#475569"
            }}>
              <input
                type="checkbox"
                checked={includeSolutions}
                onChange={e => setIncludeSolutions(e.target.checked)}
              />
              Generate detailed step-by-step solutions
            </label>
          </Section>

          <div style={{
            display: "flex",
            gap: 9,
            flexWrap: "wrap"
          }}>
            <button className="secondary" onClick={resetForm}>
              <RefreshCw size={14} /> Reset
            </button>

            <button
              className="primary"
              onClick={generateQuestions}
              disabled={loading}
            >
              {loading
                ? <Loader2 size={16} />
                : <WandSparkles size={16} />}
              {loading
                ? "Generating..."
                : `Generate ${mode} Questions`}
              <ChevronRight size={15} />
            </button>
          </div>

          {error && (
            <div style={{
              padding: 13,
              marginTop: 14,
              borderRadius: 9,
              background: "#fff1f2",
              color: "#be123c",
              fontSize: 12
            }}>
              <AlertCircle size={15} /> {error}
            </div>
          )}

          {notice && (
            <div style={{
              padding: 13,
              marginTop: 14,
              borderRadius: 9,
              background: "#ecfdf5",
              color: "#047857",
              fontSize: 12
            }}>
              <CheckCircle2 size={15} /> {notice}
            </div>
          )}
        </div>

        <div>
          <Section
            title="Paper Summary"
            subtitle="మీరు ఎంచుకున్న వివరాలు"
            icon={Eye}
          >
            {[
              ["Mode", mode],
              ["Exam", examName],
              ["Subject", subject],
              ["Chapter", chapter || "Not selected"],
              ["Topic", topic || "Not selected"],
              ["Subtopic", subtopic || "Not selected"],
              ["Questions", count],
              ["Difficulty", difficulty],
              ["Type", questionType],
              ["Marks", marks]
            ].map(([k, v]) => (
              <div
                key={k}
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  gap: 10,
                  padding: "10px 0",
                  borderBottom: "1px solid #edf1f6",
                  fontSize: 11
                }}
              >
                <span style={{ color: "#8996aa" }}>{k}</span>
                <strong style={{ textAlign: "right" }}>{v}</strong>
              </div>
            ))}
          </Section>

          <Section
            title="Output Tools"
            subtitle="Generated paper actions"
            icon={Download}
          >
            <button
              className="primary"
              style={{ width: "100%" }}
              onClick={printPaper}
            >
              <Download size={15} /> Print / Save as PDF
            </button>

            <button
              className="secondary"
              style={{ width: "100%", marginTop: 9 }}
              onClick={() => setShowAnswers(v => !v)}
            >
              {showAnswers
                ? "Hide Answers & Solutions"
                : "Show Answers & Solutions"}
            </button>

            <p style={{
              color: "#8996aa",
              fontSize: 10,
              lineHeight: 1.6,
              marginTop: 12
            }}>
              PDF కోసం Print నొక్కి, Browserలో Save as PDF ఎంపిక చేయండి.
            </p>
          </Section>
        </div>
      </div>

      {questions.length > 0 && (
        <div style={{ marginTop: 22 }}>
          <div
            className="no-print"
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              flexWrap: "wrap",
              gap: 10
            }}
          >
            <div>
              <h2 style={{ margin: 0, fontSize: 19 }}>
                Generated Questions
              </h2>
              <p style={{ color: "#8996aa", fontSize: 11 }}>
                {questions.length} questions · Review and edit before printing.
              </p>
            </div>

            <button className="primary" onClick={printPaper}>
              <Download size={15} /> Export PDF
            </button>
          </div>

          <div
            className="print-paper"
            style={{
              background: "#fff",
              border: "1px solid #e8edf5",
              borderRadius: 14,
              padding: 20
            }}
          >
            <div style={{
              textAlign: "center",
              borderBottom: "2px solid #315ceb",
              paddingBottom: 15,
              marginBottom: 16
            }}>
              <h2 style={{
                margin: 0,
                color: "#244fcb",
                fontSize: 17
              }}>
                PRAVEEN SIR MATHS ACADEMY
              </h2>

              <h3 style={{
                margin: "9px 0 5px",
                fontSize: 16
              }}>
                {paperTitle || title}
              </h3>

              <div style={{
                color: "#64748b",
                fontSize: 11
              }}>
                {examName} · {chapter} · {topic}
              </div>
            </div>

            {questions.map((q, i) => (
              <div className="question-card" key={i}>
                <div style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  gap: 10,
                  marginBottom: 10
                }}>
                  <strong style={{ fontSize: 13 }}>
                    Q{i + 1}.
                  </strong>

                  <div
                    className="no-print"
                    style={{
                      display: "flex",
                      gap: 7,
                      alignItems: "center"
                    }}
                  >
                    <span style={{
                      fontSize: 10,
                      color: "#315ceb",
                      background: "#edf3ff",
                      padding: "5px 8px",
                      borderRadius: 6
                    }}>
                      {q.difficulty || "Mixed"}
                    </span>

                    <button
                      className="secondary"
                      onClick={() =>
                        setQuestions(old =>
                          old.filter((_, j) => j !== i)
                        )
                      }
                    >
                      <Trash2 size={13} />
                    </button>
                  </div>
                </div>

                <div className="math-content">
                  <textarea
                    className="no-print"
                    value={q.question || ""}
                    onChange={e =>
                      updateQuestion(i, "question", e.target.value)
                    }
                  />

                  <div
                    className="print-paper"
                    style={{ whiteSpace: "pre-wrap" }}
                  >
                    <MathText text={q.question || ""} />
                  </div>
                </div>

                {Array.isArray(q.options) && q.options.length > 0 && (
                  <div style={{
                    display: "grid",
                    gridTemplateColumns: "1fr 1fr",
                    gap: 9,
                    marginTop: 12,
                    fontSize: 12
                  }}>
                    {q.options.map((op, j) => (
                      <div
                        key={j}
                        style={{
                          padding: 9,
                          borderRadius: 7,
                          background: "#f7f9fc"
                        }}
                      >
                        {String.fromCharCode(65 + j)}.{" "}
                        <MathText text={op} />
                      </div>
                    ))}
                  </div>
                )}

                {showAnswers && (
                  <div style={{
                    marginTop: 13,
                    padding: 12,
                    background: "#f7faff",
                    borderRadius: 9
                  }}>
                    <strong style={{
                      fontSize: 11,
                      color: "#2455d6"
                    }}>
                      Answer:{" "}
                    </strong>

                    <span style={{ fontSize: 12 }}>
                      <MathText text={q.correctAnswer || ""} />
                    </span>

                    {includeSolutions && (
                      <div style={{ marginTop: 12 }}>
                        <label
                          className="no-print"
                          style={labelStyle}
                        >
                          EDIT SOLUTION
                        </label>

                        <textarea
                          className="no-print"
                          value={q.solution || ""}
                          onChange={e =>
                            updateQuestion(i, "solution", e.target.value)
                          }
                        />

                        <div
                          className="math-content"
                          style={{
                            marginTop: 8,
                            fontSize: 12,
                            lineHeight: 1.8
                          }}
                        >
                          <MathText text={q.solution || ""} />
                        </div>
                      </div>
                    )}
                  </div>
                )}

                <div style={{
                  marginTop: 10,
                  display: "flex",
                  justifyContent: "space-between",
                  flexWrap: "wrap",
                  gap: 8,
                  color: "#8996aa",
                  fontSize: 10
                }}>
                  <span>{q.sourceTag || "AI-generated practice"}</span>
                  <span>{q.marks || marks} Marks</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      <div
        className="no-print"
        style={{
          textAlign: "center",
          color: "#9aa5b5",
          fontSize: 10,
          marginTop: 22
        }}
      >
        Praveen Sir Maths Academy · AI-generated content should be reviewed before classroom or exam use.
      </div>
    </div>
  );
}
