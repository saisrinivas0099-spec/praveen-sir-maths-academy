
import React, { useState } from "react";
import {
  LayoutDashboard, BookOpen, FileText, ClipboardList,
  Library, Video, Users, CalendarDays, BarChart3,
  Settings, Search, Bell, ChevronDown, Plus,
  ArrowUpRight, MoreHorizontal, Menu, X,
  GraduationCap, Sparkles, Cloud
} from "lucide-react";

import Curation from "./Curation.jsx";
import LiveClasses from "./LiveClasses.jsx";
import AIClasses from "./AIClasses.jsx";
import PlannerBooks from "./PlannerBooks.jsx";
import TestSeries from "./TestSeries.jsx";
import QuestionBank from "./QuestionBank.jsx";
import CloudStorage from "./CloudStorage.jsx";
import MyWork from "./MyWork.jsx";

const menu = [
  { name: "Dashboard", icon: LayoutDashboard },
  { name: "My Work", icon: ClipboardList },
  { name: "My Courses", icon: BookOpen },
  { name: "DPP Curation", icon: FileText },
  { name: "Test Curation", icon: ClipboardList },
  { name: "Question Bank", icon: Library },
  { name: "Cloud Storage", icon: Cloud },
  { name: "Live Classes", icon: Video },
  { name: "AI Classes", icon: Sparkles },
  { name: "Students", icon: Users },
  { name: "Schedule", icon: CalendarDays },
  { name: "Performance", icon: BarChart3 },
  { name: "Planner & Books", icon: BookOpen },
  { name: "Test Series", icon: ClipboardList },
  { name: "Settings", icon: Settings }
];

const stats = [
  {
    title: "Total Students",
    value: "2,450",
    change: "+12.5%",
    icon: Users,
    color: "#eaf1ff",
    ink: "#315ceb"
  },
  {
    title: "Active Courses",
    value: "08",
    change: "+2 this month",
    icon: BookOpen,
    color: "#e8f9f0",
    ink: "#15945a"
  },
  {
    title: "DPPs Created",
    value: "126",
    change: "Practice papers",
    icon: FileText,
    color: "#fff5df",
    ink: "#d18b12"
  },
  {
    title: "Tests Created",
    value: "48",
    change: "Test papers",
    icon: ClipboardList,
    color: "#f3eaff",
    ink: "#8652ce"
  }
];


