
import React, { useEffect, useState } from "react";
import * as XLSX from "xlsx";
import {
  FileSpreadsheet, FileText, UploadCloud, Trash2,
  Search, CheckCircle2, AlertCircle, Eye, X,
  Download, Database
} from "lucide-react";

const KEY = "psma-planner-books-v1";
const DB_NAME = "PSMA_Files_DB";
const STORE_NAME = "uploadedFiles";

function loadData() {
  try {
    return JSON.parse(localStorage.getItem(KEY)) || {
      planners: [], books: [], tasks: []
    };
  } catch {
    return { planners: [], books: [], tasks: [] };
  }
}

function openDatabase() {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, 1);
    request.onupgradeneeded = () => {
      if (!request.result.objectStoreNames.contains(STORE_NAME)) {
        request.result.createObjectStore(STORE_NAME, { keyPath: "id" });
      }
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

async function saveFile(id, file) {
  const db = await openDatabase();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, "readwrite");
    tx.objectStore(STORE_NAME).put({
      id, name: file.name, type: file.type,
      size: file.size, blob: file
    });
    tx.oncomplete = () => {
      db.close();
      resolve(true);
    };
    tx.onerror = () => {
      db.close();
      reject(tx.error);
    };
  });
}

async function getFile(id) {
  const db = await openDatabase();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, "readonly");
    const request = tx.objectStore(STORE_NAME).get(id);
    request.onsuccess = () => {
      const result = request.result;
      db.close();
      resolve(result || null);
    };
    request.onerror = () => {
      db.close();
      reject(request.error);
    };
  });
}

async function deleteFile(id) {
  const db = await openDatabase();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, "readwrite");
    tx.objectStore(STORE_NAME).delete(id);
    tx.oncomplete = () => {
      db.close();
      resolve(true);
    };
    tx.onerror = () => {
      db.close();
      reject(tx.error);
    };
  });
}

function findHeader(headers, terms) {
  return headers.find(h =>
    terms.some(t =>
      String(h).toLowerCase().replace(/[^a-z]/g, "").includes(t)
    )
  );
}

const makeId = (type, name) => `${type}::${name}`;

function excelColor(color) {
  if (!color) return undefined;
  if (color.rgb) {
    let rgb = String(color.rgb).replace("#", "");
    if (rgb.length === 8) rgb = rgb.slice(2);
    if (/^[0-9a-fA-F]{6}$/.test(rgb)) return `#${rgb}`;
  }
  return undefined;
}

function getCellStyle(cell) {
  const s = cell?.s || {};
  const style = {};

  const fill = s.fill?.fgColor || s.fill?.bgColor;
  const bg = excelColor(fill);
  const fontColor = excelColor(s.font?.color);

  if (bg) style.backgroundColor = bg;
  if (fontColor) style.color = fontColor;
  if (s.font?.bold) style.fontWeight = "bold";
  if (s.font?.italic) style.fontStyle = "italic";
  if (s.font?.underline) style.textDecoration = "underline";
  if (s.alignment?.horizontal) {
    style.textAlign = s.alignment.horizontal;
  }
  if (s.alignment?.vertical) {
    style.verticalAlign = s.alignment.vertical;
  }
  if (s.alignment?.wrapText) {
    style.whiteSpace = "pre-wrap";
  }

  const borders = s.border || {};
  ["top", "bottom", "left", "right"].forEach(side => {
    const b = borders[side];
    if (b?.style) {
      const color = excelColor(b.color) || "#cbd5e1";
      style[`border${side[0].toUpperCase()}${side.slice(1)}`] =
        `1px solid ${color}`;
    }
  });

  return style;
}

function formatCell(cell) {
  if (!cell) return "";
  try {
    return cell.w !== undefined ? cell.w :
      cell.v !== undefined ? String(cell.v) : "";
  } catch {
    return "";
  }
}

