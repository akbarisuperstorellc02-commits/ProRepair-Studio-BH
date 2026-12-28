import { useMemo, useState } from "react";
import {
  Activity, ArrowDownRight, ArrowUpRight, BatteryCharging, Bell, BookOpen,
  Boxes, Cable, CheckCircle2, ChevronDown, CircuitBoard, Cpu, FileSearch,
  FileText, Filter, Gauge, Globe2, HardDrive, Image as ImageIcon, Layers3,
  LayoutDashboard, LifeBuoy, Microscope, Moon, MoreHorizontal, PanelLeft,
  Plus, Search, Settings2, ShieldCheck, Sun, Wrench, Zap
} from "lucide-react";

type ViewKey = "overview" | "finder" | "visual" | "library" | "cases";
const navItems: { key: ViewKey; label: string; icon: typeof LayoutDashboard }[] = [
  { key: "overview", label: "داشبورد", icon: LayoutDashboard },
  { key: "finder", label: "یابنده جهانی قطعات", icon: FileSearch },
  { key: "visual", label: "هوشمندی تصویری تعمیر", icon: Microscope },
  { key: "library", label: "کتابخانه شماتیک", icon: BookOpen },
  { key: "cases", label: "پرونده‌های تعمیر", icon: Wrench }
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
      <button className="nav-item"><Cable size={18}/><span>تحلیل مسیر و نت</span></button>
      <button className="nav-item"><Gauge size={18}/><span>اندازه‌گیری‌ها</span></button>
      <button className="nav-item"><Boxes size={18}/><span>بانک قطعات</span></button>
      <div className="sidebar-bottom">
        <div className="storage-card"><div className="storage-head"><HardDrive size={15}/> فضای محلی <span>آماده</span></div><div className="storage-bar"><i/></div><small>پایگاه داده هنوز راه‌اندازی نشده است</small></div>
        <button className="nav-item"><Settings2 size={18}/><span>تنظیمات</span></button>
        <div className="profile-row"><div className="avatar">PR</div><div><b>Repair Technician</b><small>Local profile</small></div><MoreHorizontal size={18}/></div>
      </div>
    </aside>

    <main className="main-area">
      <header className="topbar">
        <div className="breadcrumbs"><PanelLeft size={17}/><span>Workspace</span><i>/</i><b>{current}</b></div>
        <div className="top-actions">
          <div className="global-search"><Search size={16}/><input value={query} onChange={e=>setQuery(e.target.value)} placeholder="جست‌وجوی مدل، قطعه، شماره فنی..." /><kbd>⌘ K</kbd></div>
          <button className="icon-btn" onClick={()=>setDark(!dark)} title="تغییر تم">{dark?<Sun size={17}/>:<Moon size={17}/>}</button>
          <button className="icon-btn" onClick={()=>setLanguage(language==="FA"?"EN":language==="EN"?"AR":"FA")} title="Language"><Globe2 size={17}/><small>{language}</small></button>
          <button className="icon-btn notification"><Bell size={17}/><i/></button>
          <div className="top-avatar">BH</div>
        </div>
      </header>

      <div className="page-content">
        <div className="welcome-row">
          <div><div className="eyebrow"><span className="live-dot"/> REPAIR INTELLIGENCE PLATFORM <span className="version-chip">PREVIEW 0.1</span></div><h1>{active==="overview"?"مرکز فرمان تعمیرات":current}</h1><p>ابزارهای تخصصی تحلیل برد، شناسایی قطعات و مستندسازی تعمیرات در یک محیط کاری.</p></div>
          <div className="welcome-actions"><button className="secondary-btn"><FileText size={16}/> گزارش‌ها</button><button className="primary-btn" onClick={()=>setActive("finder")}><Plus size={17}/> جست‌وجوی قطعه</button></div>
        </div>

        {active==="overview" && <>
          <section className="metric-grid">
            <div className="metric-card"><div className="metric-icon purple"><CircuitBoard size={19}/></div><div className="metric-label">مدل‌های دستگاه</div><div className="metric-value">—</div><div className="metric-foot">پس از ورود داده نمایش داده می‌شود</div></div>
            <div className="metric-card"><div className="metric-icon cyan"><Cpu size={19}/></div><div className="metric-label">قطعات فهرست‌شده</div><div className="metric-value">—</div><div className="metric-foot">بانک قطعات هنوز خالی است</div></div>
            <div className="metric-card"><div className="metric-icon amber"><Wrench size={19}/></div><div className="metric-label">پرونده‌های تعمیر</div><div className="metric-value">۰</div><div className="metric-foot">هنوز پرونده‌ای ثبت نشده</div></div>
            <div className="metric-card"><div className="metric-icon green"><ShieldCheck size={19}/></div><div className="metric-label">داده‌های تأییدشده</div><div className="metric-value">۰٪</div><div className="metric-foot">در انتظار منابع معتبر</div></div>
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

        {active==="finder" && <section className="panel feature-panel"><div className="feature-intro"><div className="feature-icon purple"><FileSearch size={23}/></div><div><h2>Global Component Finder</h2><p>جست‌وجوی قطعه در مدل‌ها، برندها و Revisionهای مختلف؛ با تفکیک نوع تطبیق و منبع داده.</p></div></div><div className="finder-search"><Search size={18}/><input value={query} onChange={e=>setQuery(e.target.value)} placeholder="Part number، marking یا نام قطعه را وارد کنید..."/><button className="primary-btn">جست‌وجو</button></div><div className="match-types">{[["Exact Match","شماره فنی دقیق"],["Marking Match","کد روی بدنه"],["Pin-Compatible","سازگاری پایه‌ها"],["Functional Equivalent","جایگزین عملکردی"]].map((m,i)=><div className="match-card" key={m[0]}><b>{m[0]}</b><small>{m[1]}</small><span className="match-tag">نوع تطبیق مستقل</span></div>)}</div><div className="section-heading"><div><h3>نتایج محلی نمونه</h3><p>هیچ نتیجه‌ای به‌عنوان سازگاری تأییدشده ثبت نشده است.</p></div></div><div className="parts-table">{filteredParts.map(p=><button className={selectedPart===p.ref?"table-row selected":"table-row"} key={p.ref} onClick={()=>setSelectedPart(p.ref)}><span className="ref-code">{p.ref}</span><span className="part-name">{p.name}</span><span className="mono">{p.code}</span><span>{p.area}</span><span className="status-pill pending">تأیید نشده</span><ArrowUpRight size={15}/></button>)}{filteredParts.length===0&&<div className="empty-state">نتیجه‌ای در نمونه‌های محلی پیدا نشد. برای جست‌وجوی جهانی باید منابع داده به برنامه متصل شوند.</div>}</div><div className="notice"><ShieldCheck size={16}/><span>شماره قطعه مشابه یا مارکینگ یکسان به‌تنهایی دلیل سازگاری یا امکان جایگزینی نیست. تطبیق نهایی به Pinout، Package، ولتاژ، پروتکل و نقش مدار نیاز دارد.</span></div></section>}

        {active==="visual" && <section className="content-grid visual-workspace"><div className="panel board-panel"><div className="panel-top"><div><h3>Visual Repair Intelligence</h3><small>تصویر برد، محل قطعه و لایه‌های عیب‌یابی</small></div><button className="secondary-btn"><ImageIcon size={15}/> افزودن تصویر برد</button></div><BoardPreview/><div className="layer-controls"><span>لایه‌های نمایشی</span><label><input type="checkbox" defaultChecked/> قطعات</label><label><input type="checkbox" defaultChecked/> مسیرها</label><label><input type="checkbox"/> نقاط اندازه‌گیری</label><label><input type="checkbox"/> نواحی مشکوک</label></div></div><div className="panel"><div className="panel-top"><div><h3>تحلیل تصویری و فرضیه‌ها</h3><small>نیازمند مدل و شواهد واقعی</small></div></div><div className="empty-visual"><div className="empty-visual-icon"><Microscope size={26}/></div><b>هنوز تصویر دستگاهی بارگذاری نشده است</b><p>پس از انتخاب مدل و افزودن عکس واقعی برد، می‌توان محل قطعات را نشانه‌گذاری و فرضیه‌های عیب را به شواهد و نتایج تست پیوند داد.</p><button className="secondary-btn"><Plus size={15}/> افزودن تصویر</button></div><div className="evidence-list"><b>شرایط محاسبه احتمال</b><span><CheckCircle2 size={15}/> اندازه‌گیری با شرایط تست مشخص</span><span><CheckCircle2 size={15}/> سوابق تعمیر تأییدشده</span><span><CheckCircle2 size={15}/> منبع و Revision برد</span><span><CheckCircle2 size={15}/> نتیجه تست برای هر فرضیه</span></div></div></section>}

        {active==="library" && <section className="panel feature-panel"><div className="feature-intro"><div className="feature-icon cyan"><BookOpen size={23}/></div><div><h2>کتابخانه شماتیک و Boardview</h2><p>مدیریت فایل‌های PDF، شماتیک و Boardview با اتصال به مدل و Revision دقیق.</p></div></div><div className="empty-state large"><FileText size={28}/><b>کتابخانه هنوز خالی است</b><span>فایل‌های دارای مجوز را اضافه کنید؛ فایل‌ها با مدل و Revision دستگاه دسته‌بندی خواهند شد.</span><button className="primary-btn"><Plus size={16}/> افزودن فایل</button></div></section>}

        {active==="cases" && <section className="panel feature-panel"><div className="feature-intro"><div className="feature-icon amber"><Wrench size={23}/></div><div><h2>پرونده‌های تعمیر</h2><p>ثبت عیب، شرایط تست، اندازه‌گیری‌ها، قطعات تعویض‌شده و نتیجه نهایی.</p></div></div><div className="empty-state large"><Activity size={28}/><b>هنوز پرونده‌ای ثبت نشده است</b><span>پرونده‌های تعمیر بعداً به موتور احتمالات و دانش قطعات کمک می‌کنند.</span><button className="primary-btn"><Plus size={16}/> پرونده جدید</button></div></section>}

        <footer className="footer"><span>ProRepair Studio <b>·</b> Local-first repair workspace</span><span><i className="live-dot"/> محیط اولیه توسعه <b>·</b> داده نمایشی</span></footer>
      </div>
    </main>
  </div>;
}
