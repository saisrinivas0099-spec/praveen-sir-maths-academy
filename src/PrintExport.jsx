
import React, { useState } from "react";
import { Download, FileText, GraduationCap } from "lucide-react";

export default function PrintExport({ onPrint }) {
  const [printing, setPrinting] = useState("");

  function exportPDF(type) {
    setPrinting(type);

    onPrint(type);

    setTimeout(() => {
      setPrinting("");
    }, 1500);
  }

  return (
    <div className="pdf-export-tools">
      <style>{`
        .pdf-export-tools {
          display:flex;
          gap:10px;
          flex-wrap:wrap;
          margin:12px 0;
        }

        .pdf-export-btn {
          display:flex;
          align-items:center;
          justify-content:center;
          gap:9px;
          border:0;
          border-radius:9px;
          padding:12px 16px;
          font-size:12px;
          font-weight:800;
          cursor:pointer;
          flex:1;
          min-width:180px;
        }

        .pdf-student {
          color:#fff;
          background:#102B50;
        }

        .pdf-faculty {
          color:#102B50;
          background:#F5D78E;
          border:1px solid #D9A441;
        }

        .pdf-export-btn:disabled {
          opacity:.6;
          cursor:wait;
        }

        @media print {
          .pdf-export-tools {
            display:none !important;
          }
        }
      `}</style>

      <button
        className="pdf-export-btn pdf-student"
        disabled={!!printing}
        onClick={() => exportPDF("student")}
      >
        <GraduationCap size={17} />
        {printing === "student" ? "Preparing..." : "Student PDF"}
      </button>

      <button
        className="pdf-export-btn pdf-faculty"
        disabled={!!printing}
        onClick={() => exportPDF("faculty")}
      >
        <FileText size={17} />
        {printing === "faculty" ? "Preparing..." : "Faculty PDF"}
      </button>
    </div>
  );
}
