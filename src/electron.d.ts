export {};
type CaseRecord={id:string;title:string;device:string;symptom:string;status:string;notes:string;createdAt:string;updatedAt:string};
type LibraryRecord={id:string;name:string;storedName:string;size:number;type:string;addedAt:string;category:string};
type ComponentRecord={id:string;partNumber:string;marking:string;name:string;manufacturer:string;device:string;boardLocation:string;boardSide:string;matchType:string;source:string;verified:boolean;createdAt:string};
declare global { interface Window { prorepair?: { loadWorkspace:()=>Promise<{cases:CaseRecord[];files:LibraryRecord[];components:ComponentRecord[]}>; saveCases:(cases:CaseRecord[])=>Promise<CaseRecord[]>; importFiles:()=>Promise<LibraryRecord[]>; openFile:(id:string)=>Promise<boolean>; removeFile:(id:string)=>Promise<boolean>; addComponent:(input:Omit<ComponentRecord,"id"|"createdAt">)=>Promise<ComponentRecord>; removeComponent:(id:string)=>Promise<boolean> } } }
