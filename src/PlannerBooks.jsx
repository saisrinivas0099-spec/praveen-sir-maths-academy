
import React, { useState } from "react";
import * as XLSX from "xlsx";
import {
  FileSpreadsheet, FileText, UploadCloud, Trash2,
  Search, CheckCircle2, AlertCircle
} from "lucide-react";

const KEY = "psma-planner-books-v1";

function loadData() {
  try {
    return JSON.parse(localStorage.getItem(KEY)) || {
      planners: [], books: [], tasks: []
    };
  } catch {
    return { planners: [], books: [], tasks: [] };
  }
}

function findHeader(headers, terms) {
  return headers.find(h =>
    terms.some(t => String(h).toLowerCase().replace(/[^a-z]/g, "").includes(t))
  );
}

export default function PlannerBooks() {
  const [data, setData] = useState(loadData);
  const [search, setSearch] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  function save(next) {
    setData(next);
    localStorage.setItem(KEY, JSON.stringify(next));
  }

  async function uploadExcel(e) {
    const files = Array.from(e.target.files || []);
    if (!files.length) return;

    setLoading(true);
    const planners = [...data.planners];
    const tasks = [...data.tasks];

    for (const file of files) {
      try {
        const buffer = await file.arrayBuffer();
        const workbook = XLSX.read(buffer, {
          type: "array",
          cellDates: true
        });

        let count = 0;

        workbook.SheetNames.forEach(sheetName => {
          const rows = XLSX.utils.sheet_to_json(
            workbook.Sheets[sheetName],
            { defval: "" }
          );

          rows.forEach((row, index) => {
            const headers = Object.keys(row);

            const chapter = findHeader(headers, ["chapter"]);
            const topic = findHeader(headers, ["topic"]);
            const date = findHeader(headers, ["date"]);
            const faculty = findHeader(headers, ["faculty", "teacher"]);

            if (!chapter && !topic && !date && !faculty) return;

            const rawDate = date ? row[date] : "";

            tasks.push({
              id: file.name + sheetName + index,
              planner: file.name,
              sheet: sheetName,
              chapter: chapter ? String(row[chapter]) : "",
              topic: topic ? String(row[topic]) : "",
              date: rawDate instanceof Date
                ? rawDate.toISOString().slice(0, 10)
                : String(rawDate),
              faculty: faculty ? String(row[faculty]) : ""
            });

            count++;
          });
        });

        if (!planners.some(p => p.name === file.name)) {
          planners.push({
            name: file.name,
            size: file.size,
            rows: count
          });
        }
      } catch {
        setMessage("Could not read " + file.name);
      }
    }

    save({ ...data, planners, tasks });
    setLoading(false);
    setMessage(files.length + " planner file(s) processed.");
    e.target.value = "";
  }

  function uploadPDF(e) {
    const files = Array.from(e.target.files || []);
    const books = [...data.books];

    files.forEach(file => {
      if (!books.some(b => b.name === file.name)) {
        books.push({
          name: file.name,
          size: file.size,
          status: "Waiting for OCR"
        });
      }
    });

    save({ ...data, books });
    setMessage(files.length + " PDF file(s) selected.");
    e.target.value = "";
  }

  function removePlanner(name) {
    save({
      ...data,
      planners: data.planners.filter(p => p.name !== name),
      tasks: data.tasks.filter(t => t.planner !== name)
    });
  }

  function removeBook(name) {
    save({
      ...data,
      books: data.books.filter(b => b.name !== name)
    });
  }

  const filtered = data.tasks.filter(t =>
    [t.planner, t.chapter, t.topic, t.date, t.faculty]
      .join(" ").toLowerCase().includes(search.toLowerCase())
  );

  const size = n => n < 1048576
    ? (n / 1024).toFixed(1) + " KB"
    : (n / 1048576).toFixed(1) + " MB";

  return (
    <div style={{ color: "#172554", fontFamily: "Arial,sans-serif" }}>
      <style>{`
        .pb-card{background:white;border:1px solid #e7ecf4;
          border-radius:13px;padding:17px;margin-bottom:15px}
        .pb-grid{display:grid;grid-template-columns:1fr 1fr;gap:14px}
        .pb-upload{border:1.5px dashed #b8c8e8;background:#fbfcff;
          border-radius:12px;padding:22px;text-align:center}
        .pb-btn{display:inline-flex;align-items:center;gap:7px;
          padding:11px 15px;border:0;border-radius:8px;
          background:#315ceb;color:white;font-weight:bold;
          font-size:12px;cursor:pointer}
        .pb-muted{font-size:11px;color:#8793a5;line-height:1.6}
        .pb-file{display:flex;align-items:center;gap:10px;
          border:1px solid #edf0f5;border-radius:9px;
          padding:11px;margin-top:9px}
        .pb-file-info{flex:1;min-width:0;font-size:12px;overflow-wrap:anywhere}
        .pb-remove{border:0;background:#fff0f0;color:#c44;
          border-radius:7px;padding:8px}
        .pb-table{width:100%;min-width:650px;border-collapse:collapse;font-size:11px}
        .pb-table th,.pb-table td{text-align:left;padding:11px;
          border-bottom:1px solid #edf0f5}
        .pb-table th{background:#f6f8fc;color:#64748b}
        .pb-scroll{overflow:auto}
        .pb-search{padding:10px;border:1px solid #e5eaf2;
          border-radius:8px;width:100%;max-width:280px}
        @media(max-width:650px){.pb-grid{grid-template-columns:1fr}}
      `}</style>

      <div style={{
        background: "linear-gradient(120deg,#172e63,#315ceb)",
        color: "white", borderRadius: 14, padding: 22,
        marginBottom: 16
      }}>
        <h2 style={{ margin: 0 }}>Planner & Books Library</h2>
        <p style={{ fontSize: 12, color: "#dce6ff", lineHeight: 1.6 }}>
          Manage all 12 batch planners and common Mathematics books.
        </p>
      </div>

      <div className="pb-grid">
        <div className="pb-card">
          <FileSpreadsheet size={30} color="#168653"/>
          <h3>Batch Planners</h3>
          <p className="pb-muted">
            Upload multiple Excel files. Expected columns:
            Chapter Name, Topic, Date, Faculty Name.
          </p>
          <label className="pb-btn">
            <UploadCloud size={16}/> Select Excel Files
            <input hidden type="file" multiple accept=".xlsx,.xls"
              onChange={uploadExcel}/>
          </label>
        </div>

        <div className="pb-card">
          <FileText size={30} color="#d97757"/>
          <h3>Mathematics Books</h3>
          <p className="pb-muted">
            Select multiple scanned English PDF books.
            OCR processing will be connected next.
          </p>
          <label className="pb-btn" style={{background:"#d97757"}}>
            <UploadCloud size={16}/> Select Book PDFs
            <input hidden type="file" multiple accept=".pdf,application/pdf"
              onChange={uploadPDF}/>
          </label>
        </div>
      </div>

      {loading && <p>Reading Excel files...</p>}
      {message && <p style={{color:"#168653",fontSize:12}}>
        <CheckCircle2 size={15} style={{verticalAlign:"middle"}}/> {message}
      </p>}

      <div className="pb-grid">
        <div className="pb-card">
          <div className="pb-muted">Planner Files</div>
          <h2>{data.planners.length} / 12</h2>
        </div>
        <div className="pb-card">
          <div className="pb-muted">Book PDFs</div>
          <h2>{data.books.length}</h2>
        </div>
      </div>

      <div className="pb-card">
        <h3>Uploaded Planners</h3>
        {data.planners.map(p => (
          <div className="pb-file" key={p.name}>
            <FileSpreadsheet color="#168653"/>
            <div className="pb-file-info">
              <b>{p.name}</b>
              <div className="pb-muted">
                {size(p.size)} · {p.rows} rows detected
              </div>
            </div>
            <button className="pb-remove"
              onClick={() => removePlanner(p.name)}>
              <Trash2 size={15}/>
            </button>
          </div>
        ))}
        {!data.planners.length && <p className="pb-muted">No planners added yet.</p>}
      </div>

      <div className="pb-card">
        <h3>Scanned Book Library</h3>
        {data.books.map(b => (
          <div className="pb-file" key={b.name}>
            <FileText color="#d97757"/>
            <div className="pb-file-info">
              <b>{b.name}</b>
              <div className="pb-muted">{size(b.size)} · {b.status}</div>
            </div>
            <button className="pb-remove"
              onClick={() => removeBook(b.name)}>
              <Trash2 size={15}/>
            </button>
          </div>
        ))}
        {!data.books.length && <p className="pb-muted">No books added yet.</p>}
      </div>

      <div className="pb-card">
        <h3>Planner Task Preview</h3>
        <input className="pb-search" placeholder="Search chapter, topic, faculty..."
          value={search} onChange={e => setSearch(e.target.value)}/>
        <div className="pb-scroll">
          <table className="pb-table">
            <thead>
              <tr>
                <th>Planner</th><th>Date</th><th>Faculty</th>
                <th>Chapter</th><th>Topic</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map(t => (
                <tr key={t.id}>
                  <td>{t.planner}</td><td>{t.date || "—"}</td>
                  <td>{t.faculty || "—"}</td><td>{t.chapter || "—"}</td>
                  <td>{t.topic || "—"}</td>
                </tr>
              ))}
            </tbody>
          </table>
          {!filtered.length && <p className="pb-muted">No planner rows found.</p>}
        </div>
      </div>

      <div style={{
        padding: 12, background: "#fff8e8", borderRadius: 9,
        color: "#946516", fontSize: 11, lineHeight: 1.6
      }}>
        <AlertCircle size={14} style={{verticalAlign:"middle"}}/> 
        Note: Excel rows are read in your browser. This first version saves
        planner data and file details locally. PDF contents are not yet stored
        in cloud storage. OCR, shared cloud library and DPP/Test automation
        will be connected in the next stages.
      </div>
    </div>
  );
}
