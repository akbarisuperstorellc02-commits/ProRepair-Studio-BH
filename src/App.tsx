import { useEffect, useMemo, useState } from "react";
import WorkspacePanel from "./WorkspacePanel";
import ComponentFinderPanel from "./ComponentFinderPanel";
import BoardVisualPanel from "./BoardVisualPanel";
import DeviceDatabasePanel from "./DeviceDatabasePanel";
import {
  ArrowUpRight, BatteryCharging, Bell, BookOpen, Database,
  Boxes, Cable, ChevronDown, CircuitBoard, Cpu, FileSearch,
  FileText, Filter, Gauge, Globe2, HardDrive, Layers3,
  LayoutDashboard, Microscope, Moon, MoreHorizontal, PanelLeft,
  Plus, Search, Settings2, ShieldCheck, Sun, Wrench
} from "lucide-react";

type ViewKey = "overview" | "finder" | "visual" | "library" | "cases" | "devices";
const navItems: { key: ViewKey; label: string; icon: typeof LayoutDashboard }[] = [
  { key: "overview", label: "داشبورد", icon: LayoutDashboard },
  { key: "finder", label: "یابنده جهانی قطعات", icon: FileSearch },
  { key: "visual", label: "هوشمندی تصویری تعمیر", icon: Microscope },
  { key: "library", label: "کتابخانه شماتیک", icon: BookOpen },
  { key: "cases", label: "پرونده‌های تعمیر", icon: Wrench },
  { key: "devices", label: "بانک مدل‌های گوشی", icon: Database }
];

const parts = [
  { ref: "U3200", name: "Charging IC", code: "BQ25895", area: "Power / Charging", state: "نیازمند تطبیق", tone: "violet" },
  { ref: "U1501", name: "Power Management", code: "PMIC", area: "Power rail", state: "اطلاعات ناقص", tone: "blue" },
  { ref: "J4301", name: "USB Connector", code: "USB-C", area: "I/O edge", state: "نیازمند بررسی", tone: "amber" }
];

function BoardPreview() {
  return <div className="board-canvas">
    <div className="board-grid" />
    <svg className="board-svg" viewBox="0 0 620 390" role="img" aria-label="نمای شماتیک نمونه مادربرد با نقاط قطعات نمایشی">
      <defs>
        <linearGradient id="pcb" x1="0" x2="1" y1="0" y2="1"><stop stopColor="#173d3b"/><stop offset="1" stopColor="#102a31"/></linearGradient>
        <linearGradient id="chip" x1="0" x2="1"><stop stopColor="#34495a"/><stop offset="1" stopColor="#172737"/></linearGradient>
      </defs>
      <rect x="80" y="24" width="455" height="338" rx="22" fill="url(#pcb)" stroke="#39766c" strokeWidth="2"/>
      {Array.from({length:9},(_,i)=><path key={i} d={`M ${105+i*45} 44 V 342`} stroke="#4f9b84" opacity=".13" strokeWidth="1"/>)}
      {Array.from({length:7},(_,i)=><path key={i} d={`M 96 ${72+i*42} H 518`} stroke="#4f9b84" opacity=".13" strokeWidth="1"/>)}
      <rect x="220" y="110" width="170" height="145" rx="10" fill="url(#chip)" stroke="#88a6aa" strokeWidth="2"/>
      <rect x="240" y="130" width="130" height="105" rx="4" fill="#101b2a" stroke="#526e7a"/>
      <text x="305" y="178" textAnchor="middle" fill="#c9d9df" fontSize="17" fontWeight="700">SOC / CPU</text>
      <text x="305" y="198" textAnchor="middle" fill="#8da8b2" fontSize="10">DEMO BOARD AREA</text>
      <rect x="125" y="75" width="54" height="42" rx="5" fill="#263b4b" stroke="#77939c"/>
      <rect x="425" y="90" width="70" height="50" rx="5" fill="#263b4b" stroke="#77939c"/>
      <rect x="430" y="265" width="64" height="42" rx="5" fill="#263b4b" stroke="#77939c"/>
      <rect x="140" y="270" width="90" height="28" rx="5" fill="#263b4b" stroke="#77939c"/>
      <g fill="none" stroke="#76b7a3" strokeWidth="2" opacity=".7"><path d="M179 96 H205 V150 H220"/><path d="M390 160 H425 V115"/><path d="M390 225 H410 V285 H430"/><path d="M230 284 H255 V255"/></g>
      <g><circle cx="152" cy="96" r="18" fill="#8b5cf6" opacity=".22"/><circle cx="152" cy="96" r="7" fill="#b79aff" stroke="#fff" strokeWidth="1.5"/><path d="M152 78 V50 H95" stroke="#b79aff" strokeWidth="1.5" fill="none"/><text x="92" y="44" fill="#d8caff" fontSize="11" textAnchor="start">U3200 · DEMO</text></g>
      <g><circle cx="460" cy="115" r="18" fill="#38bdf8" opacity=".2"/><circle cx="460" cy="115" r="7" fill="#7dd3fc" stroke="#fff" strokeWidth="1.5"/><path d="M460 97 V63 H510" stroke="#7dd3fc" strokeWidth="1.5" fill="none"/><text x="510" y="56" fill="#c2edff" fontSize="11" textAnchor="end">U1501 · DEMO</text></g>
      <g><circle cx="460" cy="286" r="18" fill="#f59e0b" opacity=".2"/><circle cx="460" cy="286" r="7" fill="#fbbf24" stroke="#fff" strokeWidth="1.5"/><path d="M460 304 V330 H520" stroke="#fbbf24" strokeWidth="1.5" fill="none"/><text x="520" y="345" fill="#ffe2a4" fontSize="11" textAnchor="end">J4301 · DEMO</text></g>
    </svg>
    <div className="board-watermark">ILLUSTRATIVE BOARD MAP · NOT DEVICE DATA</div>
    <div className="board-legend"><span><i className="dot purple"/>Power</span><span><i className="dot blue"/>IC</span><span><i className="dot amber"/>Connector</span></div>
  </div>;
}

