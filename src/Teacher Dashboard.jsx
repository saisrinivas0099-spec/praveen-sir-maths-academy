
import React, { useState } from "react";
import {
  LayoutDashboard, BookOpen, FileText, ClipboardList,
  Library, Video, Users, CalendarDays, BarChart3,
  Settings, Search, Bell, ChevronDown, Plus,
  ArrowUpRight, MoreHorizontal, Menu, X,
  GraduationCap, Sparkles, Download
} from "lucide-react";

import Curation from "./Curation.jsx";

const menu = [
  { name: "Dashboard", icon: LayoutDashboard },
  { name: "My Courses", icon: BookOpen },
  { name: "DPP Curation", icon: FileText },
  { name: "Test Curation", icon: ClipboardList },
  { name: "Question Bank", icon: Library },
  { name: "Live Classes", icon: Video },
  { name: "Students", icon: Users },
  { name: "Schedule", icon: CalendarDays },
  { name: "Performance", icon: BarChart3 },
  { name: "Settings", icon: Settings }
];

const stats = [
  {
    title: "Total Students",
    value: "2,450",
    change: "+12.5%",
    icon: Users,
    color: "#eaf2ff",
    ink: "#2864dc"
  },
  {
    title: "Active Courses",
    value: "08",
    change: "+2 this month",
    icon: BookOpen,
    color: "#e9f9f1",
    ink: "#16965a"
  },
  {
    title: "DPPs Created",
    value: "126",
    change: "+18 this week",
    icon: FileText,
    color: "#fff3e7",
    ink: "#e58a24"
  },
  {
    title: "Tests Created",
    value: "48",
    change: "+6 this week",
    icon: ClipboardList,
    color: "#f2edff",
    ink: "#8055d6"
  }
];

