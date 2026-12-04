
import React, { useState } from "react";
import TeacherDashboard from "./Teacher Dashboard.jsx";
import PlannerBooks from "./PlannerBooks.jsx";

export default function App() {
  const [page, setPage] = useState("dashboard");

  return (
    <div>
      <div style={{
        display: "flex",
        gap: 10,
        padding: "12px 16px",
        background: "#172e63",
        position: "sticky",
        top: 0,
        zIndex: 200
      }}>
        <button onClick={() => setPage("dashboard")} style={{
          padding: "10px 15px",
          border: 0,
          borderRadius: 8,
          background: page === "dashboard" ? "#fff" : "#315ceb",
          color: page === "dashboard" ? "#172e63" : "#fff",
          fontWeight: 700
        }}>
          Dashboard
        </button>

        <button onClick={() => setPage("library")} style={{
          padding: "10px 15px",
          border: 0,
          borderRadius: 8,
          background: page === "library" ? "#fff" : "#315ceb",
          color: page === "library" ? "#172e63" : "#fff",
          fontWeight: 700
        }}>
          Planner & Books
        </button>
      </div>

      {page === "dashboard"
        ? <TeacherDashboard />
        : <div style={{background:"#f5f7fb",minHeight:"100vh",padding:20}}>
            <PlannerBooks />
          </div>
      }
    </div>
  );
}
