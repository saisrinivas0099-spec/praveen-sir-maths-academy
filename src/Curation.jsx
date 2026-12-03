
import React, { useState } from "react";
import {
  Sparkles, BookOpen, FileText, Settings2, Calculator,
  Download, Eye, Layers, Target, Clock, CheckCircle2,
  GraduationCap, WandSparkles, FileQuestion, LayoutDashboard,
  ChevronRight, Plus, Search, SlidersHorizontal, Zap
} from "lucide-react";

export default function Curation() {
  const [exam, setExam] = useState("EAPCET");
  const [topic, setTopic] = useState("");
  const [subtopic, setSubtopic] = useState("");
  const [count, setCount] = useState(25);
  const [level, setLevel] = useState("EAPCET Level");
  const [type, setType] = useState("MCQ");
  const [output, setOutput] = useState("Detailed Solutions");
  const [source, setSource] = useState("Mixed Questions");
  const [paperTitle, setPaperTitle] = useState("Mathematics Practice Paper");
  const [notice, setNotice] = useState("");

  const blue = "#315CEB";

  const create = () => {
    if (!topic.trim() || !subtopic.trim()) {
      setNotice("Please enter Topic and Subtopic first.");
      return;
    }
    setNotice("Settings saved. AI generation will be connected in the next step.");
  };

  const field = {
    width: "100%", padding: "13px 14px",
    border: "1px solid #e2e8f0", borderRadius: 10,
    fontSize: 14, color: "#172554",
    background: "#fff", outline: "none"
  };

  const label = {
    display: "block", fontSize: 12,
    fontWeight: 750, color: "#475569",
    marginBottom: 9, letterSpacing: ".2px"
  };

  const card = {
    background: "#fff", border: "1px solid #e8edf5",
    borderRadius: 17, padding: 22,
    boxShadow: "0 5px 22px rgba(15,23,42,.035)"
  };

  const SectionHeading = ({icon: Icon, title, subtitle}) => (
    <div style={{display:"flex",gap:12,alignItems:"center",marginBottom:22}}>
      <div style={{
        width:42,height:42,borderRadius:12,
        background:"#eef3ff",color:blue,
        display:"grid",placeItems:"center"
      }}>
        <Icon size={21}/>
      </div>
      <div>
        <h3 style={{fontSize:16,fontWeight:800,margin:0,color:"#172554"}}>{title}</h3>
        <p style={{fontSize:12,color:"#94a3b8",margin:"5px 0 0"}}>{subtitle}</p>
      </div>
    </div>
  );

  return (
    <div className="premium-studio">
      <style>{`
        .premium-studio {
          color:#172554;
          font-family:inherit;
          width:100%;
        }
        .premium-studio * {box-sizing:border-box;}
        .premium-studio button,
        .premium-studio input,
        .premium-studio textarea,
        .premium-studio select {font-family:inherit;}
        .premium-studio button {cursor:pointer;}
        .premium-studio .studio-layout {
          display:grid;
          grid-template-columns:minmax(0,1.25fr) minmax(290px,.75fr);
          gap:20px;
          align-items:start;
        }
        .premium-studio .two-fields {
          display:grid;
          grid-template-columns:1fr 1fr;
          gap:15px;
        }
        .premium-studio .count-grid {
          display:grid;
          grid-template-columns:repeat(4,1fr);
          gap:9px;
        }
        .premium-studio .count-btn {
          border:1px solid #e2e8f0;
          background:white;color:#64748b;
          padding:12px 5px;border-radius:10px;
          font-size:12px;font-weight:750;
        }
        .premium-studio .count-btn.active {
          color:#2452d8;
          background:#edf3ff;
          border:1px solid #5278ed;
        }
        .premium-studio .main-btn {
          border:0;background:#315ceB;color:white;
          border-radius:11px;padding:14px 20px;
          display:inline-flex;align-items:center;
          justify-content:center;gap:9px;
          font-size:13px;font-weight:800;
          box-shadow:0 5px 13px rgba(49,92,235,.2);
        }
        .premium-studio .main-btn:hover {background:#2048ca;}
        .premium-studio .outline-btn {
          background:white;border:1px solid #dce4ef;
          color:#475569;border-radius:10px;
          padding:12px 15px;font-weight:700;
          font-size:12px;
        }
        .premium-studio .preview-page {
          background:white;border:1px solid #e2e8f0;
          padding:23px 17px;border-radius:8px;
          box-shadow:0 5px 18px rgba(15,23,42,.07);
          min-height:335px;
        }
        .premium-studio .summary-row {
          display:flex;align-items:center;
          justify-content:space-between;
          gap:10px;padding:12px 0;
          border-bottom:1px solid #edf1f6;
          font-size:12px;
        }
        .premium-studio .summary-row:last-child {border:0;}
        .premium-studio input:focus,
        .premium-studio textarea:focus,
        .premium-studio select:focus {
          border-color:#5278ed;
          box-shadow:0 0 0 3px rgba(49,92,235,.09);
        }
        @media(max-width:850px) {
          .premium-studio .studio-layout {grid-template-columns:1fr;}
        }
        @media(max-width:520px) {
          .premium-studio .two-fields {grid-template-columns:1fr;}
          .premium-studio .count-grid {grid-template-columns:repeat(2,1fr);}
        }
      `}</style>

      {/* Top Hero */}
      <div style={{
        background:"linear-gradient(115deg,#101d43 0%,#183879 60%,#315ceB 100%)",
        padding:"27px 27px 25px",borderRadius:19,
        color:"white",marginBottom:22,
        position:"relative",overflow:"hidden"
      }}>
        <div style={{
          position:"absolute",right:-20,top:-75,
          width:220,height:220,borderRadius:"50%",
          border:"1px solid rgba(255,255,255,.13)"
        }}/>
        <div style={{
          position:"absolute",right:30,top:-35,
          width:150,height:150,borderRadius:"50%",
          border:"1px solid rgba(255,255,255,.13)"
        }}/>
        <div style={{
          display:"inline-flex",alignItems:"center",gap:7,
          background:"rgba(255,255,255,.12)",
          padding:"7px 11px",borderRadius:30,
          fontSize:10,fontWeight:800,letterSpacing:1.2
        }}>
          <Sparkles size={14} color="#facc15"/> AI POWERED WORKSPACE
        </div>
        <h1 style={{
          fontSize:27,fontWeight:850,
          letterSpacing:-.8,margin:"15px 0 8px",
          color:"white"
        }}>
          AI Question Studio
        </h1>
        <p style={{
          color:"#dbeafe",fontSize:13,
          lineHeight:1.6,maxWidth:470,margin:0
        }}>
          Create high-quality Mathematics questions, curate DPPs
          and build exam-ready question papers.
        </p>
        <div style={{
          display:"flex",gap:18,marginTop:21,
          flexWrap:"wrap",fontSize:11,color:"#dbeafe"
        }}>
          <span><CheckCircle2 size={14} style={{verticalAlign:"middle"}}/> Exam focused</span>
          <span><Calculator size={14} style={{verticalAlign:"middle"}}/> LaTeX ready</span>
          <span><FileText size={14} style={{verticalAlign:"middle"}}/> PDF workflow</span>
        </div>
      </div>

      {/* Workspace Navigation */}
      <div style={{
        display:"flex",gap:8,flexWrap:"wrap",
        marginBottom:21
      }}>
        {[
          [WandSparkles,"AI Generator",true],
          [BookOpen,"Question Bank",false],
          [FileText,"DPP Builder",false],
          [Target,"Test Builder",false]
        ].map(([Icon,name,active])=>(
          <div key={name} style={{
            display:"flex",alignItems:"center",gap:8,
            padding:"11px 14px",borderRadius:10,
            background:active?"#eaf0ff":"#fff",
            color:active?blue:"#64748b",
            border:active?"1px solid #c9d8ff":"1px solid #e8edf5",
            fontSize:12,fontWeight:800
          }}>
            <Icon size={16}/>{name}
          </div>
        ))}
      </div>

      {/* Main Workspace */}
      <div className="studio-layout">

        <div style={{display:"flex",flexDirection:"column",gap:17}}>

          {/* Topic */}
          <section style={card}>
            <SectionHeading
              icon={BookOpen}
              title="01. Select Your Syllabus"
              subtitle="Choose the exam and specify the concepts."
            />

            <div className="two-fields">
              <div>
                <label style={label}>TARGET EXAM</label>
                <select style={field} value={exam}
                  onChange={e=>setExam(e.target.value)}>
                  {["TG IPE","AP IPE","EAPCET","JEE Mains"].map(x=><option key={x}>{x}</option>)}
                </select>
              </div>
              <div>
                <label style={label}>SUBJECT</label>
                <div style={{
                  ...field,background:"#f8fafc",
                  display:"flex",alignItems:"center",gap:9,
                  fontWeight:700
                }}>
                  <Calculator size={17} color={blue}/> Mathematics
                </div>
              </div>
            </div>

            <div style={{marginTop:19}}>
              <label style={label}>MAIN TOPIC *</label>
              <input style={field} placeholder="e.g. Differentiation"
                value={topic} onChange={e=>setTopic(e.target.value)}/>
            </div>

            <div style={{marginTop:17}}>
              <label style={label}>SUBTOPIC / CONCEPTS *</label>
              <textarea style={{
                ...field,minHeight:110,resize:"vertical",
                lineHeight:1.8
              }}
                placeholder={"Enter each subtopic on a new line\n\n1. Implicit differentiation\n2. Logarithmic differentiation\n3. Parametric differentiation"}
                value={subtopic}
                onChange={e=>setSubtopic(e.target.value)}
              />
              <div style={{
                fontSize:11,color:"#94a3b8",
                marginTop:8,display:"flex",
                justifyContent:"space-between"
              }}>
                <span>Multiple subtopics are supported.</span>
                <span>{subtopic.length} characters</span>
              </div>
            </div>
          </section>

          {/* Question settings */}
          <section style={card}>
            <SectionHeading
              icon={SlidersHorizontal}
              title="02. Question Configuration"
              subtitle="Control the quantity, difficulty and format."
            />

            <label style={label}>NUMBER OF QUESTIONS</label>
            <div className="count-grid">
              {[10,25,50,100].map(n=>(
                <button key={n}
                  className={`count-btn ${count===n?"active":""}`}
                  onClick={()=>setCount(n)}>
                  {n} Questions
                </button>
              ))}
            </div>

            <div className="two-fields" style={{marginTop:20}}>
              <div>
                <label style={label}>DIFFICULTY LEVEL</label>
                <select style={field} value={level}
                  onChange={e=>setLevel(e.target.value)}>
                  {["IPE Level","EAPCET Level","JEE Mains Level","Advanced Level","Mixed Difficulty"].map(x=><option key={x}>{x}</option>)}
                </select>
              </div>
              <div>
                <label style={label}>QUESTION FORMAT</label>
                <select style={field} value={type}
                  onChange={e=>setType(e.target.value)}>
                  {["MCQ","VSAQ","SAQ","LAQ","Mixed"].map(x=><option key={x}>{x}</option>)}
                </select>
              </div>
            </div>

            <div className="two-fields" style={{marginTop:17}}>
              <div>
                <label style={label}>QUESTION SOURCE</label>
                <select style={field} value={source}
                  onChange={e=>setSource(e.target.value)}>
                  {["Mixed Questions","Textbook Based","Previous Year Questions","Model Questions","Conceptual Questions"].map(x=><option key={x}>{x}</option>)}
                </select>
              </div>
              <div>
                <label style={label}>SOLUTION FORMAT</label>
                <select style={field} value={output}
                  onChange={e=>setOutput(e.target.value)}>
                  {["Questions Only","Questions + Answer Key","Detailed Solutions"].map(x=><option key={x}>{x}</option>)}
                </select>
              </div>
            </div>
          </section>

          {/* Document settings */}
          <section style={card}>
            <SectionHeading
              icon={FileText}
              title="03. Document Design"
              subtitle="Set up your academy-branded PDF."
            />
            <label style={label}>DOCUMENT TITLE</label>
            <input style={field} value={paperTitle}
              onChange={e=>setPaperTitle(e.target.value)}/>
            <div style={{
              marginTop:15,padding:14,borderRadius:11,
              background:"#f8faff",border:"1px solid #e8efff",
              display:"flex",gap:12,alignItems:"center"
            }}>
              <div style={{
                background:"#e5edff",color:blue,
                width:39,height:39,borderRadius:10,
                display:"grid",placeItems:"center"
              }}>
                <Calculator size={20}/>
              </div>
              <div>
                <strong style={{fontSize:12}}>Professional Maths Typesetting</strong>
                <p style={{
                  fontSize:11,color:"#64748b",
                  lineHeight:1.6,margin:"4px 0 0"
                }}>
                  Fractions, matrices, integrals, graphs and equations.
                </p>
              </div>
            </div>
          </section>

          {/* Action */}
          <div style={{
            display:"flex",justifyContent:"flex-end",
            gap:10,flexWrap:"wrap"
          }}>
            <button className="outline-btn" onClick={()=>{
              setTopic("");setSubtopic("");setNotice("");
            }}>
              Reset
            </button>
            <button className="main-btn" onClick={create}>
              <WandSparkles size={17}/> Generate Questions <ChevronRight size={16}/>
            </button>
          </div>

          {notice && (
            <div style={{
              padding:14,borderRadius:10,
              background:"#eff6ff",color:"#1d4ed8",
              fontSize:12,fontWeight:700
            }}>
              {notice}
            </div>
          )}
        </div>

        {/* Right Panel */}
        <div style={{display:"flex",flexDirection:"column",gap:17}}>

          <section style={card}>
            <div style={{
              display:"flex",justifyContent:"space-between",
              alignItems:"center",marginBottom:18
            }}>
              <div>
                <h3 style={{fontSize:15,margin:0,fontWeight:800}}>Live Paper Preview</h3>
                <p style={{fontSize:11,color:"#94a3b8",margin:"5px 0 0"}}>
                  Document appearance
                </p>
              </div>
              <div style={{
                background:"#eff6ff",color:blue,
                padding:"7px 9px",borderRadius:8,fontSize:10,fontWeight:800
              }}>
                <Eye size={13} style={{verticalAlign:"middle"}}/> PREVIEW
              </div>
            </div>

            <div className="preview-page">
              <div style={{
                textAlign:"center",borderBottom:"2px solid #244fcb",
                paddingBottom:13,marginBottom:15
              }}>
                <div style={{
                  fontSize:9,fontWeight:900,
                  letterSpacing:1,color:"#244fcb"
                }}>PRAVEEN SIR MATHS ACADEMY</div>
                <h3 style={{
                  fontSize:14,margin:"9px 0 5px",
                  color:"#172554"
                }}>{paperTitle}</h3>
                <div style={{fontSize:9,color:"#64748b"}}>
                  {exam} · MATHEMATICS
                </div>
              </div>

              <div style={{fontSize:10,color:"#334155",lineHeight:2}}>
                <div><b>Topic:</b> {topic||"Your topic"}</div>
                <div><b>Subtopic:</b> {subtopic||"Your subtopic"}</div>
                <div><b>Questions:</b> {count}</div>
                <div><b>Level:</b> {level}</div>
                <div><b>Type:</b> {type}</div>
              </div>

              <div style={{
                borderTop:"1px solid #e2e8f0",
                marginTop:14,paddingTop:13
              }}>
                <b style={{fontSize:10}}>Instructions</b>
                <p style={{fontSize:9,color:"#64748b",lineHeight:1.7}}>
                  Answer all questions. Show the necessary mathematical steps.
                </p>
                <div style={{
                  height:5,background:"#f1f5f9",
                  borderRadius:5,marginTop:16
                }}/>
                <div style={{
                  height:5,background:"#f1f5f9",
                  borderRadius:5,marginTop:10,width:"85%"
                }}/>
                <div style={{
                  height:5,background:"#f1f5f9",
                  borderRadius:5,marginTop:10,width:"70%"
                }}/>
              </div>

              <div style={{
                textAlign:"center",fontSize:8,
                color:"#94a3b8",marginTop:24
              }}>
                — PAGE 1 —
              </div>
            </div>

            <button className="outline-btn" style={{
              width:"100%",marginTop:14,
              display:"flex",justifyContent:"center",
              alignItems:"center",gap:8
            }}>
              <Eye size={15}/> Preview Document
            </button>
          </section>

          <section style={card}>
            <h3 style={{fontSize:15,margin:"0 0 8px"}}>Generation Summary</h3>
            <p style={{fontSize:11,color:"#94a3b8",margin:"0 0 9px"}}>
              Your current paper configuration
            </p>
            {[
              [GraduationCap,"Exam",exam],
              [Layers,"Topic",topic||"Not selected"],
              [FileQuestion,"Question Count",count],
              [Target,"Difficulty",level],
              [BookOpen,"Source",source],
              [FileText,"PDF Content",output]
            ].map(([Icon,name,value])=>(
              <div className="summary-row" key={name}>
                <span style={{
                  display:"flex",gap:8,
                  alignItems:"center",color:"#64748b"
                }}>
                  <Icon size={15}/>{name}
                </span>
                <b style={{
                  color:"#172554",textAlign:"right",
                  maxWidth:"55%",overflowWrap:"anywhere"
                }}>{value}</b>
              </div>
            ))}
          </section>

          <section style={{
            background:"linear-gradient(135deg,#101d43,#1e438e)",
            color:"white",borderRadius:16,padding:20
          }}>
            <div style={{
              width:39,height:39,borderRadius:11,
              background:"rgba(255,255,255,.13)",
              display:"grid",placeItems:"center"
            }}>
              <Zap size={21} color="#facc15"/>
            </div>
            <h3 style={{fontSize:15,margin:"14px 0 7px"}}>
              Built for Maths Educators
            </h3>
            <p style={{
              color:"#cbd5e1",fontSize:11,
              lineHeight:1.8,margin:0
            }}>
              Create structured exam-oriented question papers,
              worksheets and detailed solutions in one workspace.
            </p>
          </section>
        </div>
      </div>
    </div>
  );
}