function SettingsPanel() {
  const [settings, setSettings] = useState(() => {
    try {
      return {
        academyName: "Praveen Sir Maths Academy",
        teacherName: "Praveen Sir",
        defaultExam: "AP EAPCET",
        language: "English",
        defaultQuestions: 25,
        difficulty: "Medium",
        showAnswers: true,
        showSolutions: true,
        ...(JSON.parse(localStorage.getItem("psma_settings") || "{}"))
      };
    } catch {
      return {
        academyName: "Praveen Sir Maths Academy",
        teacherName: "Praveen Sir",
        defaultExam: "AP EAPCET",
        language: "English",
        defaultQuestions: 25,
        difficulty: "Medium",
        showAnswers: true,
        showSolutions: true
      };
    }
  });
  const [saved, setSaved] = useState(false);

  function update(key, value) {
    setSettings(current => ({ ...current, [key]: value }));
    setSaved(false);
  }

  function saveSettings() {
    localStorage.setItem("psma_settings", JSON.stringify(settings));
    setSaved(true);
  }

  const fieldStyle = {
    width: "100%", padding: "11px 12px", border: "1px solid #e2e8f0",
    borderRadius: 8, outline: "none", color: "#172554", background: "#fff",
    fontSize: 13, marginTop: 7
  };
  const labelStyle = { display: "block", color: "#64748b", fontSize: 11, fontWeight: 750 };
  const sectionStyle = { background: "#fff", border: "1px solid #e9edf3", borderRadius: 12, padding: 18, marginBottom: 15 };
  const toggleStyle = { display: "flex", alignItems: "center", justifyContent: "space-between", gap: 12, padding: "12px 0", borderBottom: "1px solid #f1f3f7", fontSize: 12, color: "#334155" };

  return (
    <div style={{ marginTop: 22, maxWidth: 900 }}>
      <p className="td-sub" style={{ marginBottom: 18 }}>Manage your academy profile and content-generation preferences. Settings are saved in this browser.</p>
      <section style={sectionStyle}>
        <h3 style={{ margin: "0 0 16px", fontSize: 15 }}>Academy Profile</h3>
        <div className="settings-fields">
          <label style={labelStyle}>Academy Name
            <input style={fieldStyle} value={settings.academyName} onChange={e => update("academyName", e.target.value)} />
          </label>
          <label style={labelStyle}>Teacher / Admin Name
            <input style={fieldStyle} value={settings.teacherName} onChange={e => update("teacherName", e.target.value)} />
          </label>
        </div>
      </section>

      <section style={sectionStyle}>
        <h3 style={{ margin: "0 0 16px", fontSize: 15 }}>Content Generation Defaults</h3>
        <div className="settings-fields">
          <label style={labelStyle}>Default Exam
            <select style={fieldStyle} value={settings.defaultExam} onChange={e => update("defaultExam", e.target.value)}>
              <option>AP EAPCET</option><option>TG EAPCET</option><option>JEE Main</option><option>JEE Advanced</option><option>TG IPE</option><option>AP IPE</option>
            </select>
          </label>
          <label style={labelStyle}>Default Language
            <select style={fieldStyle} value={settings.language} onChange={e => update("language", e.target.value)}>
              <option>English</option><option>Telugu</option><option>English + Telugu</option>
            </select>
          </label>
          <label style={labelStyle}>Default Number of Questions
            <input type="number" min="1" max="200" style={fieldStyle} value={settings.defaultQuestions} onChange={e => update("defaultQuestions", Math.max(1, Math.min(200, Number(e.target.value))))} />
          </label>
          <label style={labelStyle}>Default Difficulty
            <select style={fieldStyle} value={settings.difficulty} onChange={e => update("difficulty", e.target.value)}>
              <option>Easy</option><option>Medium</option><option>Hard</option><option>Mixed</option>
            </select>
          </label>
        </div>
      </section>

      <section style={sectionStyle}>
        <h3 style={{ margin: "0 0 6px", fontSize: 15 }}>PDF Preferences</h3>
        <label style={toggleStyle}>
          <span><strong style={{ display: "block" }}>Show Answer Key</strong><small style={{ color: "#94a3b8" }}>Include correct options in faculty PDFs</small></span>
          <input type="checkbox" checked={settings.showAnswers} onChange={e => update("showAnswers", e.target.checked)} />
        </label>
        <label style={{ ...toggleStyle, borderBottom: 0 }}>
          <span><strong style={{ display: "block" }}>Include Detailed Solutions</strong><small style={{ color: "#94a3b8" }}>Include step-by-step solutions in exported PDFs</small></span>
          <input type="checkbox" checked={settings.showSolutions} onChange={e => update("showSolutions", e.target.checked)} />
        </label>
      </section>

      <section style={{ ...sectionStyle, background: "#f8faff" }}>
        <h3 style={{ margin: "0 0 7px", fontSize: 14 }}>AI Configuration</h3>
        <p style={{ margin: 0, color: "#64748b", fontSize: 11, lineHeight: 1.7 }}>AI provider and API keys are managed securely through Vercel Environment Variables. Do not paste secret API keys into this page or browser storage.</p>
        <div style={{ marginTop: 10, fontSize: 11, color: "#315ceb", fontWeight: 700 }}>API key location: Vercel → Project → Settings → Environment Variables</div>
      </section>

      <div style={{ display: "flex", alignItems: "center", gap: 12, flexWrap: "wrap" }}>
        <button className="td-primary" onClick={saveSettings}>Save Settings</button>
        {saved && <span style={{ color: "#16864f", fontSize: 12, fontWeight: 750 }}>✓ Settings saved in this browser</span>}
      </div>
    </div>
  );
}

