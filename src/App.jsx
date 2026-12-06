import React, { useState } from "react";
import TeacherDashboard from "./Teacher Dashboard.jsx";
import PlannerBooks from "./PlannerBooks.jsx";
import TestSeries from "./Testseries.jsx";

export default function App() {
  const [page, setPage] = useState("dashboard");

  const menuItems = [
    { id: "dashboard", label: "Dashboard", icon: "🏠" },
    { id: "library", label: "Planner & Books", icon: "📚" },
    { id: "test-series", label: "Test Series", icon: "📝" },
  ];

  const buttonStyle = (active) => ({
    padding: "12px 17px",
    border: active ? "2px solid #f4c85d" : "1px solid #ffffff35",
    borderRadius: 10,
    background: active ? "#ffffff" : "#29477f",
    color: active ? "#172e63" : "#ffffff",
    fontWeight: 800,
    cursor: "pointer",
    whiteSpace: "nowrap",
    fontSize: 14,
    minHeight: 44,
  });

  return (
    <div style={{ minHeight: "100vh", background: "#f5f7fb" }}>
      <nav aria-label="Main navigation" style={{
        display: "flex", flexWrap: "wrap", alignItems: "center", gap: 10,
        padding: "12px 16px", background: "#172e63",
        position: "sticky", top: 0, zIndex: 200,
        boxShadow: "0 3px 12px #172e6325"
      }}>
        <div style={{ color: "#f4c85d", fontWeight: 900, fontSize: 12, marginRight: 8 }}>
          PRAVEEN SIR MATHS ACADEMY
        </div>
        {menuItems.map((item) => (
          <button
            key={item.id}
            type="button"
            aria-current={page === item.id ? "page" : undefined}
            onClick={() => setPage(item.id)}
            style={buttonStyle(page === item.id)}
          >
            {item.icon} {item.label}
          </button>
        ))}
      </nav>

      <main>
        {page === "dashboard" && (
          <>
            <div style={{ padding: "14px 20px 0", maxWidth: 1440, margin: "0 auto" }}>
              <button
                type="button"
                onClick={() => setPage("test-series")}
                style={{
                  width: "100%", display: "flex", flexWrap: "wrap",
                  alignItems: "center", justifyContent: "space-between", gap: 12,
                  padding: "16px 19px", border: "2px solid #e2b84e",
                  borderRadius: 14, background: "linear-gradient(100deg,#172e63,#315ceb)",
                  color: "#fff", textAlign: "left", cursor: "pointer",
                  boxShadow: "0 5px 16px #172e631c"
                }}
              >
                <span>
                  <strong style={{ display: "block", fontSize: 16 }}>📝 Test Series</strong>
                  <small style={{ display: "block", marginTop: 5, color: "#e2e9ff", fontSize: 12 }}>
                    Create tests, publish exams and practise MCQs
                  </small>
                </span>
                <strong style={{ background: "#f4c85d", color: "#172e63", padding: "10px 14px", borderRadius: 9, fontSize: 13 }}>
                  Open Test Series →
                </strong>
              </button>
            </div>
            <TeacherDashboard />
          </>
        )}

        {page === "library" && (
          <div style={{ background: "#f5f7fb", minHeight: "100vh", padding: 20 }}>
            <PlannerBooks />
          </div>
        )}

        {page === "test-series" && <TestSeries />}
      </main>
    </div>
  );
}