export default function App() {
  const [active, setActive] = useState<ViewKey>("overview");
  const [dark, setDark] = useState(true);
  const [query, setQuery] = useState("");
  const [language, setLanguage] = useState("FA");
  const [selectedPart, setSelectedPart] = useState("U3200");
  const [workspaceStats, setWorkspaceStats] = useState({cases:0,components:0,verified:0,markers:0,files:0,devices:0});
  const [workspaceReady,setWorkspaceReady] = useState(false);
  useEffect(()=>{let live=true;const refresh=async()=>{try{const w=await window.prorepair?.loadWorkspace();if(!live||!w)return;setWorkspaceStats({cases:w.cases.length,components:w.components.length,verified:w.components.filter(x=>x.verified).length,markers:w.boardMarkers.length,files:w.files.length,devices:new Set(w.components.map(x=>x.device.trim().toLowerCase()).filter(Boolean)).size});setWorkspaceReady(true);}catch{if(live)setWorkspaceReady(false);}};void refresh();const timer=window.setInterval(()=>void refresh(),15000);return()=>{live=false;window.clearInterval(timer);};},[]);
  const exportReport=async()=>{try{const w=await window.prorepair?.loadWorkspace();if(!w)throw new Error("گزارش فقط در نسخه دسکتاپ در دسترس است.");const rows=[["ProRepair Studio report",new Date().toISOString()],["Repair cases",String(w.cases.length)],["Components",String(w.components.length)],["User-verified component records",String(w.components.filter(x=>x.verified).length)],["Board markers",String(w.boardMarkers.length)],["Library files",String(w.files.length)],[],["Case ID","Title","Device","Symptom","Status","Notes"],...w.cases.map(x=>[x.id,x.title,x.device,x.symptom,x.status,x.notes]),[],["Component ID","Part number","Marking","Name","Manufacturer","Device","Board location","Board side","Match type","Source","User verified"],...w.components.map(x=>[x.id,x.partNumber,x.marking,x.name,x.manufacturer,x.device,x.boardLocation,x.boardSide,x.matchType,x.source,String(x.verified)]),[],["Board marker ID","Image file ID","Label","Kind","X percent","Y percent","Linked component ID","Notes"],...w.boardMarkers.map(x=>[x.id,x.fileId,x.label,x.kind,String(x.x),String(x.y),x.componentId,x.notes]),[],["Marker ID","Measurement type","Value","Unit","Test condition","Notes","Measured at"],...w.boardMarkers.flatMap(x=>(x.measurements??[]).map(q=>[x.id,q.kind,q.value,q.unit,q.condition,q.notes,q.measuredAt]))];const csv=rows.map(row=>row.map(v=>'"'+String(v??"").replace(/"/g,'""')+'"').join(",")).join("\\r\\n");const blob=new Blob(["\\uFEFF",csv],{type:"text/csv;charset=utf-8"});const url=URL.createObjectURL(blob);const a=document.createElement("a");a.href=url;a.download="ProRepair-Studio-Report-"+new Date().toISOString().slice(0,10)+".csv";a.click();URL.revokeObjectURL(url);}catch(e){window.alert(e instanceof Error?e.message:"ساخت گزارش ناموفق بود.");}};
  const filteredParts = useMemo(() => parts.filter(p => [p.ref,p.name,p.code,p.area].join(" ").toLowerCase().includes(query.toLowerCase())), [query]);
  const current = navItems.find(n => n.key === active)?.label ?? "داشبورد";

  return <div className={dark ? "app-shell dark" : "app-shell light"}>
    <aside className="sidebar">
      <div className="brand-lockup">
        <div className="brand-mark"><CircuitBoard size={23}/><span/></div>
        <div><div className="brand-name">ProRepair <b>Studio</b></div><div className="brand-sub">MOBILE REPAIR INTELLIGENCE</div></div>
      </div>
      <button className="workspace-select"><div className="workspace-icon"><Layers3 size={16}/></div><span><b>Repair Workspace</b><small>Local project</small></span><ChevronDown size={15}/></button>
      <div className="nav-caption">WORKSPACE</div>
      <nav>{navItems.map(item => <button key={item.key} className={active===item.key?"nav-item active":"nav-item"} onClick={()=>setActive(item.key)}><item.icon size={18}/><span>{item.label}</span>{item.key==="finder"&&<em>NEW</em>}</button>)}</nav>
      <div className="nav-caption tools-caption">TOOLS</div>
      <button className="nav-item" onClick={()=>setActive("visual")}><Cable size={18}/><span>تحلیل مسیر و نت</span></button>
      <button className="nav-item" onClick={()=>setActive("visual")}><Gauge size={18}/><span>اندازه‌گیری‌ها</span></button>
      <button className="nav-item" onClick={()=>setActive("finder")}><Boxes size={18}/><span>بانک قطعات</span></button>
      <div className="sidebar-bottom">
        <div className="storage-card"><div className="storage-head"><HardDrive size={15}/> فضای محلی <span>آماده</span></div><div className="storage-bar"><i/></div><small>{workspaceReady?`${workspaceStats.files} فایل · ${workspaceStats.components} قطعه · ${workspaceStats.cases} پرونده`:"فضای محلی در دسترس نیست"}</small></div>
        <button className="nav-item" onClick={()=>setDark(v=>!v)}><Settings2 size={18}/><span>تنظیمات نمایش / تم</span></button>
        <div className="profile-row"><div className="avatar">PR</div><div><b>Repair Technician</b><small>Local profile</small></div><MoreHorizontal size={18}/></div>
      </div>
    </aside>

    <main className="main-area">
      <header className="topbar">
        <div className="breadcrumbs"><PanelLeft size={17}/><span>Workspace</span><i>/</i><b>{current}</b></div>
        <div className="top-actions">
          <div className="global-search"><Search size={16}/><input value={query} onChange={e=>setQuery(e.target.value)} onKeyDown={e=>{if(e.key==="Enter")setActive("finder");}} placeholder="جست‌وجوی مدل، قطعه، شماره فنی..." /><kbd>Enter</kbd></div>
          <button className="icon-btn" onClick={()=>setDark(!dark)} title="تغییر تم">{dark?<Sun size={17}/>:<Moon size={17}/>}</button>
          <button className="icon-btn" onClick={()=>setLanguage(language==="FA"?"EN":language==="EN"?"AR":"FA")} title="Language"><Globe2 size={17}/><small>{language}</small></button>
          <button className="icon-btn notification"><Bell size={17}/><i/></button>
          <div className="top-avatar">BH</div>
        </div>
      </header>

      <div className="page-content">
        <div className="welcome-row">
          <div><div className="eyebrow"><span className="live-dot"/> REPAIR INTELLIGENCE PLATFORM <span className="version-chip">PREVIEW 0.1</span></div><h1>{active==="overview"?"مرکز فرمان تعمیرات":current}</h1><p>ابزارهای تخصصی تحلیل برد، شناسایی قطعات و مستندسازی تعمیرات در یک محیط کاری.</p></div>
          <div className="welcome-actions"><button className="secondary-btn" onClick={()=>void exportReport()}><FileText size={16}/> خروجی گزارش CSV</button><button className="primary-btn" onClick={()=>setActive("finder")}><Plus size={17}/> جست‌وجوی قطعه</button></div>
        </div>

        {active==="overview" && <>
          <section className="metric-grid">
            <div className="metric-card"><div className="metric-icon purple"><CircuitBoard size={19}/></div><div className="metric-label">مدل‌های دستگاه</div><div className="metric-value">{workspaceStats.devices}</div><div className="metric-foot">مدل‌های یکتای ثبت‌شده در کاتالوگ</div></div>
            <div className="metric-card"><div className="metric-icon cyan"><Cpu size={19}/></div><div className="metric-label">قطعات فهرست‌شده</div><div className="metric-value">{workspaceStats.components}</div><div className="metric-foot">رکوردهای محلی قطعات</div></div>
            <div className="metric-card"><div className="metric-icon amber"><Wrench size={19}/></div><div className="metric-label">پرونده‌های تعمیر</div><div className="metric-value">{workspaceStats.cases}</div><div className="metric-foot">پرونده‌های ذخیره‌شده</div></div>
            <div className="metric-card"><div className="metric-icon green"><ShieldCheck size={19}/></div><div className="metric-label">داده‌های تأییدشده</div><div className="metric-value">{workspaceStats.components?Math.round(workspaceStats.verified/workspaceStats.components*100):"—"}{workspaceStats.components?"٪":""}</div><div className="metric-foot">{workspaceStats.verified} رکورد علامت‌گذاری‌شده به‌عنوان تأییدشده توسط کاربر</div></div>
          </section>

          <div className="section-heading"><div><h2>نمای تصویری برد</h2><p>نقشه تعاملی محل قطعات و مسیرهای تست</p></div><button className="text-btn" onClick={()=>setActive("visual")}>باز کردن ابزار تصویری <ArrowUpRight size={15}/></button></div>
          <section className="content-grid">
            <div className="panel board-panel"><div className="panel-top"><div><h3>Board Visual Intelligence</h3><small>نمای مفهومی · داده دستگاه واقعی متصل نیست</small></div><button className="icon-btn"><MoreHorizontal size={17}/></button></div><BoardPreview/></div>
            <div className="panel hypothesis-panel"><div className="panel-top"><div><h3>احتمالات عیب‌یابی</h3><small>فرضیه‌ها بر اساس شواهد ثبت‌شده</small></div><span className="status-pill pending">در انتظار داده</span></div>
              <div className="case-banner"><div className="case-icon"><BatteryCharging size={20}/></div><div><b>سناریوی نمونه: شارژ نشدن</b><small>صرفاً برای نمایش جریان کار</small></div></div>
              {[["مسیر ورودی USB / VBUS","بازبینی اتصال و افت ولتاژ"],["مدار کنترل شارژ","بررسی تغذیه و سیگنال‌ها"],["کانکتور و فلت شارژ","بازرسی فیزیکی و پیوستگی"]].map((x,i)=><div className="hypothesis" key={x[0]}><div className="hypo-number">0{i+1}</div><div className="hypo-copy"><b>{x[0]}</b><small>{x[1]}</small></div><span className="unknown-score">بدون امتیاز</span></div>)}
              <div className="notice"><ShieldCheck size={16}/><span>تا زمانی که مدل دستگاه، اندازه‌گیری‌ها و منبع معتبر ثبت نشود، درصد احتمال نمایش داده نمی‌شود.</span></div>
            </div>
          </section>

          <div className="section-heading lower-heading"><div><h2>قطعات در کانون توجه</h2><p>داده‌های زیر فقط نمونه رابط هستند و تطبیق واقعی محسوب نمی‌شوند.</p></div><button className="text-btn" onClick={()=>setActive("finder")}>رفتن به جست‌وجوی جهانی <ArrowUpRight size={15}/></button></div>
          <section className="panel table-panel"><div className="table-toolbar"><div className="table-title"><Boxes size={17}/> فهرست نمونه قطعات</div><button className="filter-btn"><Filter size={15}/> فیلترها</button></div><div className="parts-table"><div className="table-head"><span>شناسه برد</span><span>نام قطعه</span><span>شماره / مارکینگ</span><span>بخش</span><span>وضعیت داده</span><span/></div>{parts.map(p=><button className="table-row" key={p.ref} onClick={()=>{setSelectedPart(p.ref);setActive("finder")}}><span className="ref-code">{p.ref}</span><span className="part-name"><span className={`part-icon ${p.tone}`}><Cpu size={15}/></span>{p.name}</span><span className="mono">{p.code}</span><span>{p.area}</span><span><i className="mini-dot"/> {p.state}</span><ArrowUpRight size={15}/></button>)}</div></section>
        </>}

        {active==="finder" && <ComponentFinderPanel initialQuery={query} />}
        {false && <section className="panel feature-panel"><div className="feature-intro"><div className="feature-icon purple"><FileSearch size={23}/></div><div><h2>Global Component Finder</h2><p>جست‌وجوی قطعه در مدل‌ها، برندها و Revisionهای مختلف؛ با تفکیک نوع تطبیق و منبع داده.</p></div></div><div className="finder-search"><Search size={18}/><input value={query} onChange={e=>setQuery(e.target.value)} placeholder="Part number، marking یا نام قطعه را وارد کنید..."/><button className="primary-btn">جست‌وجو</button></div><div className="match-types">{[["Exact Match","شماره فنی دقیق"],["Marking Match","کد روی بدنه"],["Pin-Compatible","سازگاری پایه‌ها"],["Functional Equivalent","جایگزین عملکردی"]].map(m=><div className="match-card" key={m[0]}><b>{m[0]}</b><small>{m[1]}</small><span className="match-tag">نوع تطبیق مستقل</span></div>)}</div><div className="section-heading"><div><h3>نتایج محلی نمونه</h3><p>هیچ نتیجه‌ای به‌عنوان سازگاری تأییدشده ثبت نشده است.</p></div></div><div className="parts-table">{filteredParts.map(p=><button className={selectedPart===p.ref?"table-row selected":"table-row"} key={p.ref} onClick={()=>setSelectedPart(p.ref)}><span className="ref-code">{p.ref}</span><span className="part-name">{p.name}</span><span className="mono">{p.code}</span><span>{p.area}</span><span className="status-pill pending">تأیید نشده</span><ArrowUpRight size={15}/></button>)}{filteredParts.length===0&&<div className="empty-state">نتیجه‌ای در نمونه‌های محلی پیدا نشد. برای جست‌وجوی جهانی باید منابع داده به برنامه متصل شوند.</div>}</div><div className="notice"><ShieldCheck size={16}/><span>شماره قطعه مشابه یا مارکینگ یکسان به‌تنهایی دلیل سازگاری یا امکان جایگزینی نیست. تطبیق نهایی به Pinout، Package، ولتاژ، پروتکل و نقش مدار نیاز دارد.</span></div></section>}

        {active==="visual" && <BoardVisualPanel />}


        {active==="library" && <WorkspacePanel mode="library" />}

        {active==="cases" && <WorkspacePanel mode="cases" />}
        {active==="devices" && <DeviceDatabasePanel initialQuery={query} />}

        <footer className="footer"><span>ProRepair Studio <b>·</b> Local-first repair workspace</span><span><i className="live-dot"/> محیط اولیه توسعه <b>·</b> داده نمایشی</span></footer>
      </div>
    </main>
  </div>;
}
