export {};
type CaseRecord={id:string;title:string;device:string;symptom:string;status:string;notes:string;createdAt:string;updatedAt:string};
type LibraryRecord={id:string;name:string;storedName:string;size:number;type:string;addedAt:string;category:string};
declare global { interface Window { prorepair?: { loadWorkspace:()=>Promise<{cases:CaseRecord[];files:LibraryRecord[]}>; saveCases:(cases:CaseRecord[])=>Promise<CaseRecord[]>; importFiles:()=>Promise<LibraryRecord[]>; openFile:(id:string)=>Promise<boolean>; removeFile:(id:string)=>Promise<boolean> } } }
