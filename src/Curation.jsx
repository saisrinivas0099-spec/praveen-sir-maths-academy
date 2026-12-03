
import React, { useMemo, useState } from "react";
import {
  Sparkles, BookOpen, FileText, Settings2, Calculator,
  Download, Eye, Layers, Target, Clock, CheckCircle2,
  GraduationCap, WandSparkles, FileQuestion, ChevronRight,
  SlidersHorizontal, Zap, RefreshCw
} from "lucide-react";

import {
  EXAMS,
  YEARS,
  getChapters,
  getTopics,
  getSubtopics
} from "./syllabusData";

export default function Curation() {
  const [exam, setExam] = useState("TG_EAPCET");
  const [year, setYear] = useState("1st Year");
  const [subject, setSubject] = useState("Mathematics");
  const [chapter, setChapter] = useState("");
  const [topic, setTopic] = useState("");
  const [subtopic, setSubtopic] = useState("");

  const [count, setCount] = useState(25);
  const [level, setLevel] = useState("EAPCET Level");
  const [type, setType] = useState("MCQ");
  const [output, setOutput] = useState("Detailed Solutions");
  const [source, setSource] = useState("Mixed Questions");
  const [paperTitle, setPaperTitle] = useState("Mathematics Practice Paper");
  const [notice, setNotice] = useState("");

  const chapters = useMemo(
    () => getChapters(exam, year),
    [exam, year]
  );

  const topics = useMemo(
    () => getTopics(exam, year, chapter),
    [exam, year, chapter]
  );

  const subtopics = useMemo(
    () => getSubtopics(exam, year, chapter, topic),
    [exam, year, chapter, topic]
  );

  const blue = "#315CEB";

  const field = {
    width: "100%",
    padding: "13px 14px",
    border: "1px solid #e2e8f0",
    borderRadius: 10,
    fontSize: 14,
    color: "#172554",
    background: "#fff",
    outline: "none"
  };

  const label = {
    display: "block",
    fontSize: 12,
    fontWeight: 750,
    color: "#475569",
    marginBottom: 9,
    letterSpacing: ".2px"
  };

  const card = {
    background: "#fff",
    border: "1px solid #e8edf5",
    borderRadius: 17,
    padding: 22,
    boxShadow: "0 5px 22px rgba(15,23,42,.035)"
  };

  const SectionHeading = ({ icon: Icon, title, subtitle }) => (
    <div style={{
      display: "flex",
      gap: 12,
      alignItems: "center",
      marginBottom: 22
    }}>
      <div style={{
        width: 42,
        height: 42,
        borderRadius: 12,
        background: "#eef3ff",
        color: blue,
        display: "grid",
        placeItems: "center"
      }}>
        <Icon size={21} />
      </div>
      <div>
        <h3 style={{
          fontSize: 16,
          fontWeight: 800,
          margin: 0,
          color: "#172554"
        }}>{title}</h3>
        <p style={{
          fontSize: 12,
          color: "#94a3b8",
          margin: "5px 0 0"
        }}>{subtitle}</p>
      </div>
    </div>
  );

  const selectStyle = {
    ...field,
    cursor: "pointer"
  };

  const create = () => {
    if (!chapter || !topic || !subtopic) {
      setNotice("Please select Chapter, Topic and Subtopic.");
      return;
    }

    setNotice(
      "Your configuration is ready. AI question generation will be connected in the next development step."
    );
  };

  const reset = () => {
    setExam("TG_EAPCET");
    setYear("1st Year");
    setSubject("Mathematics");
    setChapter("");
    setTopic("");
    setSubtopic("");
    setCount(25);
    setNotice("");
  };

  return (
    <div className="premium-studio">
      <style>{`
        .premium-studio {
          color: #172554;
          font-family: inherit;
          width: 100%;
        }

        .premium-studio * {
          box-sizing: border-box;
        }

        .premium-studio button,
        .premium-studio input,
        .premium-studio select {
          font-family: inherit;
        }

        .premium-studio button {
          cursor: pointer;
        }

        .premium-studio .studio-layout {
          display: grid;
          grid-template-columns: minmax(0,1.25fr) minmax(290px,.75fr);
          gap: 20px;
          align-items: start;
        }

        .premium-studio .two-fields {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 15px;
        }

        .premium-studio .count-grid {
          display: grid;
          grid-template-columns: repeat(4,1fr);
          gap: 9px;
        }

        .premium-studio .count-btn {
          border: 1px solid #e2e8f0;
          background: white;
          color: #64748b;
          padding: 12px 5px;
          border-radius: 10px;
          font-size: 12px;
          font-weight: 750;
        }

        .premium-studio .count-btn.active {
          color: #2452d8;
          background: #edf3ff;
          border: 1px solid #5278ed;
        }

        .premium-studio .main-btn {
          border: 0;
          background: #315ceb;
          color: white;
          border-radius: 11px;
          padding: 14px 20px;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          gap: 9px;
          font-size: 13px;
          font-weight: 800;
          box-shadow: 0 5px 13px rgba(49,92,235,.2);
        }

        .premium-studio .outline-btn {
          background: white;
          border: 1px solid #dce4ef;
          color: #475569;
          border-radius: 10px;
          padding: 12px 15px;
          font-weight: 700;
          font-size: 12px;
        }

        .premium-studio .summary-row {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 10px;
          padding: 12px 0;
          border-bottom: 1px solid #edf1f6;
          font-size: 12px;
        }

        .premium-studio .summary-row:last-child {
          border: 0;
        }

        .premium-studio input:focus,
        .premium-studio select:focus {
          border-color: #5278ed;
          box-shadow: 0 0 0 3px rgba(49,92,235,.09);
        }

        @media(max-width:850px) {
          .premium-studio .studio-layout {
            grid-template-columns: 1fr;
          }
        }

        @media(max-width:520px) {
          .premium-studio .two-fields {
            grid-template-columns: 1fr;
          }

          .premium-studio .count-grid {
            grid-template-columns: repeat(2,1fr);
          }
        }
      `}</style>

      {/* HERO */}
      <div style={{
        background: "linear-gradient(115deg,#101d43 0%,#183879 60%,#315ceb 100%)",
        padding: "27px",
        borderRadius: 19,
        color: "white",
        marginBottom: 22,
        position: "relative",
        overflow: "hidden"
      }}>
        <div style={{
          display: "inline-flex",
          alignItems: "center",
          gap: 7,
          background: "rgba(255,255,255,.12)",
          padding: "7px 11px",
          borderRadius: 30,
          fontSize: 10,
          fontWeight: 800,
          letterSpacing: 1.2
        }}>
          <Sparkles size={14} color="#facc15" />
          AI POWERED WORKSPACE
        </div>

        <h1 style={{
          fontSize: 27,
          fontWeight: 850,
          margin: "15px 0 8px",
          color: "white"
        }}>
          AI Question Studio
        </h1>

        <p style={{
          color: "#dbeafe",
          fontSize: 13,
          lineHeight: 1.6,
          maxWidth: 470,
          margin: 0
        }}>
          Create Mathematics DPPs, curate questions
          and build exam-ready question papers.
        </p>

        <div style={{
          display: "flex",
          gap: 18,
          marginTop: 21,
          flexWrap: "wrap",
          fontSize: 11,
          color: "#dbeafe"
        }}>
          <span><CheckCircle2 size={14} /> Exam focused</span>
          <span><Calculator size={14} /> LaTeX ready</span>
          <span><FileText size={14} /> PDF workflow</span>
        </div>
      </div>

      {/* NAVIGATION */}
      <div style={{
        display: "flex",
        gap: 8,
        flexWrap: "wrap",
        marginBottom: 21
      }}>
        {[
          [WandSparkles, "AI Generator"],
          [BookOpen, "Question Bank"],
          [FileText, "DPP Builder"],
          [Target, "Test Builder"]
        ].map(([Icon, name], index) => (
          <div key={name} style={{
            display: "flex",
            alignItems: "center",
            gap: 8,
            padding: "11px 14px",
            borderRadius: 10,
            background: index === 0 ? "#eaf0ff" : "#fff",
            color: index === 0 ? blue : "#64748b",
            border: index === 0
              ? "1px solid #c9d8ff"
              : "1px solid #e8edf5",
            fontSize: 12,
            fontWeight: 800
          }}>
            <Icon size={16} /> {name}
          </div>
        ))}
      </div>

      <div className="studio-layout">
        <div style={{
          display: "flex",
          flexDirection: "column",
          gap: 17
        }}>

          {/* SYLLABUS */}
          <section style={card}>
            <SectionHeading
              icon={BookOpen}
              title="01. Select Your Syllabus"
              subtitle="Choose Exam, Year, Chapter, Topic and Subtopic."
            />

            <div className="two-fields">
              <div>
                <label style={label}>TARGET EXAM</label>
                <select
                  style={selectStyle}
                  value={exam}
                  onChange={e => {
                    setExam(e.target.value);
                    setChapter("");
                    setTopic("");
                    setSubtopic("");
                  }}
                >
                  {EXAMS.map(item => (
                    <option key={item.id} value={item.id}>
                      {item.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label style={label}>YEAR / CLASS</label>
                <select
                  style={selectStyle}
                  value={year}
                  onChange={e => {
                    setYear(e.target.value);
                    setChapter("");
                    setTopic("");
                    setSubtopic("");
                  }}
                >
                  {YEARS.map(item => (
                    <option key={item.id} value={item.id}>
                      {item.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label style={label}>SUBJECT</label>
                <select
                  style={selectStyle}
                  value={subject}
                  onChange={e => setSubject(e.target.value)}
                >
                  <option value="Mathematics">Mathematics</option>
                </select>
              </div>

              <div>
                <label style={label}>CHAPTER</label>
                <select
                  style={selectStyle}
                  value={chapter}
                  onChange={e => {
                    setChapter(e.target.value);
                    setTopic("");
                    setSubtopic("");
                  }}
                >
                  <option value="">Select Chapter</option>
                  {chapters.map(item => (
                    <option key={item.chapter} value={item.chapter}>
                      {item.chapter}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label style={label}>TOPIC</label>
                <select
                  style={selectStyle}
                  value={topic}
                  disabled={!chapter}
                  onChange={e => {
                    setTopic(e.target.value);
                    setSubtopic("");
                  }}
                >
                  <option value="">Select Topic</option>
                  {topics.map(item => (
                    <option key={item.topic} value={item.topic}>
                      {item.topic}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label style={label}>SUBTOPIC</label>
                <select
                  style={selectStyle}
                  value={subtopic}
                  disabled={!topic}
                  onChange={e => setSubtopic(e.target.value)}
                >
                  <option value="">Select Subtopic</option>
                  {subtopics.map(item => (
                    <option key={item} value={item}>
                      {item}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div style={{
              marginTop: 18,
              padding: 13,
              background: "#f8faff",
              border: "1px solid #e8efff",
              borderRadius: 11,
              fontSize: 11,
              color: "#64748b",
              lineHeight: 1.8
            }}>
              <b style={{color: "#244fcb"}}>Selected Path:</b>
              <br />
              {exam} / {year} / {chapter || "Chapter"} /
              {topic || "Topic"} / {subtopic || "Subtopic"}
            </div>
          </section>

          {/* QUESTION CONFIGURATION */}
          <section style={card}>
            <SectionHeading
              icon={SlidersHorizontal}
              title="02. Question Configuration"
              subtitle="Control quantity, difficulty and format."
            />

            <label style={label}>NUMBER OF QUESTIONS</label>

            <div className="count-grid">
              {[10, 25, 50, 100].map(n => (
                <button
                  key={n}
                  className={`count-btn ${count === n ? "active" : ""}`}
                  onClick={() => setCount(n)}
                >
                  {n} Questions
                </button>
              ))}
            </div>

            <div className="two-fields" style={{marginTop: 20}}>
              <div>
                <label style={label}>DIFFICULTY LEVEL</label>
                <select
                  style={selectStyle}
                  value={level}
                  onChange={e => setLevel(e.target.value)}
                >
                  {[
                    "IPE Level",
                    "EAPCET Level",
                    "JEE Mains Level",
                    "Advanced Level",
                    "Mixed Difficulty"
                  ].map(x => <option key={x}>{x}</option>)}
                </select>
              </div>

              <div>
                <label style={label}>QUESTION FORMAT</label>
                <select
                  style={selectStyle}
                  value={type}
                  onChange={e => setType(e.target.value)}
                >
                  {["MCQ", "VSAQ", "SAQ", "LAQ", "Mixed"].map(x => (
                    <option key={x}>{x}</option>
                  ))}
                </select>
              </div>
            </div>

            <div className="two-fields" style={{marginTop: 17}}>
              <div>
                <label style={label}>QUESTION SOURCE</label>
                <select
                  style={selectStyle}
                  value={source}
                  onChange={e => setSource(e.target.value)}
                >
                  {[
                    "Mixed Questions",
                    "Textbook Based",
                    "Previous Year Questions",
                    "Model Questions",
                    "Conceptual Questions"
                  ].map(x => <option key={x}>{x}</option>)}
                </select>
              </div>

              <div>
                <label style={label}>SOLUTION FORMAT</label>
                <select
                  style={selectStyle}
                  value={output}
                  onChange={e => setOutput(e.target.value)}
                >
                  {[
                    "Questions Only",
                    "Questions + Answer Key",
                    "Detailed Solutions"
                  ].map(x => <option key={x}>{x}</option>)}
                </select>
              </div>
            </div>
          </section>

          {/* DOCUMENT */}
          <section style={card}>
            <SectionHeading
              icon={FileText}
              title="03. Document Design"
              subtitle="Set up your academy-branded paper."
            />

            <label style={label}>DOCUMENT TITLE</label>

            <input
              style={field}
              value={paperTitle}
              onChange={e => setPaperTitle(e.target.value)}
            />

            <div style={{
              marginTop: 15,
              padding: 14,
              borderRadius: 11,
              background: "#f8faff",
              border: "1px solid #e8efff",
              display: "flex",
              gap: 12,
              alignItems: "center"
            }}>
              <Calculator size={22} color={blue} />
              <div>
                <strong style={{fontSize: 12}}>
                  Professional Maths Typesetting
                </strong>
                <p style={{
                  fontSize: 11,
                  color: "#64748b",
                  lineHeight: 1.6,
                  margin: "4px 0 0"
                }}>
                  Fractions, matrices, integrals and equations.
                </p>
              </div>
            </div>
          </section>

          {/* ACTIONS */}
          <div style={{
            display: "flex",
            justifyContent: "flex-end",
            gap: 10,
            flexWrap: "wrap"
          }}>
            <button className="outline-btn" onClick={reset}>
              <RefreshCw size={14} /> Reset
            </button>

            <button className="main-btn" onClick={create}>
              <WandSparkles size={17} />
              Generate Questions
              <ChevronRight size={16} />
            </button>
          </div>

          {notice && (
            <div style={{
              padding: 14,
              borderRadius: 10,
              background: "#eff6ff",
              color: "#1d4ed8",
              fontSize: 12,
              fontWeight: 700
            }}>
              {notice}
            </div>
          )}
        </div>

        {/* RIGHT PANEL */}
        <div style={{
          display: "flex",
          flexDirection: "column",
          gap: 17
        }}>
          <section style={card}>
            <div style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              marginBottom: 18
            }}>
              <div>
                <h3 style={{fontSize: 15, margin: 0, fontWeight: 800}}>
                  Live Paper Preview
                </h3>
                <p style={{
                  fontSize: 11,
                  color: "#94a3b8",
                  margin: "5px 0 0"
                }}>
                  Document appearance
                </p>
              </div>

              <div style={{
                background: "#eff6ff",
                color: blue,
                padding: "7px 9px",
                borderRadius: 8,
                fontSize: 10,
                fontWeight: 800
              }}>
                <Eye size={13} /> PREVIEW
              </div>
            </div>

            <div style={{
              background: "white",
              border: "1px solid #e2e8f0",
              padding: 20,
              borderRadius: 8,
              minHeight: 300
            }}>
              <div style={{
                textAlign: "center",
                borderBottom: "2px solid #244fcb",
                paddingBottom: 13,
                marginBottom: 15
              }}>
                <div style={{
                  fontSize: 9,
                  fontWeight: 900,
                  letterSpacing: 1,
                  color: "#244fcb"
                }}>
                  PRAVEEN SIR MATHS ACADEMY
                </div>

                <h3 style={{
                  fontSize: 14,
                  margin: "9px 0 5px",
                  color: "#172554"
                }}>
                  {paperTitle}
                </h3>

                <div style={{fontSize: 9, color: "#64748b"}}>
                  {EXAMS.find(x => x.id === exam)?.name} · {year} · {subject}
                </div>
              </div>

              <div style={{
                fontSize: 10,
                color: "#334155",
                lineHeight: 2
              }}>
                <div><b>Chapter:</b> {chapter || "Not selected"}</div>
                <div><b>Topic:</b> {topic || "Not selected"}</div>
                <div><b>Subtopic:</b> {subtopic || "Not selected"}</div>
                <div><b>Questions:</b> {count}</div>
                <div><b>Level:</b> {level}</div>
                <div><b>Type:</b> {type}</div>
              </div>

              <div style={{
                borderTop: "1px solid #e2e8f0",
                marginTop: 14,
                paddingTop: 13
              }}>
                <b style={{fontSize: 10}}>Instructions</b>
                <p style={{
                  fontSize: 9,
                  color: "#64748b",
                  lineHeight: 1.7
                }}>
                  Answer all questions. Show necessary mathematical steps.
                </p>
              </div>

              <div style={{
                textAlign: "center",
                fontSize: 8,
                color: "#94a3b8",
                marginTop: 24
              }}>
                — PAGE 1 —
              </div>
            </div>
          </section>

          <section style={card}>
            <h3 style={{fontSize: 15, margin: "0 0 8px"}}>
              Generation Summary
            </h3>

            <p style={{
              fontSize: 11,
              color: "#94a3b8",
              margin: "0 0 9px"
            }}>
              Your current paper configuration
            </p>

            {[
              ["Exam", EXAMS.find(x => x.id === exam)?.name],
              ["Year", year],
              ["Subject", subject],
              ["Chapter", chapter || "Not selected"],
              ["Topic", topic || "Not selected"],
              ["Subtopic", subtopic || "Not selected"],
              ["Question Count", count],
              ["Difficulty", level],
              ["Question Type", type],
              ["Source", source],
              ["Solution Format", output]
            ].map(([name, value]) => (
              <div className="summary-row" key={name}>
                <span style={{color: "#64748b"}}>{name}</span>
                <b style={{
                  color: "#172554",
                  textAlign: "right",
                  maxWidth: "58%",
                  overflowWrap: "anywhere"
                }}>
                  {value}
                </b>
              </div>
            ))}
          </section>

          <section style={{
            background: "linear-gradient(135deg,#101d43,#1e438e)",
            color: "white",
            borderRadius: 16,
            padding: 20
          }}>
            <div style={{
              width: 39,
              height: 39,
              borderRadius: 11,
              background: "rgba(255,255,255,.13)",
              display: "grid",
              placeItems: "center"
            }}>
              <Zap size={21} color="#facc15" />
            </div>

            <h3 style={{fontSize: 15, margin: "14px 0 7px"}}>
              Built for Maths Educators
            </h3>

            <p style={{
              color: "#cbd5e1",
              fontSize: 11,
              lineHeight: 1.8,
              margin: 0
            }}>
              Create structured exam-oriented worksheets and
              detailed solutions in one workspace.
            </p>
          </section>
        </div>
      </div>
    </div>
  );
}
