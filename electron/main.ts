import { app, BrowserWindow, dialog, ipcMain, shell } from "electron";
import path from "node:path";
import fs from "node:fs/promises";
import { constants } from "node:fs";
import { randomUUID } from "node:crypto";
const isDev = !app.isPackaged;
type CaseRecord = { id:string; title:string; device:string; symptom:string; status:string; notes:string; createdAt:string; updatedAt:string };
type LibraryRecord = { id:string; name:string; storedName:string; size:number; type:string; addedAt:string; category:string };
type ComponentRecord = { id:string; partNumber:string; marking:string; name:string; manufacturer:string; device:string; boardLocation:string; boardSide:string; matchType:string; source:string; verified:boolean; createdAt:string };
type Store = { cases:CaseRecord[]; files:LibraryRecord[]; components:ComponentRecord[] };
const root=()=>path.join(app.getPath("userData"),"workspace");
const library=()=>path.join(root(),"library");
const manifest=()=>path.join(root(),"workspace.json");
async function load():Promise<Store>{ await fs.mkdir(library(),{recursive:true}); try { const v=JSON.parse(await fs.readFile(manifest(),"utf8")); return {cases:Array.isArray(v.cases)?v.cases:[],files:Array.isArray(v.files)?v.files:[],components:Array.isArray(v.components)?v.components:[]}; } catch { return {cases:[],files:[],components:[]}; } }
async function save(v:Store){ await fs.mkdir(library(),{recursive:true}); const tmp=manifest()+".tmp"; await fs.writeFile(tmp,JSON.stringify(v,null,2),"utf8"); await fs.rename(tmp,manifest()); }
function register(){ 
 ipcMain.handle("workspace:load",()=>load());
 ipcMain.handle("components:add",async(_e,input:Omit<ComponentRecord,"id"|"createdAt">)=>{const fields=["partNumber","marking","name","manufacturer","device","boardLocation","boardSide","matchType","source"];if(!input||fields.some(k=>typeof (input as Record<string,unknown>)[k]!=="string")||typeof input.verified!=="boolean")throw Error("Invalid component record");if(!input.partNumber.trim()||!input.device.trim()||!input.boardLocation.trim()||!input.source.trim())throw Error("شماره قطعه، مدل دستگاه، محل نصب و منبع الزامی است.");const s=await load();const item:ComponentRecord={...input,id:randomUUID(),createdAt:new Date().toISOString()};s.components.unshift(item);await save(s);return item;});
 ipcMain.handle("components:remove",async(_e,id:string)=>{const s=await load();const before=s.components.length;s.components=s.components.filter(x=>x.id!==id);if(s.components.length===before)return false;await save(s);return true;});
 ipcMain.handle("workspace:save-cases",async(_e,cases:CaseRecord[])=>{if(!Array.isArray(cases))throw Error("Invalid case list");const s=await load();s.cases=cases;await save(s);return s.cases;});
 ipcMain.handle("workspace:import",async()=>{const d=await dialog.showOpenDialog({title:"Import repair resources",properties:["openFile","multiSelections"]});if(d.canceled)return [];const s=await load();const added:LibraryRecord[]=[];for(const src of d.filePaths){const st=await fs.stat(src);if(!st.isFile())continue;const id=randomUUID(),name=path.basename(src),storedName=id+path.extname(name).toLowerCase();await fs.copyFile(src,path.join(library(),storedName),constants.COPYFILE_EXCL);const f={id,name,storedName,size:st.size,type:path.extname(name).slice(1).toUpperCase()||"FILE",addedAt:new Date().toISOString(),category:"Unsorted"};s.files.unshift(f);added.push(f);}await save(s);return added;});
 ipcMain.handle("workspace:open",async(_e,id:string)=>{const s=await load(),f=s.files.find(x=>x.id===id);if(!f)throw Error("File not found");const err=await shell.openPath(path.join(library(),f.storedName));if(err)throw Error(err);return true;});
 ipcMain.handle("workspace:remove",async(_e,id:string)=>{const s=await load(),i=s.files.findIndex(x=>x.id===id);if(i<0)return false;const [f]=s.files.splice(i,1);await fs.rm(path.join(library(),f.storedName),{force:true});await save(s);return true;});
}
function createWindow(){const w=new BrowserWindow({width:1540,height:960,minWidth:1120,minHeight:720,backgroundColor:"#0b1020",title:"ProRepair Studio",show:false,webPreferences:{preload:path.join(__dirname,"preload.js"),contextIsolation:true,nodeIntegration:false,sandbox:true}});w.once("ready-to-show",()=>w.show());if(isDev){void w.loadURL("http://127.0.0.1:5173");w.webContents.openDevTools({mode:"detach"});}else void w.loadFile(path.join(__dirname,"../dist/index.html"));}
app.whenReady().then(()=>{register();createWindow();app.on("activate",()=>{if(BrowserWindow.getAllWindows().length===0)createWindow();});});
app.on("window-all-closed",()=>{if(process.platform!=="darwin")app.quit();});
