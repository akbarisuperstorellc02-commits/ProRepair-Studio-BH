import {useEffect,useMemo,useState} from "react";
import {Database,FileSearch,Plus,Search,ShieldCheck,Trash2} from "lucide-react";
type ComponentRecord={id:string;partNumber:string;marking:string;name:string;manufacturer:string;device:string;boardLocation:string;boardSide:string;matchType:string;source:string;verified:boolean;createdAt:string};
const empty={partNumber:"",marking:"",name:"",manufacturer:"",device:"",boardLocation:"",boardSide:"Top",matchType:"Exact Match",source:"",verified:false};
export default function ComponentFinderPanel({initialQuery=""}:{initialQuery?:string}){
 const [items,setItems]=useState<ComponentRecord[]>([]),[query,setQuery]=useState(initialQuery),[showForm,setShowForm]=useState(false),[form,setForm]=useState(empty),[busy,setBusy]=useState(false),[error,setError]=useState("");
 const refresh=async()=>{try{if(!window.prorepair)throw Error("کاتالوگ در نسخه دسکتاپ در دسترس است.");const data=await window.prorepair.loadWorkspace();setItems(data.components??[]);setError("");}catch(e){setError(e instanceof Error?e.message:"بارگذاری کاتالوگ ناموفق بود.");}};
 useEffect(()=>{void refresh();},[]);
 useEffect(()=>{setQuery(initialQuery);},[initialQuery]);
 const results=useMemo(()=>{const q=query.trim().toLowerCase();if(!q)return items;return items.filter(x=>[x.partNumber,x.marking,x.name,x.manufacturer,x.device,x.boardLocation,x.boardSide,x.matchType].join(" ").toLowerCase().includes(q));},[items,query]);
 const add=async()=>{if(!form.partNumber.trim()||!form.device.trim()||!form.boardLocation.trim()||!form.source.trim())return;setBusy(true);try{const saved=await window.prorepair!.addComponent({...form,partNumber:form.partNumber.trim(),device:form.device.trim(),boardLocation:form.boardLocation.trim(),source:form.source.trim()});setItems(v=>[saved,...v]);setForm(empty);setShowForm(false);setError("");}catch(e){setError(e instanceof Error?e.message:"ثبت قطعه ناموفق بود.");}finally{setBusy(false);}};
 const remove=async(id:string)=>{if(!confirm("این رکورد از کاتالوگ محلی حذف شود؟"))return;try{await window.prorepair!.removeComponent(id);setItems(v=>v.filter(x=>x.id!==id));}catch(e){setError(e instanceof Error?e.message:"حذف رکورد ناموفق بود.");}};
 return <section className="panel feature-panel">
  <div className="feature-intro"><div className="feature-icon purple"><FileSearch size={23}/></div><div><h2>کاتالوگ محلی قطعات</h2><p>جست‌وجو در قطعاتی که خودتان از منابع تعمیراتی معتبر ثبت می‌کنید؛ بدون ادعای پوشش جهانی یا سازگاری تأییدنشده.</p></div></div>
  {error&&<div className="workspace-error">{error}</div>}
  <div className="finder-search"><Search size={18}/><input value={query} onChange={e=>setQuery(e.target.value)} placeholder="شماره فنی، مارکینگ، مدل گوشی یا محل نصب..."/><button className="secondary-btn" onClick={()=>void refresh()}>تازه‌سازی</button><button className="primary-btn" onClick={()=>setShowForm(v=>!v)}><Plus size={15}/> ثبت قطعه</button></div>
  <div className="workspace-toolbar"><b>{results.length} نتیجه از {items.length} رکورد محلی</b><span>ذخیره روی همین کامپیوتر</span></div>
  {showForm&&<div className="case-form">
   <label>شماره فنی قطعه *<input value={form.partNumber} onChange={e=>setForm(v=>({...v,partNumber:e.target.value}))} placeholder="مثلاً BQ25895"/></label>
   <label>مارکینگ روی قطعه<input value={form.marking} onChange={e=>setForm(v=>({...v,marking:e.target.value}))} placeholder="کد چاپ‌شده روی IC"/></label>
   <label>نام / نقش قطعه<input value={form.name} onChange={e=>setForm(v=>({...v,name:e.target.value}))} placeholder="Charging IC"/></label>
   <label>سازنده<input value={form.manufacturer} onChange={e=>setForm(v=>({...v,manufacturer:e.target.value}))} placeholder="سازنده قطعه"/></label>
   <label>مدل دقیق گوشی *<input value={form.device} onChange={e=>setForm(v=>({...v,device:e.target.value}))} placeholder="برند و مدل دقیق"/></label>
   <label>محل نصب روی برد *<input value={form.boardLocation} onChange={e=>setForm(v=>({...v,boardLocation:e.target.value}))} placeholder="مثلاً نزدیک کانکتور باتری"/></label>
   <label>سمت برد<select value={form.boardSide} onChange={e=>setForm(v=>({...v,boardSide:e.target.value}))}><option value="Top">روی برد</option><option value="Bottom">پشت برد</option><option value="Unknown">نامشخص</option></select></label>
   <label>نوع تطبیق<select value={form.matchType} onChange={e=>setForm(v=>({...v,matchType:e.target.value}))}><option>Exact Match</option><option>Marking Match</option><option>Pin-Compatible</option><option>Functional Equivalent</option><option>Unverified</option></select></label>
   <label className="notes-field">منبع / شماره سند / لینک مرجع *<input value={form.source} onChange={e=>setForm(v=>({...v,source:e.target.value}))} placeholder="نام فایل شماتیک، دیتاشیت یا نشانی منبع"/></label>
   <label className="notes-field"><span><input type="checkbox" checked={form.verified} onChange={e=>setForm(v=>({...v,verified:e.target.checked}))}/> این رکورد را با منبع و بررسی فنی تأیید کرده‌ام</span></label>
   <div className="workspace-actions"><button className="primary-btn" disabled={busy||!form.partNumber.trim()||!form.device.trim()||!form.boardLocation.trim()||!form.source.trim()} onClick={()=>void add()}>{busy?"در حال ذخیره...":"ذخیره در کاتالوگ"}</button><button className="secondary-btn" onClick={()=>setShowForm(false)}>انصراف</button></div>
  </div>}
  {results.length===0?<div className="empty-state large"><Database size={30}/><b>{items.length===0?"کاتالوگ هنوز رکوردی ندارد":"نتیجه‌ای پیدا نشد"}</b><span>قطعات را از روی شماتیک، دیتاشیت یا منبع تعمیراتی خود ثبت کنید تا جست‌وجوی محلی قابل استفاده شود.</span><button className="primary-btn" onClick={()=>setShowForm(true)}><Plus size={15}/> ثبت اولین قطعه</button></div>:<div className="workspace-list">{results.map(x=><article className="workspace-case" key={x.id}><div className="case-head"><div><b className="mono">{x.partNumber}{x.marking?" · "+x.marking:""}</b><small>{x.name||"قطعه بدون عنوان"} · {x.manufacturer||"سازنده نامشخص"}</small></div><span className={x.verified?"status-pill verified":"status-pill pending"}>{x.verified?"تأییدشده توسط کاربر":"تأییدنشده"}</span></div><div className="case-symptom">{x.device} · {x.boardLocation} · {x.boardSide==="Top"?"روی برد":x.boardSide==="Bottom"?"پشت برد":"سمت نامشخص"}</div><p>نوع تطبیق: {x.matchType} · منبع: {x.source}</p><button className="danger-text" onClick={()=>void remove(x.id)}><Trash2 size={14}/> حذف رکورد</button></article>)}</div>}
  <div className="notice"><ShieldCheck size={16}/><span>تطبیق Marking، Pin-Compatible و Functional Equivalent صرفاً برچسب ثبت‌شده است؛ برنامه بدون بررسی Pinout، Package، ولتاژ، پروتکل و نقش مدار، جایگزینی قطعه را ایمن اعلام نمی‌کند. «تأییدشده» نیز به معنی تأیید توسط ثبت‌کننده است، نه اعتبارسنجی خودکار نرم‌افزار.</span></div>
 </section>;
}