export default function TeacherDashboard() {
  const [active, setActive] = useState("Dashboard");
  const [mobileOpen, setMobileOpen] = useState(false);
  const [search, setSearch] = useState("");

  const goTo = (page) => {
    setActive(page);
    setMobileOpen(false);
  };

  return (
    <div className="teacher-app">

      <style>{`
        * {
          box-sizing: border-box;
        }

        .teacher-app {
          min-height: 100vh;
          display: flex;
          background: #f5f7fb;
          color: #17243c;
          font-family: Inter, Arial, sans-serif;
        }

        .td-sidebar {
          width: 250px;
          background: #fff;
          border-right: 1px solid #e8edf4;
          padding: 22px 15px;
          display: flex;
          flex-direction: column;
          flex-shrink: 0;
        }

        .td-brand {
          display: flex;
          align-items: center;
          gap: 11px;
          padding: 4px 9px 27px;
        }

        .td-logo {
          width: 42px;
          height: 42px;
          border-radius: 12px;
          display: grid;
          place-items: center;
          background: #2455d6;
          color: white;
        }

        .td-brand strong {
          display: block;
          font-size: 14px;
          color: #17243c;
        }

        .td-brand small {
          display: block;
          font-size: 10px;
          color: #8491a5;
          margin-top: 4px;
        }

        .td-label {
          color: #a0aabb;
          font-size: 10px;
          font-weight: 800;
          letter-spacing: 1.2px;
          padding: 10px 12px;
        }

        .td-nav {
          display: flex;
          align-items: center;
          gap: 12px;
          width: 100%;
          padding: 12px;
          border: 0;
          border-radius: 9px;
          background: transparent;
          color: #66748a;
          text-align: left;
          font-size: 13px;
          font-weight: 600;
          margin: 2px 0;
          cursor: pointer;
          transition: .2s;
        }

        .td-nav:hover {
          background: #f4f7fc;
          color: #2455d6;
        }

        .td-nav.active {
          background: #eaf1ff;
          color: #2455d6;
        }

        .td-help {
          margin-top: auto;
          background: #f3f6fc;
          border-radius: 12px;
          padding: 15px;
        }

        .td-help strong {
          font-size: 12px;
        }

        .td-help p {
          font-size: 11px;
          line-height: 1.6;
          color: #7d899b;
        }

        .td-help button {
          background: #2455d6;
          color: white;
          border: 0;
          padding: 9px 12px;
          border-radius: 7px;
          font-size: 11px;
          font-weight: 700;
          cursor: pointer;
        }

        .td-main {
          flex: 1;
          min-width: 0;
          padding: 24px 30px;
        }

        .td-top {
          display: flex;
          justify-content: space-between;
          align-items: center;
          gap: 15px;
          margin-bottom: 28px;
        }

        .td-search {
          display: flex;
          align-items: center;
          gap: 9px;
          background: white;
          border: 1px solid #e7ebf2;
          border-radius: 9px;
          padding: 10px 13px;
          width: 270px;
          color: #8793a5;
        }

        .td-search input {
          border: 0;
          outline: 0;
          width: 100%;
          font-size: 12px;
        }

        .td-user {
          display: flex;
          align-items: center;
          gap: 10px;
        }

        .td-avatar {
          width: 38px;
          height: 38px;
          border-radius: 50%;
          background: #e7edff;
          color: #2455d6;
          display: grid;
          place-items: center;
          font-weight: 800;
        }

        .td-title {
          font-size: 24px;
          font-weight: 800;
          letter-spacing: -.6px;
          margin: 0;
        }

        .td-sub {
          color: #8a96a8;
          font-size: 12px;
          margin: 7px 0 0;
        }

        .td-primary {
          display: flex;
          align-items: center;
          gap: 8px;
          background: #2455d6;
          color: white;
          border: 0;
          border-radius: 8px;
          padding: 11px 15px;
          font-weight: 700;
          font-size: 12px;
          cursor: pointer;
        }

        .td-stats {
          display: grid;
          grid-template-columns: repeat(4, minmax(0, 1fr));
          gap: 15px;
          margin: 23px 0;
        }

        .td-card {
          background: #fff;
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
          border-radius: 10px;
          display: grid;
          place-items: center;
        }

        .td-stat-title {
          color: #8793a5;
          font-size: 11px;
          font-weight: 600;
          margin-top: 15px;
        }

        .td-stat-value {
          font-size: 25px;
          font-weight: 800;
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
          grid-template-columns: minmax(0, 1.5fr) minmax(260px, .9fr);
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

        .td-muted {
          color: #95a0b0;
          font-size: 10px;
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

        .td-mobile {
          display: none;
        }

        @media(max-width:1050px) {
          .td-sidebar {
            width: 220px;
          }

          .td-main {
            padding: 20px;
          }

          .td-stats {
            grid-template-columns: repeat(2, 1fr);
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
            transition: left .2s;
            box-shadow: 0 0 30px #0002;
          }

          .td-sidebar.open {
            left: 0;
          }

          .td-mobile {
            display: grid;
            place-items: center;
            border: 0;
            background: white;
            border-radius: 8px;
            width: 38px;
            height: 38px;
            cursor: pointer;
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

          .td-user .td-user-name {
            display: none;
          }
        }
      `}</style>

      {/* SIDEBAR */}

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

          <p>
            Contact Academy support for technical assistance.
          </p>

          <button onClick={() => alert("Support section will be connected soon.")}>
            Get Support
          </button>
        </div>

      </aside>

      {/* MAIN CONTENT */}

      <main className="td-main">

        {/* TOP BAR */}

        <div className="td-top">

          <div style={{
            display: "flex",
            alignItems: "center",
            gap: 10
          }}>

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

            <button style={{
              border: 0,
              background: "white",
              padding: 10,
              borderRadius: 9,
              color: "#66748a"
            }}>
              <Bell size={18} />
            </button>

            <div className="td-avatar">P</div>

            <div className="td-user-name">
              <strong style={{ fontSize: 12 }}>
                Praveen Sir
              </strong>

              <div className="td-muted">
                Teacher / Admin
              </div>
            </div>

            <ChevronDown size={15} color="#8491a5" />

          </div>

        </div>

        {/* PAGE HEADING */}

        <div style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          gap: 12,
          flexWrap: "wrap"
        }}>

          <div>
            <h1 className="td-title">
              {active === "Dashboard" ? "Teacher Dashboard" : active}
            </h1>

            <p className="td-sub">
              Welcome back, Praveen Sir! Here's your academy overview.
            </p>
          </div>

          <button
            className="td-primary"
            onClick={() => goTo("DPP Curation")}
          >
            <Plus size={16} />
            Create New DPP
          </button>

        </div>

        {/* DASHBOARD */}

        {active === "Dashboard" ? (

          <>

            {/* STATISTICS */}

            <div className="td-stats">

              {stats.map(s => {
                const Icon = s.icon;

                return (
                  <div className="td-card" key={s.title}>

                    <div className="td-stat-top">

                      <div className="td-muted">
                        {s.title}
                      </div>

                      <div
                        className="td-stat-icon"
                        style={{
                          background: s.color,
                          color: s.ink
                        }}
                      >
                        <Icon size={19} />
                      </div>

                    </div>

                    <div className="td-stat-value">
                      {s.value}
                    </div>

                    <div className="td-change">
                      {s.change}
                    </div>

                  </div>
                );
              })}

            </div>

            {/* DASHBOARD GRID */}

            <div className="td-grid">

              <div style={{
                display: "flex",
                flexDirection: "column",
                gap: 17
              }}>

                {/* QUICK ACTIONS */}

                <section className="td-card">

                  <div className="td-card-head">
                    <h3>Quick Actions</h3>
                    <span className="td-muted">
                      Manage your content
                    </span>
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
                        <strong>Schedule Class</strong>
                        <small>Plan your live sessions</small>
                      </div>
                    </button>

                  </div>

                </section>

                {/* RECENT ACTIVITY */}

                <section className="td-card">

                  <div className="td-card-head">
                    <h3>Recent Activity</h3>

                    <button style={{
                      border: 0,
                      background: "none",
                      color: "#2455d6",
                      fontSize: 11,
                      cursor: "pointer"
                    }}>
                      View all
                    </button>
                  </div>

                  {[
                    [
                      "DPP – Applications of Derivatives",
                      "EAPCET • 25 Questions",
                      "Today"
                    ],
                    [
                      "Mock Test – Complex Numbers",
                      "TG IPE • 30 Questions",
                      "Yesterday"
                    ],
                    [
                      "Question Bank Updated",
                      "Integration • 18 Questions",
                      "2 days ago"
                    ]
                  ].map((a, i) => (

                    <div className="td-row" key={i}>

                      <div style={{
                        display: "flex",
                        alignItems: "center",
                        gap: 10
                      }}>

                        <div className="td-action-icon">
                          <FileText size={17} />
                        </div>

                        <div>
                          <strong>{a[0]}</strong>
                          <small>{a[1]}</small>
                        </div>

                      </div>

                      <span className="td-muted">
                        {a[2]}
                      </span>

                    </div>

                  ))}

                </section>

              </div>

              {/* RIGHT SIDE */}

              <div style={{
                display: "flex",
                flexDirection: "column",
                gap: 17
              }}>

                {/* UPCOMING CLASSES */}

                <section className="td-card">

                  <div className="td-card-head">
                    <h3>Upcoming Classes</h3>
                    <CalendarDays size={17} color="#8491a5" />
                  </div>

                  {[
                    [
                      "Differential Calculus",
                      "EAPCET • 11:00 AM",
                      "Today"
                    ],
                    [
                      "Complex Numbers",
                      "TG IPE • 04:00 PM",
                      "Today"
                    ],
                    [
                      "Integral Calculus",
                      "JEE Mains • 10:00 AM",
                      "Tomorrow"
                    ]
                  ].map((a, i) => (

                    <div className="td-row" key={i}>

                      <div>
                        <strong>{a[0]}</strong>
                        <small>{a[1]}</small>
                      </div>

                      <span className="td-tag">
                        {a[2]}
                      </span>

                    </div>

                  ))}

                </section>

                {/* COURSE PROGRESS */}

                <section className="td-card">

                  <div className="td-card-head">
                    <h3>Course Progress</h3>
                    <MoreHorizontal size={18} color="#8491a5" />
                  </div>

                  {[
                    ["EAPCET Mathematics", "78%"],
                    ["TG IPE Mathematics", "64%"],
                    ["JEE Mains Mathematics", "52%"]
                  ].map((a, i) => (

                    <div
                      style={{ marginBottom: 17 }}
                      key={i}
                    >

                      <div style={{
                        display: "flex",
                        justifyContent: "space-between"
                      }}>

                        <strong style={{ fontSize: 11 }}>
                          {a[0]}
                        </strong>

                        <span className="td-muted">
                          {a[1]}
                        </span>

                      </div>

                      <div className="td-bar">
                        <span style={{ width: a[1] }} />
                      </div>

                    </div>

                  ))}

                </section>

                {/* ACADEMY WORKSPACE */}

                <section
                  className="td-card"
                  style={{
                    background: "#172e63",
                    color: "white",
                    border: 0
                  }}
                >

                  <Sparkles size={22} color="#ffd45b" />

                  <h3 style={{
                    fontSize: 15,
                    margin: "12px 0 6px"
                  }}>
                    Academy Workspace
                  </h3>

                  <p style={{
                    fontSize: 11,
                    color: "#c5d2ee",
                    lineHeight: 1.7
                  }}>
                    Create, organize and manage Mathematics
                    learning content from one place.
                  </p>

                  <button
                    className="td-primary"
                    onClick={() => goTo("DPP Curation")}
                    style={{
                      background: "#fff",
                      color: "#2455d6"
                    }}
                  >
                    Open Workspace
                    <ArrowUpRight size={15} />
                  </button>

                </section>

              </div>

            </div>

          </>

        ) : active === "DPP Curation" ? (

          <div style={{ marginTop: 24 }}>
            <Curation mode="DPP" />
          </div>

        ) : active === "Test Curation" ? (

          <div style={{ marginTop: 24 }}>
            <Curation mode="Test" />
          </div>

        ) : (

          /* OTHER SECTIONS */

          <section className="td-card" style={{ marginTop: 24 }}>

            <div style={{
              display: "flex",
              alignItems: "center",
              gap: 12
            }}>

              <div
                className="td-stat-icon"
                style={{
                  background: "#edf3ff",
                  color: "#2455d6"
                }}
              >
                <Sparkles size={20} />
              </div>

              <div>
                <h3 style={{
                  margin: 0,
                  fontSize: 15
                }}>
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
