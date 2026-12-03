
import React, { useState } from "react";
import {
  Sparkles, BookOpen, FileText, Settings2, Calculator,
  Download, Eye, Plus, ChevronRight, Layers, Target,
  Clock, CheckCircle2, GraduationCap, WandSparkles,
  FileQuestion, ChartNoAxesCombined
} from "lucide-react";

const exams = ["TG IPE", "AP IPE", "EAPCET", "JEE Mains"];

export default function Curation() {
  const [exam, setExam] = useState("EAPCET");
  const [topic, setTopic] = useState("");
  const [subtopic, setSubtopic] = useState("");
  const [count, setCount] = useState("25");
  const [level, setLevel] = useState("EAPCET Level");
  const [type, setType] = useState("MCQ");
  const [content, setContent] = useState("Detailed Solutions");
  const [source, setSource] = useState("Mixed Questions");
  const [title, setTitle] = useState("Mathematics Practice Worksheet");
  const [generated, setGenerated] = useState(false);

  const generate = () => {
    if (!topic.trim() || !subtopic.trim()) {
      alert("Please enter Topic and Subtopic.");
      return;
    }
    setGenerated(true);
  };

  const reset = () => {
    setTopic("");
    setSubtopic("");
    setGenerated(false);
  };

  const inputStyle = {
    width: "100%",
    padding: "12px 14px",
    border: "1px solid #dce3ef",
    borderRadius: "9px",
    fontSize: "14px",
    outline: "none",
    background: "#fff",
    color: "#172554",
    boxSizing: "border-box"
  };

  const labelStyle = {
    display: "block",
    fontSize: "13px",
    fontWeight: 700,
    color: "#334155",
    marginBottom: "8px"
  };

  const cardStyle = {
    background: "#fff",
    border: "1px solid #e7ebf2",
    borderRadius: "15px",
    padding: "20px",
    boxShadow: "0 3px 12px rgba(15,23,42,.035)"
  };

  const options = [
    { name: "10 Questions", value: "10" },
    { name: "25 Questions", value: "25" },
    { name: "50 Questions", value: "50" },
    { name: "100 Questions", value: "100" }
  ];

  return (
    <div className="curation-app">
      <style>{`
        .curation-app {
          color:#172554;
          font-family:inherit;
          width:100%;
        }
        .curation-app * { box-sizing:border-box; }
        .curation-app button,
        .curation-app input,
        .curation-app textarea,
        .curation-app select { font-family:inherit; }
        .curation-app button { cursor:pointer; }
        .curation-app .studio-grid {
          display:grid;
          grid-template-columns:minmax(0,1.45fr) minmax(260px,.8fr);
          gap:20px;
          align-items:start;
        }
        .curation-app .field-grid {
          display:grid;
          grid-template-columns:1fr 1fr;
          gap:16px;
        }
        .curation-app .choice-grid {
          display:grid;
          grid-template-columns:repeat(4,1fr);
          gap:9px;
        }
        .curation-app .choice {
          border:1px solid #dce3ef;
          border-radius:9px;
          padding:11px 5px;
          background:white;
          color:#475569;
          font-size:12px;
          font-weight:700;
        }
        .curation-app .choice.active {
          background:#eff6ff;
          color:#1d4ed8;
          border:1px solid #3b82f6;
        }
        .curation-app .primary {
          background:#2455d6;
          color:white;
          border:0;
          border-radius:10px;
          padding:13px 18px;
          font-size:14px;
          font-weight:700;
          display:inline-flex;
          align-items:center;
          justify-content:center;
          gap:9px;
        }
        .curation-app .primary:hover { background:#1744b7; }
        .curation-app .secondary {
          background:white;
          border:1px solid #dce3ef;
          color:#334155;
          border-radius:9px;
          padding:11px 15px;
          font-size:13px;
          font-weight:700;
        }
        .curation-app .side-stat {
          display:flex;
          align-items:center;
          gap:12px;
          padding:13px 0;
          border-bottom:1px solid #edf0f5;
        }
        .curation-app .side-stat:last-child { border:0; }
        .curation-app .icon-box {
          width:39px;
          height:39px;
          border-radius:10px;
          display:flex;
          align-items:center;
          justify-content:center;
          flex-shrink:0;
        }
        .curation-app .preview-paper {
          background:#fff;
          border:1px solid #e2e8f0;
          border-radius:10px;
          padding:22px 17px;
          min-height:210px;
          box-shadow:0 3px 12px rgba(15,23,42,.04);
        }
        @media(max-width:850px) {
          .curation-app .studio-grid { grid-template-columns:1fr; }
        }
        @media(max-width:520px) {
          .curation-app .field-grid { grid-template-columns:1fr; }
          .curation-app .choice-grid { grid-template-columns:repeat(2,1fr); }
          .curation-app .header-row { align-items:flex-start!important; }
        }
      `}</style>

      {/* Header */}
      <div style={{
        display:"flex", justifyContent:"space-between",
        alignItems:"center", gap:12, marginBottom:22,
        flexWrap:"wrap"
      }} className="header-row">
        <div>
          <div style={{
            color:"#2563eb", fontSize:11, fontWeight:800,
            letterSpacing:1.5, marginBottom:7
          }}>
            PRAVEEN SIR MATHS ACADEMY
          </div>
          <h1 style={{
            fontSize:26, margin:0, fontWeight:800,
            letterSpacing:-.7, color:"#172554"
          }}>
            AI Question Studio
          </h1>
          <p style={{color:"#64748b",fontSize:13,margin:"7px 0 0"}}>
            Create Mathematics questions, DPPs and exam papers.
          </p>
        </div>
        <div style={{
          background:"#eff6ff", color:"#1d4ed8",
          padding:"9px 13px", borderRadius:9,
          display:"flex", alignItems:"center", gap:7,
          fontSize:12, fontWeight:700
        }}>
          <Sparkles size={16}/> AI WORKSPACE
        </div>
      </div>

      {/* Quick Stats */}
      <div style={{
        display:"grid",
        gridTemplateColumns:"repeat(auto-fit,minmax(130px,1fr))",
        gap:12, marginBottom:22
      }}>
        {[
          [FileQuestion,"Question Generator","AI Creation","#eff6ff","#2563eb"],
          [BookOpen,"Question Bank","Central Library","#f0fdf4","#16a34a"],
          [FileText,"DPP Builder","PDF Worksheets","#fff7ed","#ea580c"],
          [ChartNoAxesCombined,"Test Builder","Exam Papers","#f5f3ff","#7c3aed"]
        ].map(([Icon,name,sub,bg,color])=>(
          <div key={name} style={{
            ...cardStyle,padding:14,
            display:"flex",alignItems:"center",gap:11
          }}>
            <div className="icon-box" style={{background:bg,color}}>
              <Icon size={20}/>
            </div>
            <div>
              <div style={{fontSize:12,fontWeight:800}}>{name}</div>
              <div style={{fontSize:10,color:"#94a3b8",marginTop:4}}>{sub}</div>
            </div>
          </div>
        ))}
      </div>

      <div className="studio-grid">

        {/* Main Form */}
        <div style={{display:"flex",flexDirection:"column",gap:17}}>

          <section style={cardStyle}>
            <div style={{
              display:"flex",alignItems:"center",gap:10,
              marginBottom:20
            }}>
              <div className="icon-box" style={{
                background:"#eff6ff",color:"#2563eb"
              }}>
                <GraduationCap size={21}/>
              </div>
              <div>
                <h2 style={{fontSize:17,margin:0}}>Question Configuration</h2>
                <p style={{fontSize:12,color:"#94a3b8",margin:"4px 0 0"}}>
                  Select your examination and syllabus.
                </p>
              </div>
            </div>

            <div className="field-grid">
              <div>
                <label style={labelStyle}>Select Exam</label>
                <select style={inputStyle} value={exam}
                  onChange={e=>setExam(e.target.value)}>
                  {exams.map(x=><option key={x}>{x}</option>)}
                </select>
              </div>
              <div>
                <label style={labelStyle}>Subject</label>
                <input style={{...inputStyle,background:"#f8fafc"}}
                  value="Mathematics" readOnly/>
              </div>
            </div>
          </section>

          <section style={cardStyle}>
            <div style={{
              display:"flex",alignItems:"center",gap:10,
              marginBottom:20
            }}>
              <div className="icon-box" style={{
                background:"#f0fdf4",color:"#16a34a"
              }}>
                <Layers size={21}/>
              </div>
              <div>
                <h2 style={{fontSize:17,margin:0}}>Topic & Subtopic</h2>
                <p style={{fontSize:12,color:"#94a3b8",margin:"4px 0 0"}}>
                  Specify the exact concepts for question creation.
                </p>
              </div>
            </div>

            <div style={{marginBottom:16}}>
              <label style={labelStyle}>Main Topic *</label>
              <input style={inputStyle}
                placeholder="Example: Differentiation"
                value={topic}
                onChange={e=>{setTopic(e.target.value);setGenerated(false);}}
              />
            </div>

            <div>
              <label style={labelStyle}>Subtopic(s) *</label>
              <textarea style={{
                ...inputStyle,minHeight:105,resize:"vertical",
                lineHeight:1.7
              }}
                placeholder={"Example:\n1. Derivatives of implicit functions\n2. Logarithmic differentiation\n3. Parametric differentiation"}
                value={subtopic}
                onChange={e=>{setSubtopic(e.target.value);setGenerated(false);}}
              />
              <p style={{fontSize:11,color:"#94a3b8",margin:"7px 0 0"}}>
                Tip: Enter multiple subtopics on separate lines.
              </p>
            </div>
          </section>

          <section style={cardStyle}>
            <div style={{
              display:"flex",alignItems:"center",gap:10,
              marginBottom:20
            }}>
              <div className="icon-box" style={{
                background:"#fff7ed",color:"#ea580c"
              }}>
                <Settings2 size={21}/>
              </div>
              <div>
                <h2 style={{fontSize:17,margin:0}}>Question Settings</h2>
                <p style={{fontSize:12,color:"#94a3b8",margin:"4px 0 0"}}>
                  Customize your question paper.
                </p>
              </div>
            </div>

            <div style={{marginBottom:19}}>
              <label style={labelStyle}>Number of Questions</label>
              <div className="choice-grid">
                {options.map(o=>(
                  <button key={o.value}
                    className={`choice ${count===o.value?"active":""}`}
                    onClick={()=>setCount(o.value)}>
                    {o.name}
                  </button>
                ))}
              </div>
            </div>

            <div className="field-grid">
              <div>
                <label style={labelStyle}>Difficulty Level</label>
                <select style={inputStyle} value={level}
                  onChange={e=>setLevel(e.target.value)}>
                  {[
                    "IPE Level","EAPCET Level",
                    "JEE Mains Level","Advanced Level",
                    "Mixed Difficulty"
                  ].map(x=><option key={x}>{x}</option>)}
                </select>
              </div>
              <div>
                <label style={labelStyle}>Question Type</label>
                <select style={inputStyle} value={type}
                  onChange={e=>setType(e.target.value)}>
                  {[
                    "MCQ","VSAQ","SAQ","LAQ","Mixed"
                  ].map(x=><option key={x}>{x}</option>)}
                </select>
              </div>
            </div>

            <div style={{marginTop:17}}>
              <label style={labelStyle}>Question Source</label>
              <select style={inputStyle} value={source}
                onChange={e=>setSource(e.target.value)}>
                {[
                  "Mixed Questions","Textbook Based",
                  "Previous Year Questions",
                  "Model Questions","Conceptual Questions"
                ].map(x=><option key={x}>{x}</option>)}
              </select>
            </div>

            <div style={{marginTop:17}}>
              <label style={labelStyle}>PDF Content</label>
              <select style={inputStyle} value={content}
                onChange={e=>setContent(e.target.value)}>
                {[
                  "Questions Only",
                  "Questions + Answer Key",
                  "Detailed Solutions"
                ].map(x=><option key={x}>{x}</option>)}
              </select>
            </div>
          </section>

          <section style={cardStyle}>
            <div style={{
              display:"flex",alignItems:"center",gap:10,
              marginBottom:17
            }}>
              <div className="icon-box" style={{
                background:"#f5f3ff",color:"#7c3aed"
              }}>
                <FileText size={21}/>
              </div>
              <div>
                <h2 style={{fontSize:17,margin:0}}>PDF Customization</h2>
                <p style={{fontSize:12,color:"#94a3b8",margin:"4px 0 0"}}>
                  Customize your academy worksheet.
                </p>
              </div>
            </div>

            <label style={labelStyle}>PDF Document Title</label>
            <input style={inputStyle} value={title}
              onChange={e=>setTitle(e.target.value)}/>

            <div style={{
              display:"flex",gap:10,alignItems:"flex-start",
              background:"#f8fafc",padding:13,
              borderRadius:9,marginTop:16
            }}>
              <Calculator size={20} color="#2563eb"/>
              <div>
                <strong style={{fontSize:12}}>Mathematical Formatting</strong>
                <p style={{fontSize:11,color:"#64748b",margin:"5px 0 0",lineHeight:1.6}}>
                  PDF will be designed for proper mathematical equations,
                  fractions, integrals, matrices and symbols using LaTeX rendering.
                </p>
              </div>
            </div>
          </section>

          <div style={{
            display:"flex",gap:10,flexWrap:"wrap",
            justifyContent:"flex-end"
          }}>
            <button className="secondary" onClick={reset}>
              Reset Form
            </button>
            <button className="primary" onClick={generate}>
              <WandSparkles size={17}/> Generate Questions
            </button>
          </div>
        </div>

        {/* Right Preview Panel */}
        <div style={{display:"flex",flexDirection:"column",gap:17}}>

          <section style={cardStyle}>
            <div style={{
              display:"flex",justifyContent:"space-between",
              alignItems:"center",marginBottom:16
            }}>
              <h2 style={{fontSize:16,margin:0}}>PDF Preview</h2>
              <Eye size={19} color="#64748b"/>
            </div>

            <div className="preview-paper">
              <div style={{
                textAlign:"center",
                borderBottom:"2px solid #2455d6",
                paddingBottom:13,marginBottom:15
              }}>
                <div style={{
                  fontSize:10,fontWeight:800,
                  color:"#2455d6",letterSpacing:1
                }}>
                  PRAVEEN SIR MATHS ACADEMY
                </div>
                <h3 style={{
                  fontSize:15,margin:"9px 0 5px",
                  color:"#172554"
                }}>
                  {title}
                </h3>
                <div style={{fontSize:10,color:"#64748b"}}>
                  {exam} | Mathematics
                </div>
              </div>

              <div style={{fontSize:11,lineHeight:1.9,color:"#334155"}}>
                <div><b>Topic:</b> {topic || "Your Topic"}</div>
                <div><b>Subtopic:</b> {subtopic || "Your Subtopic"}</div>
                <div><b>Questions:</b> {count}</div>
                <div><b>Level:</b> {level}</div>
                <div><b>Type:</b> {type}</div>
                <div><b>Content:</b> {content}</div>
              </div>

              <div style={{
                marginTop:19,padding:12,
                background:"#f8fafc",borderRadius:7,
                textAlign:"center"
              }}>
                <FileText size={25} color="#94a3b8"/>
                <p style={{
                  fontSize:10,color:"#94a3b8",
                  margin:"6px 0 0"
                }}>
                  Question paper preview will appear here.
                </p>
              </div>
            </div>

            <div style={{
              display:"flex",gap:8,marginTop:13
            }}>
              <div style={{
                flex:1,padding:10,borderRadius:8,
                background:"#eff6ff",color:"#1d4ed8",
                textAlign:"center",fontSize:11,fontWeight:700
              }}>
                <Eye size={15} style={{verticalAlign:"middle"}}/> Preview
              </div>
              <div style={{
                flex:1,padding:10,borderRadius:8,
                background:"#f1f5f9",color:"#64748b",
                textAlign:"center",fontSize:11,fontWeight:700
              }}>
                <Download size={15} style={{verticalAlign:"middle"}}/> PDF Export
              </div>
            </div>
          </section>

          <section style={cardStyle}>
            <h3 style={{fontSize:15,margin:"0 0 13px"}}>
              Generation Summary
            </h3>

            {[
              [BookOpen,"Exam",exam],
              [Layers,"Topic",topic||"Not selected"],
              [FileQuestion,"Questions",count],
              [Target,"Difficulty",level],
              [Clock,"Format",type]
            ].map(([Icon,name,value])=>(
              <div className="side-stat" key={name}>
                <div className="icon-box" style={{
                  background:"#f1f5f9",color:"#475569"
                }}>
                  <Icon size={18}/>
                </div>
                <div style={{minWidth:0}}>
                  <div style={{fontSize:10,color:"#94a3b8"}}>{name}</div>
                  <div style={{
                    fontSize:12,fontWeight:700,
                    marginTop:3,overflowWrap:"anywhere"
                  }}>{value}</div>
                </div>
              </div>
            ))}
          </section>

          {generated && (
            <section style={{
              ...cardStyle,
              border:"1px solid #bfdbfe",
              background:"#eff6ff"
            }}>
              <div style={{
                display:"flex",gap:9,alignItems:"center",
                color:"#1d4ed8"
              }}>
                <CheckCircle2 size={20}/>
                <strong style={{fontSize:14}}>Configuration Ready!</strong>
              </div>
              <p style={{
                color:"#475569",fontSize:12,
                lineHeight:1.7,margin:"10px 0 0"
              }}>
                Your question generation settings are ready.
                AI generation and PDF download will be connected
                in the next development step.
              </p>
            </section>
          )}

          <section style={{
            ...cardStyle,
            background:"#172554",color:"#fff",
            border:"none"
          }}>
            <Sparkles size={23} color="#facc15"/>
            <h3 style={{fontSize:16,margin:"12px 0 7px"}}>
              Smart Question Curation
            </h3>
            <p style={{
              color:"#cbd5e1",fontSize:12,
              lineHeight:1.7,margin:0
            }}>
              Generate exam-oriented Mathematics practice material
              with structured topics, difficulty levels and solutions.
            </p>
          </section>
        </div>
      </div>
    </div>
  );
}