export default function PlannerBooks() {
  const [data, setData] = useState(loadData);
  const [search, setSearch] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  const [openedPlanner, setOpenedPlanner] = useState(null);
  const [workbook, setWorkbook] = useState(null);
  const [activeSheet, setActiveSheet] = useState("");

  const [openedBook, setOpenedBook] = useState(null);
  const [pdfUrl, setPdfUrl] = useState("");

  useEffect(() => {
    localStorage.setItem(KEY, JSON.stringify(data));
  }, [data]);

  useEffect(() => {
    return () => {
      if (pdfUrl) URL.revokeObjectURL(pdfUrl);
    };
  }, [pdfUrl]);

  function save(next) {
    setData(next);
  }

  async function uploadExcel(e) {
    const files = Array.from(e.target.files || []);
    if (!files.length) return;

    setLoading(true);
    setMessage("");

    const planners = [...data.planners];
    let tasks = [...data.tasks];

    for (const file of files) {
      try {
        const id = makeId("planner", file.name);
        const buffer = await file.arrayBuffer();

        const wb = XLSX.read(buffer, {
          type: "array",
          cellDates: true,
          cellStyles: true
        });

        // Remove previous task rows for this same planner.
        tasks = tasks.filter(t => t.planner !== file.name);

        let count = 0;

        wb.SheetNames.forEach(sheetName => {
          const rows = XLSX.utils.sheet_to_json(
            wb.Sheets[sheetName],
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
              id: `${file.name}-${sheetName}-${index}`,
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

        await saveFile(id, file);

        const info = {
          id, name: file.name, size: file.size,
          rows: count, saved: true
        };

        const existing = planners.findIndex(p => p.name === file.name);
        if (existing >= 0) planners[existing] = info;
        else planners.push(info);

      } catch (error) {
        console.error(error);
        setMessage(`Could not save ${file.name}. Check browser storage.`);
      }
    }

    save({ ...data, planners, tasks });
    setLoading(false);
    setMessage(`${files.length} Excel file(s) uploaded and saved.`);
    e.target.value = "";
  }

  async function uploadPDF(e) {
    const files = Array.from(e.target.files || []);
    if (!files.length) return;

    setLoading(true);
    setMessage("");

    const books = [...data.books];

    for (const file of files) {
      try {
        const id = makeId("book", file.name);
        await saveFile(id, file);

        const info = {
          id, name: file.name, size: file.size,
          status: "Saved – Ready to open", saved: true
        };

        const existing = books.findIndex(b => b.name === file.name);
        if (existing >= 0) books[existing] = info;
        else books.push(info);

      } catch (error) {
        console.error(error);
        setMessage(`Could not save ${file.name}. Check browser storage.`);
      }
    }

    save({ ...data, books });
    setLoading(false);
    setMessage(`${files.length} PDF file(s) uploaded and saved.`);
    e.target.value = "";
  }

  async function openPlanner(planner) {
    setMessage("");

    try {
      const stored = await getFile(
        planner.id || makeId("planner", planner.name)
      );

      if (!stored) {
        setMessage(`Original file not found. Please re-upload ${planner.name}.`);
        return;
      }

      const buffer = await stored.blob.arrayBuffer();

      const wb = XLSX.read(buffer, {
        type: "array",
        cellDates: true,
        cellStyles: true
      });

      setWorkbook(wb);
      setActiveSheet(wb.SheetNames[0] || "");
      setOpenedPlanner(planner);

    } catch (error) {
      console.error(error);
      setMessage("Unable to open this Excel file.");
    }
  }

  async function openBook(book) {
    setMessage("");

    try {
      const stored = await getFile(
        book.id || makeId("book", book.name)
      );

      if (!stored) {
        setMessage(`Original PDF not found. Please re-upload ${book.name}.`);
        return;
      }

      if (pdfUrl) URL.revokeObjectURL(pdfUrl);

      const url = URL.createObjectURL(stored.blob);
      setPdfUrl(url);
      setOpenedBook(book);

    } catch (error) {
      console.error(error);
      setMessage("Unable to open this PDF.");
    }
  }

  async function removePlanner(planner) {
    if (!window.confirm(`Delete ${planner.name}?`)) return;

    try {
      await deleteFile(planner.id || makeId("planner", planner.name));
    } catch (error) {
      console.error(error);
    }

    save({
      ...data,
      planners: data.planners.filter(p => p.name !== planner.name),
      tasks: data.tasks.filter(t => t.planner !== planner.name)
    });

    if (openedPlanner?.name === planner.name) {
      setOpenedPlanner(null);
      setWorkbook(null);
    }
  }

  async function removeBook(book) {
    if (!window.confirm(`Delete ${book.name}?`)) return;

    try {
      await deleteFile(book.id || makeId("book", book.name));
    } catch (error) {
      console.error(error);
    }

    save({
      ...data,
      books: data.books.filter(b => b.name !== book.name)
    });

    if (openedBook?.name === book.name) {
      setOpenedBook(null);
      setPdfUrl("");
    }
  }

  const filtered = data.tasks.filter(t =>
    [t.planner, t.chapter, t.topic, t.date, t.faculty]
      .join(" ")
      .toLowerCase()
      .includes(search.toLowerCase())
  );

  const plannerTasks = openedPlanner
    ? data.tasks.filter(t => t.planner === openedPlanner.name)
    : [];

  const size = n => n < 1048576
    ? (n / 1024).toFixed(1) + " KB"
    : (n / 1048576).toFixed(1) + " MB";

  const sheet = workbook?.Sheets?.[activeSheet];
  const range = sheet?.["!ref"]
    ? XLSX.utils.decode_range(sheet["!ref"])
    : null;

  const excelRows = [];

  if (sheet && range) {
    for (let r = range.s.r; r <= range.e.r; r++) {
      const cells = [];
      for (let c = range.s.c; c <= range.e.c; c++) {
        const address = XLSX.utils.encode_cell({ r, c });
        const cell = sheet[address];
        cells.push({
          address,
          value: formatCell(cell),
          style: getCellStyle(cell)
        });
      }
      excelRows.push(cells);
    }
  }

  function downloadOriginal() {
    const storedId = openedPlanner?.id;
    if (!storedId) return;

    getFile(storedId).then(stored => {
      if (!stored) return;
      const url = URL.createObjectURL(stored.blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = openedPlanner.name;
      a.click();
      URL.revokeObjectURL(url);
    });
  }

  return (
    <div style={{ color: "#172554", fontFamily: "Arial,sans-serif" }}>
      <style>{`
        .pb-card {
          background:white;border:1px solid #e7ecf4;
          border-radius:13px;padding:17px;margin-bottom:15px;
        }
        .pb-grid {
          display:grid;grid-template-columns:1fr 1fr;gap:14px;
        }
        .pb-btn {
          display:inline-flex;align-items:center;gap:7px;
          padding:11px 15px;border:0;border-radius:8px;
          background:#315ceb;color:white;font-weight:bold;
          font-size:12px;cursor:pointer;
        }
        .pb-muted {font-size:11px;color:#8793a5;line-height:1.6;}
        .pb-file {
          display:flex;align-items:center;gap:10px;
          border:1px solid #edf0f5;border-radius:9px;
          padding:11px;margin-top:9px;
        }
        .pb-file-info {
          flex:1;min-width:0;font-size:12px;overflow-wrap:anywhere;
        }
        .pb-open {
          display:inline-flex;align-items:center;gap:5px;
          border:0;background:#edf3ff;color:#315ceb;
          border-radius:7px;padding:8px 10px;
          font-size:11px;font-weight:bold;cursor:pointer;
          text-decoration:none;white-space:nowrap;
        }
        .pb-remove {
          border:0;background:#fff0f0;color:#c44;
          border-radius:7px;padding:8px;cursor:pointer;
        }
        .pb-table {
          width:100%;min-width:650px;border-collapse:collapse;
          font-size:11px;
        }
        .pb-table th,.pb-table td {
          text-align:left;padding:11px;border-bottom:1px solid #edf0f5;
        }
        .pb-table th {background:#f6f8fc;color:#64748b;}
        .pb-scroll {overflow:auto;}
        .pb-search {
          padding:10px;border:1px solid #e5eaf2;
          border-radius:8px;width:100%;max-width:280px;
          box-sizing:border-box;
        }
        .pb-modal-bg {
          position:fixed;inset:0;z-index:9999;
          background:rgba(9,20,45,.72);display:flex;
          align-items:center;justify-content:center;padding:12px;
        }
        .pb-modal {
          background:white;width:100%;max-width:1200px;
          height:94vh;border-radius:14px;display:flex;
          flex-direction:column;overflow:hidden;
        }
        .pb-modal-head {
          display:flex;align-items:center;justify-content:space-between;
          gap:10px;padding:13px 16px;border-bottom:1px solid #e8edf5;
        }
        .pb-modal-body {flex:1;overflow:auto;padding:14px;}
        .pb-pdf {width:100%;height:100%;border:0;background:#eef1f6;}
        .pb-close {
          border:0;background:#f0f3f8;border-radius:8px;
          padding:8px;cursor:pointer;
        }
        .pb-sheet-tabs {
          display:flex;gap:6px;overflow-x:auto;
          padding:10px 0;border-bottom:1px solid #e2e8f0;
        }
        .pb-sheet-tab {
          border:1px solid #dbe3ef;background:#f8fafc;
          color:#334155;padding:8px 13px;border-radius:7px;
          font-size:12px;white-space:nowrap;cursor:pointer;
        }
        .pb-sheet-tab.active {
          background:#1e40af;color:white;border-color:#1e40af;
        }
        .pb-excel-grid {
          border-collapse:collapse;font-size:12px;
          min-width:100%;width:max-content;background:white;
        }
        .pb-excel-grid td {
          border:1px solid #d7dee9;min-width:90px;
          max-width:320px;padding:8px 10px;
          height:30px;white-space:pre-wrap;
          overflow-wrap:anywhere;
        }
        .pb-excel-grid .pb-row-number {
          background:#eef2f7;color:#64748b;
          min-width:38px;text-align:center;font-weight:bold;
        }
        .pb-excel-wrap {
          overflow:auto;max-height:calc(94vh - 190px);
          border:1px solid #dbe3ef;border-radius:8px;
        }
        @media(max-width:650px) {
          .pb-grid {grid-template-columns:1fr;}
          .pb-modal {height:96vh;}
          .pb-excel-grid td {min-width:85px;padding:7px;}
        }
      `}</style>

      <div style={{
        background: "linear-gradient(120deg,#172e63,#315ceb)",
        color: "white", borderRadius: 14, padding: 22, marginBottom: 16
      }}>
        <h2 style={{ margin: 0 }}>Planner & Books Library</h2>
        <p style={{ fontSize: 12, color: "#dce6ff", lineHeight: 1.6 }}>
          Manage all 12 batch planners and common Mathematics books.
        </p>
        <div style={{
          display: "flex", gap: 7, alignItems: "center",
          fontSize: 11, color: "#dce6ff"
        }}>
          <Database size={14}/>
          Files are saved in this browser on this device.
        </div>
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
            Upload multiple scanned English PDF books.
            Open and read them inside this app.
          </p>
          <label className="pb-btn" style={{ background:"#d97757" }}>
            <UploadCloud size={16}/> Select Book PDFs
            <input hidden type="file" multiple accept=".pdf,application/pdf"
              onChange={uploadPDF}/>
          </label>
        </div>
      </div>

      {loading && (
        <p style={{ color:"#315ceb", fontSize:12 }}>
          Saving files. Please wait...
        </p>
      )}

      {message && (
        <p style={{ color:"#168653", fontSize:12 }}>
          <CheckCircle2 size={15} style={{ verticalAlign:"middle" }}/> {message}
        </p>
      )}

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
            <button className="pb-open" onClick={() => openPlanner(p)}>
              <Eye size={14}/> Open
            </button>
            <button className="pb-remove" onClick={() => removePlanner(p)}>
              <Trash2 size={15}/>
            </button>
          </div>
        ))}
        {!data.planners.length && (
          <p className="pb-muted">No planners added yet.</p>
        )}
      </div>

      <div className="pb-card">
        <h3>Scanned Book Library</h3>
        {data.books.map(b => (
          <div className="pb-file" key={b.name}>
            <FileText color="#d97757"/>
            <div className="pb-file-info">
              <b>{b.name}</b>
              <div className="pb-muted">
                {size(b.size)} · {b.status || "Please re-upload to open"}
              </div>
            </div>
            <button className="pb-open" onClick={() => openBook(b)}>
              <Eye size={14}/> Open
            </button>
            <button className="pb-remove" onClick={() => removeBook(b)}>
              <Trash2 size={15}/>
            </button>
          </div>
        ))}
        {!data.books.length && (
          <p className="pb-muted">No books added yet.</p>
        )}
      </div>

      <div className="pb-card">
        <h3>Planner Task Preview</h3>
        <input className="pb-search"
          placeholder="Search chapter, topic, faculty..."
          value={search}
          onChange={e => setSearch(e.target.value)}
        />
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
                  <td>{t.planner}</td>
                  <td>{t.date || "—"}</td>
                  <td>{t.faculty || "—"}</td>
                  <td>{t.chapter || "—"}</td>
                  <td>{t.topic || "—"}</td>
                </tr>
              ))}
            </tbody>
          </table>
          {!filtered.length && (
            <p className="pb-muted">No planner rows found.</p>
          )}
        </div>
      </div>

      <div style={{
        padding:12, background:"#fff8e8", borderRadius:9,
        color:"#946516", fontSize:11, lineHeight:1.6
      }}>
        <AlertCircle size={14} style={{ verticalAlign:"middle" }}/>
        Files are stored in this browser using local device storage.
        Clearing browser data or changing devices may remove access.
        Cloud storage and OCR will be added in later stages.
      </div>

      {openedPlanner && workbook && (
        <div className="pb-modal-bg">
          <div className="pb-modal">
            <div className="pb-modal-head">
              <div style={{ minWidth:0 }}>
                <b>{openedPlanner.name}</b>
                <div className="pb-muted">
                  Excel Workbook · {workbook.SheetNames.length} sheet(s)
                </div>
              </div>
              <div style={{ display:"flex", gap:8 }}>
                <button className="pb-open" onClick={downloadOriginal}>
                  <Download size={14}/> Original Excel
                </button>
                <button className="pb-close" onClick={() => {
                  setOpenedPlanner(null);
                  setWorkbook(null);
                  setActiveSheet("");
                }}>
                  <X size={19}/>
                </button>
              </div>
            </div>

            <div className="pb-modal-body">
              <div className="pb-sheet-tabs">
                {workbook.SheetNames.map(name => (
                  <button
                    key={name}
                    className={`pb-sheet-tab ${activeSheet === name ? "active" : ""}`}
                    onClick={() => setActiveSheet(name)}
                  >
                    {name}
                  </button>
                ))}
              </div>

              <div style={{
                display:"flex", justifyContent:"space-between",
                alignItems:"center", gap:8, padding:"10px 0"
              }}>
                <b style={{ fontSize:13 }}>{activeSheet}</b>
                <span className="pb-muted">
                  {excelRows.length} rows · Excel preview
                </span>
              </div>

              <div className="pb-excel-wrap">
                {excelRows.length ? (
                  <table className="pb-excel-grid">
                    <tbody>
                      {excelRows.map((row, ri) => (
                        <tr key={ri}>
                          <td className="pb-row-number">{ri + 1}</td>
                          {row.map((cell, ci) => (
                            <td key={cell.address}
                              style={cell.style}
                              title={cell.address}>
                              {cell.value}
                            </td>
                          ))}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                ) : (
                  <p className="pb-muted" style={{ padding:15 }}>
                    This sheet is empty.
                  </p>
                )}
              </div>

              <p className="pb-muted" style={{ marginTop:10 }}>
                Note: Excel colours and formatting are shown where the
                workbook reader provides style information. For exact
                original formatting, use Original Excel download.
              </p>
            </div>
          </div>
        </div>
      )}

      {openedBook && (
        <div className="pb-modal-bg">
          <div className="pb-modal">
            <div className="pb-modal-head">
              <div style={{ minWidth:0 }}>
                <b>{openedBook.name}</b>
                <div className="pb-muted">PDF Book Viewer</div>
              </div>
              <div style={{ display:"flex", gap:8 }}>
                <a className="pb-open" href={pdfUrl}
                  download={openedBook.name}>
                  <Download size={14}/> Download
                </a>
                <button className="pb-close" onClick={() => {
                  setOpenedBook(null);
                  setPdfUrl("");
                }}>
                  <X size={19}/>
                </button>
              </div>
            </div>
            <div style={{ flex:1, minHeight:0 }}>
              <iframe title={openedBook.name} src={pdfUrl}
                className="pb-pdf"/>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
