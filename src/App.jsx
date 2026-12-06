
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
    padding: "11px 16px",
    border: "none",
    borderRadius: 9,
    background: active ? "#ffffff" : "#315ceb",
    color: active ? "#172e63" : "#ffffff",
    fontWeight: 700,
    cursor: "pointer",
    whiteSpace: "nowrap",
    fontSize: 14,
  });

  return (
    <div style={{ minHeight: "100vh", background: "#f5f7fb" }}>

      {/* Navigation */}
      <div
        style={{
          display: "flex",
          gap: 10,
          padding: "12px 16px",
          background: "#172e63",
          position: "sticky",
          top: 0,
          zIndex: 200,
          overflowX: "auto",
        }}
      >
        {menuItems.map((item) => (
          <button
            key={item.id}
            onClick={() => setPage(item.id)}
            style={buttonStyle(page === item.id)}
          >
            {item.icon} {item.label}
          </button>
        ))}
      </div>

      {/* Page Content */}
      <main>
        {page === "dashboard" && <TeacherDashboard />}

        {page === "library" && (
          <div
            style={{
              background: "#f5f7fb",
              minHeight: "100vh",
              padding: 20,
            }}
          >
            <PlannerBooks />
          </div>
        )}

        {page === "test-series" && <TestSeries />}
      </main>

    </div>
  );
}
