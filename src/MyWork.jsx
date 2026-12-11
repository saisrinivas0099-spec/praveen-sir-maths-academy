import React, { useMemo, useRef, useState } from "react";
import { Plus, CheckCircle2, Circle, Trash2, Download, ClipboardList, FileText, Video, MessageCircle, CalendarDays, Search, X } from "lucide-react";

const STORAGE_KEY = "psma_my_work_tasks_v1";
const categories = ["DPP Curation", "Test Creation", "Doubt Solving", "Video Solutions", "Planner Update", "Meeting", "Other"];
const today = () => {
  const d = new Date();
  return [d.getFullYear(), String(d.getMonth()+1).padStart(2,"0"), String(d.getDate()).padStart(2,"0")].join("-");
};
const loadTasks = () => {
  try { return JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]"); } catch { return []; }
};

export default function MyWork() {
  const [tasks, setTasks] = useState(loadTasks);
  const [title, setTitle] = useState("");
  const [category, setCategory] = useState("DPP Curation");
  const [dueDate, setDueDate] = useState(today());
  const [priority, setPriority] = useState("Medium");
  const [notes, setNotes] = useState("");
  const [filter, setFilter] = useState("All");
  const [search, setSearch] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [adminPin, setAdminPin] = useState("");
  const [cloudConnected, setCloudConnected] = useState(false);
  const [cloudStatus, setCloudStatus] = useState("Enter your existing Admin PIN to connect cloud sync.");
  const cloudQueue = useRef(Promise.resolve());

  const persist = (next) => {
    setTasks(next);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    if (cloudConnected && adminPin.trim()) {
      cloudQueue.current = cloudQueue.current
        .catch(() => {})
        .then(async () => {
          const response = await fetch("/api/my-work", {
            method: "POST",
            headers: { "Content-Type": "application/json", "x-admin-pin": adminPin },
            body: JSON.stringify({ tasks: next })
          });
          const data = await response.json();
          if (!response.ok) throw new Error(data.error || "Cloud save failed.");
          setCloudStatus("All changes saved to Supabase.");
        })
        .catch(error => setCloudStatus("Cloud save failed: " + error.message));
    }
  };

  const connectCloud = async () => {
    if (!adminPin.trim()) {
      setCloudStatus("Please enter the Admin PIN.");
      return;
    }
    setCloudStatus("Connecting to Supabase...");
    try {
      const response = await fetch("/api/my-work", {
        headers: { "x-admin-pin": adminPin },
        cache: "no-store"
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Could not connect.");
      const cloudTasks = Array.isArray(data.tasks) ? data.tasks : [];
      setTasks(cloudTasks);
      localStorage.setItem(STORAGE_KEY, JSON.stringify(cloudTasks));
      setCloudConnected(true);
      setCloudStatus("Connected. Your tasks are synced across devices.");
    } catch (error) {
      setCloudConnected(false);
      setCloudStatus(error.message || "Supabase connection failed.");
    }
  };
  const addTask = (e) => {
    e.preventDefault();
    if (!title.trim()) return;
    persist([{ id: Date.now().toString(), title: title.trim(), category, dueDate, priority, notes: notes.trim(), done: false, createdAt: new Date().toISOString() }, ...tasks]);
    setTitle(""); setNotes(""); setCategory("DPP Curation"); setPriority("Medium"); setDueDate(today()); setShowForm(false);
  };
  const toggleTask = (id) => persist(tasks.map(t => t.id === id ? { ...t, done: !t.done, completedAt: !t.done ? new Date().toISOString() : null } : t));
  const deleteTask = (id) => persist(tasks.filter(t => t.id !== id));
  const visible = useMemo(() => tasks.filter(t => {
    const matchFilter = filter === "All" || (filter === "Pending" && !t.done) || (filter === "Completed" && t.done) || (filter === "Today" && t.dueDate === today());
    const q = search.toLowerCase();
    return matchFilter && (!q || [t.title,t.category,t.notes].join(" ").toLowerCase().includes(q));
  }).sort((a,b) => (a.done-b.done) || a.dueDate.localeCompare(b.dueDate)), [tasks, filter, search]);
  const total = tasks.length, completed = tasks.filter(t=>t.done).length, pending = total-completed;
  const todayTasks = tasks.filter(t=>t.dueDate===today() && !t.done).length;
  const exportCsv = () => {
    const rows = [["Task","Category","Due date","Priority","Status","Notes"], ...tasks.map(t=>[t.title,t.category,t.dueDate,t.priority,t.done?"Completed":"Pending",t.notes])];
    const csv = rows.map(row=>row.map(v=>'"'+String(v??"").replace(/"/g,'""')+'"').join(",")).join("\\n");
    const url = URL.createObjectURL(new Blob([csv], {type:"text/csv;charset=utf-8;"}));
    const a = document.createElement("a"); a.href=url; a.download="my-work-report-"+today()+".csv"; a.click(); URL.revokeObjectURL(url);
  };
  const card = {background:"#fff",border:"1px solid #e8edf5",borderRadius:14,padding:17};
  const field = {width:"100%",padding:"11px 12px",border:"1px solid #dfe6f0",borderRadius:9,background:"#fff",fontSize:13,color:"#172554",outline:"none",marginTop:6};
  const label = {display:"block",fontSize:11,fontWeight:750,color:"#64748b"};
  const btn = {border:0,borderRadius:9,padding:"10px 14px",background:"#315ceb",color:"#fff",fontSize:12,fontWeight:800,cursor:"pointer",display:"inline-flex",alignItems:"center",gap:7};
  const icons = {"DPP Curation":FileText,"Test Creation":ClipboardList,"Doubt Solving":MessageCircle,"Video Solutions":Video,"Planner Update":CalendarDays};
  return <div style={{marginTop:22,color:"#172554"}}>
    <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",gap:12,flexWrap:"wrap",marginBottom:18}}>
      <div><h2 style={{fontSize:18,margin:0}}>My Work Tracker</h2><p style={{fontSize:12,color:"#8491a5",margin:"6px 0 0"}}>Daily tasks, deadlines and work completion in one place.</p></div>
      <div style={{display:"flex",gap:8,flexWrap:"wrap"}}>
        <button onClick={exportCsv} style={{...btn,background:"#eef3ff",color:"#315ceb"}}><Download size={15}/> Export Report</button>
        <button onClick={()=>setShowForm(!showForm)} style={btn}>{showForm?<X size={15}/>:<Plus size={15}/>} {showForm?"Close":"Add Task"}</button>
      </div>
    </div>
    <div style={{...card,marginBottom:16,display:"flex",gap:10,alignItems:"end",flexWrap:"wrap"}}>
      <label style={{...label,flex:"1 1 220px"}}>Supabase Cloud Sync · Existing Admin PIN
        <input type="password" value={adminPin} onChange={e=>{setAdminPin(e.target.value);setCloudConnected(false);}} placeholder="Enter the same PIN used in Test Series" autoComplete="current-password" style={field}/>
      </label>
      <button type="button" onClick={connectCloud} style={{...btn,background:"#0f766e"}}>Connect / Load Tasks</button>
      <div style={{width:"100%",fontSize:11,color:cloudConnected?"#16864f":"#8491a5"}}>{cloudStatus}</div>
    </div>
    <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(145px,1fr))",gap:12,marginBottom:16}}>
      {[["Total Tasks",total,"#315ceb"],["Pending",pending,"#d18b12"],["Completed",completed,"#15945a"],["Due Today",todayTasks,"#8652ce"]].map(([name,value,color])=><div key={name} style={card}><div style={{fontSize:11,color:"#8290a5"}}>{name}</div><div style={{fontSize:25,fontWeight:850,color,marginTop:7}}>{value}</div></div>)}
    </div>
    {total>0&&<div style={{...card,marginBottom:16}}><div style={{display:"flex",justifyContent:"space-between",fontSize:12,fontWeight:750}}><span>Overall progress</span><span>{Math.round(completed/total*100)}%</span></div><div style={{height:8,background:"#edf1f7",borderRadius:20,marginTop:10,overflow:"hidden"}}><div style={{height:"100%",width:(completed/total*100)+"%",background:"#15945a",borderRadius:20}}/></div></div>}
    {showForm&&<form onSubmit={addTask} style={{...card,marginBottom:16,display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(180px,1fr))",gap:13}}>
      <label style={{...label,gridColumn:"1/-1"}}>Task name *<input autoFocus value={title} onChange={e=>setTitle(e.target.value)} placeholder="e.g. Prepare 25 questions for Applications of Derivatives" style={field} required/></label>
      <label style={label}>Work category<select value={category} onChange={e=>setCategory(e.target.value)} style={field}>{categories.map(c=><option key={c}>{c}</option>)}</select></label>
      <label style={label}>Due date<input type="date" value={dueDate} onChange={e=>setDueDate(e.target.value)} style={field}/></label>
      <label style={label}>Priority<select value={priority} onChange={e=>setPriority(e.target.value)} style={field}><option>Low</option><option>Medium</option><option>High</option></select></label>
      <label style={{...label,gridColumn:"1/-1"}}>Notes (optional)<textarea value={notes} onChange={e=>setNotes(e.target.value)} rows={2} placeholder="Batch, chapter, topic, question count or details..." style={{...field,resize:"vertical"}}/></label>
      <div style={{gridColumn:"1/-1",display:"flex",justifyContent:"flex-end"}}><button type="submit" style={btn}><Plus size={15}/> Save Task</button></div>
    </form>}
    <div style={{...card,marginBottom:13,padding:12,display:"flex",gap:10,flexWrap:"wrap",alignItems:"center"}}>
      <div style={{display:"flex",alignItems:"center",gap:7,flex:"1 1 180px",border:"1px solid #e4eaf2",borderRadius:9,padding:"8px 10px",color:"#8a96a8"}}><Search size={15}/><input value={search} onChange={e=>setSearch(e.target.value)} placeholder="Search tasks..." style={{border:0,outline:0,width:"100%",fontSize:12}}/></div>
      <div style={{display:"flex",gap:5,flexWrap:"wrap"}}>{["All","Today","Pending","Completed"].map(f=><button key={f} onClick={()=>setFilter(f)} style={{border:"1px solid "+(filter===f?"#315ceb":"#e4eaf2"),background:filter===f?"#edf3ff":"#fff",color:filter===f?"#2455d6":"#64748b",borderRadius:8,padding:"8px 11px",fontSize:11,fontWeight:750,cursor:"pointer"}}>{f}</button>)}</div>
    </div>
    <div style={{display:"grid",gap:9}}>
      {visible.map(t=>{const Icon=icons[t.category]||ClipboardList;const overdue=!t.done&&t.dueDate<today();return <div key={t.id} style={{...card,padding:14,display:"flex",alignItems:"flex-start",gap:11,opacity:t.done ? 0.72 : 1}}>
        <button aria-label="Toggle task completion" onClick={()=>toggleTask(t.id)} style={{border:0,background:"transparent",padding:2,color:t.done?"#15945a":"#9aa6b7",cursor:"pointer"}}>{t.done?<CheckCircle2 size={22}/>:<Circle size={22}/>}</button>
        <div style={{flex:1,minWidth:0}}><div style={{display:"flex",gap:8,alignItems:"center",flexWrap:"wrap"}}><strong style={{fontSize:13,textDecoration:t.done?"line-through":"none",color:t.done?"#8a96a8":"#172554"}}>{t.title}</strong><span style={{fontSize:9,fontWeight:800,padding:"4px 7px",borderRadius:6,background:t.priority==="High"?"#fff0ef":t.priority==="Low"?"#f1f5f9":"#fff7e8",color:t.priority==="High"?"#d34d43":t.priority==="Low"?"#64748b":"#b7791f"}}>{t.priority}</span></div>
          <div style={{display:"flex",gap:12,flexWrap:"wrap",fontSize:10,color:"#8793a5",marginTop:7}}><span style={{display:"inline-flex",alignItems:"center",gap:4}}><Icon size={12}/>{t.category}</span><span style={{display:"inline-flex",alignItems:"center",gap:4,color:overdue?"#d34d43":"#8793a5"}}><CalendarDays size={12}/>{overdue?"Overdue · ":"Due "}{t.dueDate}</span><span>{t.done?"Completed":"Pending"}</span></div>
          {t.notes&&<p style={{fontSize:11,color:"#64748b",margin:"8px 0 0",lineHeight:1.5}}>{t.notes}</p>}
        </div>
        <button aria-label="Delete task" onClick={()=>{if(window.confirm("Delete this task?"))deleteTask(t.id)}} style={{border:0,background:"transparent",color:"#a0aabd",cursor:"pointer",padding:4}}><Trash2 size={16}/></button>
      </div>})}
      {visible.length===0&&<div style={{...card,textAlign:"center",padding:35}}><ClipboardList size={28} color="#a0aec0"/><p style={{fontSize:13,fontWeight:750,margin:"10px 0 5px"}}>{tasks.length?"No matching tasks":"Your work tracker is ready"}</p><p style={{fontSize:11,color:"#8a96a8",margin:0}}>{tasks.length?"Try another filter or add a new task.":"Add your first DPP, test, doubt-solving or video-solution task."}</p></div>}
    </div>
    <p style={{fontSize:10,color:"#9aa5b5",marginTop:14,lineHeight:1.6}}>Tasks are cached on this device and, after Admin PIN connection, saved to your private Supabase table. Connect with the same PIN on another device to load the same tasks.</p>
  </div>;
}