export default function TeacherDashboard() {
  const [active, setActive] = useState("Dashboard");
  const [mobileOpen, setMobileOpen] = useState(false);
  const [search, setSearch] = useState("");

  function goTo(page) {
    setActive(page);
    setMobileOpen(false);
  }

  const pageTitle = {
    Dashboard: "Teacher Dashboard",
    "My Work": "My Work Tracker",
    "DPP Curation": "DPP Curation Studio",
    "Test Curation": "Test Curation Studio",
    "My Courses": "My Courses",
    "Question Bank": "Question Bank",
    "Cloud Storage": "My Cloud Storage",
    "Live Classes": "AI Video Classroom",
    "AI Classes": "AI Maths Classroom",
    Students: "Students",
    Schedule: "Class Schedule",
    Performance: "Performance Analytics",
    Settings: "Settings",
    "Planner & Books": "Planners & Study Materials",
    "Test Series": "Online Test Series"
  };

  return (
    <div className="td-app">
      <style>{`
        * { box-sizing: border-box; }

        .td-app {
          min-height: 100vh;
          display: flex;
          background: #f5f7fb;
          color: #172554;
          font-family: Inter, Arial, sans-serif;
        }

        .td-sidebar {
          width: 255px;
          min-width: 255px;
          background: #fff;
          border-right: 1px solid #e9edf4;
          padding: 22px 15px;
          display: flex;
          flex-direction: column;
          overflow-y: auto;
          overscroll-behavior: contain;
        }

        .td-brand {
          display: flex;
          align-items: center;
          gap: 11px;
          padding: 4px 8px 27px;
        }

        .td-logo {
          width: 43px;
          height: 43px;
          display: grid;
          place-items: center;
          color: white;
          border-radius: 12px;
          background: linear-gradient(135deg,#172e63,#315ceb);
        }

        .td-brand strong {
          display: block;
          font-size: 14px;
          font-weight: 850;
        }

        .td-brand small {
          display: block;
          color: #8c98aa;
          font-size: 9px;
          letter-spacing: 1.4px;
          margin-top: 4px;
        }

        .td-label {
          font-size: 9px;
          color: #a0aabd;
          font-weight: 800;
          letter-spacing: 1.5px;
          padding: 10px 12px;
        }

        .td-nav {
          width: 100%;
          display: flex;
          align-items: center;
          gap: 12px;
          padding: 12px;
          border: 0;
          border-radius: 9px;
          background: transparent;
          color: #64748b;
          text-align: left;
          font-size: 12px;
          font-weight: 650;
          cursor: pointer;
          margin: 3px 0;
        }

        .td-nav:hover {
          background: #f3f6ff;
          color: #315ceb;
        }

        .td-nav.active {
          background: #edf3ff;
          color: #2455d6;
          font-weight: 800;
        }

        .td-help {
          margin-top: auto;
          padding: 17px;
          border-radius: 12px;
          background: #f1f5ff;
        }

        .td-help strong {
          font-size: 12px;
        }

        .td-help p {
          color: #71809a;
          font-size: 10px;
          line-height: 1.7;
        }

        .td-help button {
          border: 0;
          background: #315ceb;
          color: white;
          border-radius: 7px;
          padding: 9px 12px;
          font-size: 10px;
          font-weight: 800;
          cursor: pointer;
        }

        .td-main {
          flex: 1;
          min-width: 0;
          padding: 25px 30px;
          overflow: hidden;
        }

        .td-top {
          display: flex;
          justify-content: space-between;
          align-items: center;
          gap: 15px;
          margin-bottom: 30px;
        }

        .td-search {
          width: 290px;
          display: flex;
          align-items: center;
          gap: 9px;
          background: white;
          border: 1px solid #e6eaf1;
          padding: 11px 13px;
          border-radius: 9px;
          color: #8995a8;
        }

        .td-search input {
          border: 0;
          outline: 0;
          width: 100%;
          font-size: 11px;
          color: #172554;
        }

        .td-user {
          display: flex;
          align-items: center;
          gap: 11px;
        }

        .td-notification {
          border: 1px solid #edf0f5;
          background: white;
          color: #64748b;
          padding: 10px;
          border-radius: 9px;
          cursor: pointer;
        }

        .td-avatar {
          width: 38px;
          height: 38px;
          display: grid;
          place-items: center;
          border-radius: 50%;
          color: white;
          background: #315ceb;
          font-weight: 800;
        }

        .td-user-name strong {
          font-size: 12px;
        }

        .td-muted {
          color: #95a0b0;
          font-size: 10px;
        }

        .td-title {
          margin: 0;
          font-size: 25px;
          font-weight: 850;
          color: #172554;
        }

        .td-sub {
          color: #8996aa;
          font-size: 11px;
          line-height: 1.7;
          margin: 7px 0 0;
        }

        .td-primary {
          display: inline-flex;
          justify-content: center;
          align-items: center;
          gap: 8px;
          padding: 12px 16px;
          background: #315ceb;
          border: 0;
          color: white;
          border-radius: 9px;
          font-size: 11px;
          font-weight: 800;
          cursor: pointer;
        }

        .td-primary:hover {
          background: #244bc5;
        }

        .td-stats {
          display: grid;
          grid-template-columns: repeat(4,minmax(0,1fr));
          gap: 15px;
          margin: 24px 0;
        }

        .td-card {
          background: white;
          border: 1px solid #e9edf3;
          border-radius: 12px;
          padding: 18px;
        }

        .td-stat-top {
          display: flex;
          justify-content: space-between;
          align-items: center;
        }

        .td-stat-icon {
          width: 39px;
          height: 39px;
          display: grid;
          place-items: center;
          border-radius: 10px;
        }

        .td-stat-title {
          color: #8793a5;
          font-size: 11px;
          font-weight: 600;
          margin-top: 15px;
        }

        .td-stat-value {
          font-size: 25px;
          font-weight: 850;
          margin-top: 5px;
        }

        .td-change {
          color: #19965c;
          font-size: 10px;
          font-weight: 700;
          margin-top: 7px;
        }

        .td-grid {
          display: grid;
          grid-template-columns: minmax(0,1.5fr) minmax(260px,.9fr);
          gap: 17px;
        }

        .td-card-head {
          display: flex;
          align-items: center;
          justify-content: space-between;
          margin-bottom: 18px;
        }

        .td-card-head h3 {
          font-size: 14px;
          margin: 0;
        }

        .td-action-grid {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 12px;
        }

        .td-action {
          display: flex;
          align-items: center;
          gap: 12px;
          padding: 15px;
          border: 1px solid #edf0f5;
          border-radius: 10px;
          background: white;
          text-align: left;
          cursor: pointer;
        }

        .td-action:hover {
          border-color: #9bb8ff;
          background: #f8faff;
        }

        .td-action-icon {
          width: 38px;
          height: 38px;
          display: grid;
          place-items: center;
          flex-shrink: 0;
          border-radius: 9px;
          background: #edf3ff;
          color: #2455d6;
        }

        .td-action strong {
          display: block;
          font-size: 12px;
        }

        .td-action small {
          display: block;
          color: #98a2b1;
          font-size: 10px;
          margin-top: 5px;
        }

        .td-row {
          display: flex;
          align-items: center;
          justify-content: space-between;
          padding: 13px 0;
          border-bottom: 1px solid #f0f2f6;
          gap: 10px;
        }

        .td-row:last-child {
          border: 0;
        }

        .td-row strong {
          display: block;
          font-size: 11px;
        }

        .td-row small {
          display: block;
          color: #96a1b0;
          font-size: 10px;
          margin-top: 5px;
        }

        .td-tag {
          background: #eaf8f0;
          color: #16864f;
          padding: 5px 8px;
          border-radius: 6px;
          font-size: 9px;
          font-weight: 800;
        }

        .td-bar {
          height: 7px;
          background: #edf1f7;
          border-radius: 10px;
          overflow: hidden;
          margin-top: 8px;
        }

        .td-bar span {
          display: block;
          height: 100%;
          background: #3268df;
          border-radius: 10px;
        }

        .settings-fields {
          display: grid;
          grid-template-columns: repeat(2, minmax(0, 1fr));
          gap: 16px;
        }

        @media(max-width:560px) {
          .settings-fields { grid-template-columns: 1fr; }
        }

        .td-mobile {
          display: none;
          place-items: center;
          border: 0;
          background: white;
          border-radius: 8px;
          width: 38px;
          height: 38px;
          cursor: pointer;
        }

        @media(max-width:1050px) {
          .td-stats {
            grid-template-columns: repeat(2,1fr);
          }
        }

        @media(max-width:760px) {
          .td-sidebar {
            position: fixed;
            z-index: 100;
            left: -270px;
            top: 0;
            bottom: 0;
            width: 250px;
            min-width: 250px;
            transition: left .2s;
            box-shadow: 0 0 30px #0002;
          }

          .td-sidebar.open {
            left: 0;
          }

          .td-mobile {
            display: grid;
          }

          .td-main {
            padding: 17px 13px;
          }

          .td-top {
            align-items: flex-start;
          }

          .td-search {
            display: none;
          }

          .td-grid {
            grid-template-columns: 1fr;
          }

          .td-stats {
            gap: 9px;
          }

          .td-card {
            padding: 14px;
          }

          .td-stat-value {
            font-size: 21px;
          }

          .td-title {
            font-size: 21px;
          }
        }

        @media(max-width:420px) {
          .td-action-grid {
            grid-template-columns: 1fr;
          }

          .td-user-name,
          .td-user > svg {
            display: none;
          }
        }
      `}</style>

      <aside className={`td-sidebar ${mobileOpen ? "open" : ""}`}>
        <div className="td-brand">
          <div className="td-logo">
            <GraduationCap size={24} />
          </div>

          <div>
            <strong>Praveen Sir</strong>
            <small>MATHS ACADEMY</small>
          </div>

          <button
            className="td-mobile"
            style={{ marginLeft: "auto" }}
            onClick={() => setMobileOpen(false)}
          >
            <X size={18} />
          </button>
        </div>

        <div className="td-label">TEACHING MENU</div>

        {menu.map(item => {
          const Icon = item.icon;

          return (
            <button
              key={item.name}
              className={`td-nav ${active === item.name ? "active" : ""}`}
              onClick={() => goTo(item.name)}
            >
              <Icon size={18} />
              {item.name}
            </button>
          );
        })}

        <div className="td-help">
          <strong>Need help?</strong>
          <p>Contact Academy support for technical assistance.</p>
          <button onClick={() => alert("Support section will be connected soon.")}>
            Get Support
          </button>
        </div>
      </aside>

      <main className="td-main">
        <div className="td-top">
          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <button
              className="td-mobile"
              onClick={() => setMobileOpen(true)}
            >
              <Menu size={19} />
            </button>

            <div className="td-search">
              <Search size={16} />
              <input
                placeholder="Search courses, DPPs, tests..."
                value={search}
                onChange={e => setSearch(e.target.value)}
              />
            </div>
          </div>

          <div className="td-user">
            <button className="td-notification">
              <Bell size={18} />
            </button>

            <div className="td-avatar">P</div>

            <div className="td-user-name">
              <strong>Praveen Sir</strong>
              <div className="td-muted">Teacher / Admin</div>
            </div>

            <ChevronDown size={15} color="#8491a5" />
          </div>
        </div>

        <div style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          gap: 12,
          flexWrap: "wrap"
        }}>
          <div>
            <h1 className="td-title">
              {pageTitle[active] || active}
            </h1>

            <p className="td-sub">
              Welcome back, Praveen Sir! Here's your academy workspace.
            </p>
          </div>

          {(active === "Dashboard" ||
            active === "DPP Curation" ||
            active === "Test Curation") && (
            <button
              className="td-primary"
              onClick={() => {
                if (active === "Test Curation") {
                  goTo("Test Curation");
                } else {
                  goTo("DPP Curation");
                }
              }}
            >
              <Plus size={16} />
              {active === "Test Curation" ? "Create New Test" : "Create New DPP"}
            </button>
          )}
        </div>

        {active === "Dashboard" ? (
          <>
            <div className="td-stats">
              {stats.map(s => {
                const Icon = s.icon;

                return (
                  <div className="td-card" key={s.title}>
                    <div className="td-stat-top">
                      <div className="td-muted">{s.title}</div>
                      <div
                        className="td-stat-icon"
                        style={{ background: s.color, color: s.ink }}
                      >
                        <Icon size={19} />
                      </div>
                    </div>

                    <div className="td-stat-value">{s.value}</div>
                    <div className="td-change">{s.change}</div>
                  </div>
                );
              })}
            </div>

            <div className="td-grid">
              <div style={{
                display: "flex",
                flexDirection: "column",
                gap: 17
              }}>
                <section className="td-card">
                  <div className="td-card-head">
                    <h3>Quick Actions</h3>
                    <span className="td-muted">Manage your content</span>
                  </div>

                  <div className="td-action-grid">
                    <button
                      className="td-action"
                      onClick={() => goTo("DPP Curation")}
                    >
                      <div className="td-action-icon">
                        <FileText size={19} />
                      </div>
                      <div>
                        <strong>Create DPP</strong>
                        <small>Generate practice worksheets</small>
                      </div>
                    </button>

                    <button
                      className="td-action"
                      onClick={() => goTo("Test Curation")}
                    >
                      <div className="td-action-icon">
                        <ClipboardList size={19} />
                      </div>
                      <div>
                        <strong>Create Test</strong>
                        <small>Build exam question papers</small>
                      </div>
                    </button>

                    <button
                      className="td-action"
                      onClick={() => goTo("Question Bank")}
                    >
                      <div className="td-action-icon">
                        <Library size={19} />
                      </div>
                      <div>
                        <strong>Question Bank</strong>
                        <small>Manage maths questions</small>
                      </div>
                    </button>

                    <button
                      className="td-action"
                      onClick={() => goTo("Live Classes")}
                    >
                      <div className="td-action-icon">
                        <Video size={19} />
                      </div>
                      <div>
                        <strong>AI Video Classes</strong>
                        <small>Create narrated Mathematics lessons</small>
                      </div>
                    </button>
                  </div>
                </section>

                <section className="td-card">
                  <div className="td-card-head">
                    <h3>Recent Activity</h3>
                    <span className="td-muted">Demo data</span>
                  </div>

                  {[
                    ["DPP – Applications of Derivatives", "EAPCET • 25 Questions", "Today"],
                    ["Mock Test – Complex Numbers", "TG IPE • 30 Questions", "Yesterday"],
                    ["Question Bank Updated", "Integration • 18 Questions", "2 days ago"]
                  ].map((a, i) => (
                    <div className="td-row" key={i}>
                      <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                        <div className="td-action-icon">
                          <FileText size={17} />
                        </div>
                        <div>
                          <strong>{a[0]}</strong>
                          <small>{a[1]}</small>
                        </div>
                      </div>
                      <span className="td-muted">{a[2]}</span>
                    </div>
                  ))}
                </section>
              </div>

              <div style={{
                display: "flex",
                flexDirection: "column",
                gap: 17
              }}>
                <section className="td-card">
                  <div className="td-card-head">
                    <h3>Upcoming Classes</h3>
                    <CalendarDays size={17} color="#8491a5" />
                  </div>

                  {[
                    ["Differential Calculus", "EAPCET • 11:00 AM", "Today"],
                    ["Complex Numbers", "TG IPE • 04:00 PM", "Today"],
                    ["Integral Calculus", "JEE Main • 10:00 AM", "Tomorrow"]
                  ].map((a, i) => (
                    <div className="td-row" key={i}>
                      <div>
                        <strong>{a[0]}</strong>
                        <small>{a[1]}</small>
                      </div>
                      <span className="td-tag">{a[2]}</span>
                    </div>
                  ))}
                </section>

                <section className="td-card">
                  <div className="td-card-head">
                    <h3>Course Progress</h3>
                    <MoreHorizontal size={18} color="#8491a5" />
                  </div>

                  {[
                    ["EAPCET Mathematics", "78%"],
                    ["TG IPE Mathematics", "64%"],
                    ["JEE Main Mathematics", "52%"]
                  ].map((a, i) => (
                    <div style={{ marginBottom: 17 }} key={i}>
                      <div style={{
                        display: "flex",
                        justifyContent: "space-between"
                      }}>
                        <strong style={{ fontSize: 11 }}>{a[0]}</strong>
                        <span className="td-muted">{a[1]}</span>
                      </div>
                      <div className="td-bar">
                        <span style={{ width: a[1] }} />
                      </div>
                    </div>
                  ))}
                </section>

                <section
                  className="td-card"
                  style={{ background: "#172e63", color: "white", border: 0 }}
                >
                  <Sparkles size={22} color="#ffd45b" />
                  <h3 style={{ fontSize: 15, margin: "12px 0 6px" }}>
                    Academy Workspace
                  </h3>
                  <p style={{
                    fontSize: 11,
                    color: "#c5d2ee",
                    lineHeight: 1.7
                  }}>
                    Create, organize and manage Mathematics learning content.
                  </p>
                  <button
                    className="td-primary"
                    onClick={() => goTo("DPP Curation")}
                    style={{ background: "#fff", color: "#2455d6" }}
                  >
                    Open Workspace <ArrowUpRight size={15} />
                  </button>
                </section>
              </div>
            </div>
          </>
        ) : active === "My Work" ? (
          <div style={{ marginTop: 24 }}><MyWork /></div>
        ) : active === "DPP Curation" ? (
          <div style={{ marginTop: 24 }}>
            <Curation key="dpp-curation" mode="DPP" />
          </div>
        ) : active === "Test Curation" ? (
          <div style={{ marginTop: 24 }}>
            <Curation key="test-curation" mode="Test" />
          </div>
        ) : active === "Question Bank" ? (
          <div style={{ marginTop: 24 }}><QuestionBank /></div>
        ) : active === "Cloud Storage" ? (
          <div style={{ marginTop: 24 }}><CloudStorage /></div>
        ) : active === "Planner & Books" ? (
          <div style={{ marginTop: 24 }}><PlannerBooks /></div>
        ) : active === "Test Series" ? (
          <div style={{ marginTop: 24 }}><TestSeries /></div>
        ) : active === "AI Classes" ? (
          <div style={{ marginTop: 24 }}><AIClasses /></div>
        ) : active === "Live Classes" ? (
          <div style={{ marginTop: 24 }}>
            <LiveClasses />
          </div>
        ) : active === "Settings" ? (
          <SettingsPanel />
        ) : (
          <section className="td-card" style={{ marginTop: 24 }}>
            <div style={{
              display: "flex",
              alignItems: "center",
              gap: 12
            }}>
              <div
                className="td-stat-icon"
                style={{ background: "#edf3ff", color: "#2455d6" }}
              >
                <Sparkles size={20} />
              </div>

              <div>
                <h3 style={{ margin: 0, fontSize: 15 }}>
                  {active}
                </h3>
                <p className="td-sub">
                  This section will be connected in the next development step.
                </p>
              </div>
            </div>

            <button
              className="td-primary"
              style={{ marginTop: 18 }}
              onClick={() => goTo("Dashboard")}
            >
              Back to Dashboard
            </button>
          </section>
        )}

        <div style={{
          textAlign: "center",
          fontSize: 10,
          color: "#a0aabb",
          marginTop: 30,
          paddingBottom: 15
        }}>
          © Praveen Sir Maths Academy · Teacher Workspace
        </div>
      </main>
    </div>
  );
}
