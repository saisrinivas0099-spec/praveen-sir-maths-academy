import React, { useCallback, useEffect, useState } from "react";
import { Cloud, RefreshCw, FolderOpen, FileText, FileSpreadsheet, Image, ExternalLink, AlertCircle, CheckCircle2, HardDrive, ShieldCheck } from "lucide-react";

function formatSize(value) {
  const bytes = Number(value || 0);
  if (!bytes) return "—";
  if (bytes < 1024) return bytes + " B";
  if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + " KB";
  return (bytes / (1024 * 1024)).toFixed(1) + " MB";
}
function fileIcon(type) {
  if (type?.includes("pdf")) return FileText;
  if (type?.includes("spreadsheet") || type?.includes("excel")) return FileSpreadsheet;
  if (type?.startsWith("image/")) return Image;
  return FileText;
}

export default function CloudStorage() {
  const [state, setState] = useState({ loading: true, connected: false, files: [], error: "" });
  const [refreshing, setRefreshing] = useState(false);

  const loadFiles = useCallback(async () => {
    setRefreshing(true);
    try {
      const response = await fetch("/api/drive?action=files", { credentials: "include", cache: "no-store" });
      const data = await response.json();
      if (!response.ok || !data.success) throw new Error(data.error || "Could not load Google Drive files.");
      setState({ loading: false, connected: true, files: data.files || [], folderUrl: data.folderUrl, error: "" });
    } catch (error) {
      const message = error.message || "Google Drive is not connected.";
      setState(current => ({ ...current, loading: false, connected: false, error: message }));
    } finally {
      setRefreshing(false);
    }
  }, []);

  useEffect(() => { loadFiles(); }, [loadFiles]);

  const connect = () => { window.location.href = "/api/drive?action=connect"; };

  return (
    <div style={{ marginTop: 22, display: "grid", gap: 18 }}>
      <section style={{ background: "linear-gradient(135deg,#142d63,#315ceb)", color: "#fff", borderRadius: 16, padding: 22 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
          <div style={{ width: 48, height: 48, borderRadius: 14, background: "#ffffff20", display: "grid", placeItems: "center" }}><Cloud size={26}/></div>
          <div>
            <div style={{ fontSize: 19, fontWeight: 850 }}>My Cloud Storage</div>
            <div style={{ fontSize: 11, color: "#dbe7ff", marginTop: 4 }}>Praveen Sir Maths Academy · Google Drive</div>
          </div>
        </div>
        <p style={{ color: "#e2eaff", fontSize: 12, lineHeight: 1.7, maxWidth: 650, margin: "16px 0" }}>
          Your academy files are stored in your connected Google Drive folder. Connect once on this browser, then refresh this page to view cloud files.
        </p>
        <div style={{ display: "flex", gap: 9, flexWrap: "wrap" }}>
          {!state.connected && <button onClick={connect} style={{ border: 0, borderRadius: 9, background: "#fff", color: "#2149b8", padding: "10px 14px", fontWeight: 800, cursor: "pointer" }}><Cloud size={14} style={{ verticalAlign: "middle", marginRight: 7 }}/>Connect Google Drive</button>}
          <button onClick={loadFiles} disabled={refreshing} style={{ border: "1px solid #ffffff66", borderRadius: 9, background: "#ffffff18", color: "#fff", padding: "10px 14px", fontWeight: 750, cursor: "pointer" }}><RefreshCw size={14} style={{ verticalAlign: "middle", marginRight: 7 }}/> {refreshing ? "Refreshing…" : "Refresh files"}</button>
          {state.folderUrl && <a href={state.folderUrl} target="_blank" rel="noreferrer" style={{ border: "1px solid #ffffff66", borderRadius: 9, color: "#fff", padding: "10px 14px", fontSize: 12, fontWeight: 750, textDecoration: "none" }}><ExternalLink size={14} style={{ verticalAlign: "middle", marginRight: 7 }}/>Open Google Drive</a>}
        </div>
      </section>

      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(170px,1fr))", gap: 12 }}>
        <div style={{ background: "#fff", border: "1px solid #e8edf4", borderRadius: 12, padding: 16 }}>
          <HardDrive size={19} color="#315ceb"/><div style={{ color: "#8492a6", fontSize: 10, fontWeight: 800, marginTop: 12 }}>STORAGE PROVIDER</div><strong style={{ display: "block", marginTop: 5, fontSize: 14 }}>Google Drive</strong>
        </div>
        <div style={{ background: "#fff", border: "1px solid #e8edf4", borderRadius: 12, padding: 16 }}>
          <FolderOpen size={19} color="#315ceb"/><div style={{ color: "#8492a6", fontSize: 10, fontWeight: 800, marginTop: 12 }}>CLOUD FILES</div><strong style={{ display: "block", marginTop: 5, fontSize: 22 }}>{state.connected ? state.files.length : "—"}</strong>
        </div>
        <div style={{ background: "#fff", border: "1px solid #e8edf4", borderRadius: 12, padding: 16 }}>
          {state.connected ? <CheckCircle2 size={19} color="#16864f"/> : <AlertCircle size={19} color="#d97706"/>}<div style={{ color: "#8492a6", fontSize: 10, fontWeight: 800, marginTop: 12 }}>CONNECTION</div><strong style={{ display: "block", marginTop: 5, fontSize: 14 }}>{state.loading ? "Checking…" : state.connected ? "Connected" : "Not connected"}</strong>
        </div>
      </div>

      <section style={{ background: "#fff", border: "1px solid #e8edf4", borderRadius: 14, padding: 18 }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 10, marginBottom: 14 }}>
          <div><h2 style={{ margin: 0, color: "#172554", fontSize: 16 }}>Files in Academy Drive Folder</h2><p style={{ margin: "5px 0 0", color: "#94a3b8", fontSize: 11 }}>Files stored directly inside your configured academy folder.</p></div>
          <ShieldCheck size={21} color="#315ceb"/>
        </div>
        {state.error && <div style={{ padding: 12, borderRadius: 9, background: "#fff7ed", color: "#9a3412", fontSize: 12, lineHeight: 1.6, marginBottom: 12 }}>{state.error}{state.error.includes("GOOGLE_CLIENT") && <div style={{ marginTop: 6 }}>Vercel → Project → Settings → Environment Variablesలో Google OAuth Client ID, Client Secret configure చేసి redeploy చేయాలి.</div>}</div>}
        {state.loading ? <p style={{ color: "#64748b", fontSize: 12 }}>Loading cloud files…</p> :
          !state.connected ? <p style={{ color: "#64748b", fontSize: 12 }}>Connect your Google Drive to see your private cloud files here.</p> :
          state.files.length === 0 ? <div style={{ padding: 25, textAlign: "center", color: "#94a3b8" }}><FolderOpen size={28}/><p style={{ fontSize: 12 }}>No files found in the academy folder yet.</p></div> :
          <div style={{ display: "grid", gap: 0 }}>
            {state.files.map(file => {
              const Icon = fileIcon(file.mimeType);
              return <div key={file.id} style={{ display: "flex", alignItems: "center", gap: 12, padding: "12px 2px", borderBottom: "1px solid #f0f2f6" }}>
                <div style={{ width: 38, height: 38, display: "grid", placeItems: "center", borderRadius: 9, background: "#edf3ff", color: "#315ceb" }}><Icon size={18}/></div>
                <div style={{ minWidth: 0, flex: 1 }}><strong style={{ display: "block", fontSize: 12, color: "#172554", overflowWrap: "anywhere" }}>{file.name}</strong><span style={{ display: "block", fontSize: 10, color: "#94a3b8", marginTop: 4 }}>{formatSize(file.size)} · {file.modifiedTime ? new Date(file.modifiedTime).toLocaleString() : "Date unavailable"}</span></div>
                {file.webViewLink && <a href={file.webViewLink} target="_blank" rel="noreferrer" aria-label="Open file" style={{ color: "#315ceb" }}><ExternalLink size={17}/></a>}
              </div>;
            })}
          </div>
        }
      </section>
      <p style={{ margin: 0, color: "#94a3b8", fontSize: 10, lineHeight: 1.7 }}>First phase: this cloud view is available to the Google account connected in this browser. Faculty and student permissions will be added separately after the admin cloud is working.</p>
    </div>
  );
}
