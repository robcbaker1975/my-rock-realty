import { createHmac, randomUUID } from "node:crypto";
import { lstatSync, openSync, closeSync, realpathSync } from "node:fs";
import { dirname, isAbsolute } from "node:path";
import { createRequire } from "node:module";
// Vite 5 does not recognize the newer built-in; resolve via Node itself.
const { DatabaseSync } = createRequire(import.meta.url)("node:sqlite") as typeof import("node:sqlite");
import type { ContactFormData, ContactResult } from "../contact";

type Send = (data: ContactFormData) => Promise<ContactResult>;
type Receipt = { fingerprint: string; receipt_id: string; status: "pending"|"accepted"|"accepted_review"|"held" };
const failure = (): ContactResult => ({success:false});
const DAY = 86400000;

/** Single-host durable exact-replay protection. Never use on a shared network disk.
 * Initialization is deliberately separate from runtime: missing volumes fail closed.
 * Uncertain claims are retained until separately reconciled; never auto-retry.
 */
export function createPersistentInquiryReceiptGuard(options: {
  path:string; key:string; initialize?:boolean; now?:()=>number;
  maxEntries?:number; maxRecent?:number; acceptedTtlMs?:number;
}) {
  const {path,key,initialize=false,now=Date.now,maxEntries=20000,maxRecent=120,acceptedTtlMs=DAY}=options;
  if(!isAbsolute(path) || !/^[a-f0-9]{64}$/.test(key) ||
    ![maxEntries,maxRecent,acceptedTtlMs].every(n=>Number.isSafeInteger(n)&&n>0)) throw new Error("Invalid receipt configuration");
  const parent=dirname(path);
  const directory=lstatSync(parent);
  if(!directory.isDirectory() || (directory.mode&0o077)!==0 || realpathSync(parent)!==parent) throw new Error("Receipt directory must be private and canonical");
  if(initialize) closeSync(openSync(path,"wx",0o600));
  const file=lstatSync(path);
  if(!file.isFile() || file.nlink!==1 || (file.mode&0o077)!==0 || realpathSync(path)!==path) throw new Error("Receipt file must be private and canonical");
  const hmac=(v:string)=>createHmac("sha256",Buffer.from(key,"hex")).update(v).digest("hex");
  const keyCheck=hmac("website-receipt-store-key-check-v1");
  const db=new DatabaseSync(path);
  try {
    db.exec("PRAGMA busy_timeout=2000; PRAGMA journal_mode=WAL; PRAGMA synchronous=FULL;");
    if(initialize) {
      db.exec("BEGIN IMMEDIATE; CREATE TABLE metadata(key_check TEXT NOT NULL); CREATE TABLE receipts(fingerprint TEXT PRIMARY KEY, receipt_id TEXT NOT NULL UNIQUE, status TEXT NOT NULL CHECK(status IN ('pending','accepted','accepted_review','held')), received_at INTEGER NOT NULL, settled_at INTEGER); CREATE INDEX receipt_time ON receipts(received_at);");
      db.prepare("INSERT INTO metadata VALUES(?)").run(keyCheck);
      db.exec("COMMIT");
    }
    const checked=db.prepare("SELECT key_check FROM metadata").all();
    if(checked.length!==1 || checked[0].key_check!==keyCheck) throw new Error("Receipt store key mismatch");
    db.prepare("SELECT fingerprint,receipt_id,status,received_at,settled_at FROM receipts LIMIT 0").all();
  } catch(e) {db.close();throw e;}
  function fingerprint(data:ContactFormData) {
    const {timestamp,receiptId,serverReceivedAt,receiptDurability,...details}=data;
    const canonical=Object.entries(details).filter(([,v])=>v!==undefined).sort(([a],[b])=>a<b?-1:a>b?1:0);
    return hmac("inquiry-v1:"+JSON.stringify(canonical));
  }
  const inflight=new Map<string,Promise<ContactResult>>();
  async function deliver(data:ContactFormData,send:Send):Promise<ContactResult> {
    const hash=fingerprint(data);
    const active=inflight.get(hash);
    if(active) return active;
    let receiptId:string;
    const time=now();
    try {
      db.exec("BEGIN IMMEDIATE");
      db.prepare("DELETE FROM receipts WHERE status='accepted' AND settled_at<=?").run(time-acceptedTtlMs);
      const existing=db.prepare("SELECT fingerprint,receipt_id,status FROM receipts WHERE fingerprint=?").get(hash) as Receipt|undefined;
      if(existing) {db.exec("COMMIT");return {success:existing.status==="accepted" || existing.status==="accepted_review"};}
      const total=Number(db.prepare("SELECT count(*) AS n FROM receipts").get()?.n);
      const recent=Number(db.prepare("SELECT count(*) AS n FROM receipts WHERE received_at>?").get(time-600000)?.n);
      if(!(total<maxEntries && recent<maxRecent)) {db.exec("COMMIT");return failure();}
      receiptId=randomUUID();
      db.prepare("INSERT INTO receipts VALUES(?,?,'pending',?,NULL)").run(hash,receiptId,time);
      db.exec("COMMIT");
    } catch {try {db.exec("ROLLBACK");}catch{} return failure();}
    const task=Promise.resolve().then(()=>send({...data,receiptId,serverReceivedAt:new Date(time).toISOString(),receiptDurability:"persistent"}))
      .then(r=>({accepted:r.success===true,review:r.reconciliationRequired===true}),()=>({accepted:false,review:true}))
      .then(({accepted,review})=>{
        try {
          const result=db.prepare("UPDATE receipts SET status=?,settled_at=? WHERE fingerprint=? AND receipt_id=? AND status='pending'").run(accepted?(review?"accepted_review":"accepted"):"held",now(),hash,receiptId);
          return {success:accepted && Number(result.changes)===1};
        }catch{return failure();}
      }).finally(()=>{inflight.delete(hash);});
    inflight.set(hash,task);
    return task;
  }
  return {deliver,close:()=>db.close()};
}
