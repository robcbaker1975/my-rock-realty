import { createHmac, randomUUID } from "node:crypto";
import { lstatSync, openSync, closeSync, realpathSync, mkdtempSync, linkSync, rmSync, fsyncSync } from "node:fs";
import { dirname, isAbsolute, join } from "node:path";
import { createRequire } from "node:module";
// Vite 5 does not recognize the newer built-in; resolve via Node itself.
const { DatabaseSync, backup } = createRequire(import.meta.url)("node:sqlite") as typeof import("node:sqlite");
import type { ContactFormData, ContactResult } from "../contact";

type Send = (data: ContactFormData) => Promise<ContactResult>;
type Receipt = { fingerprint: string; receipt_id: string; status: "pending"|"accepted"|"accepted_review"|"held" };
const failure = (): ContactResult => ({success:false});
const DAY = 86400000;
const SCHEMA_VERSION=2;
function privateDirectory(path:string){
  if(!isAbsolute(path))throw new Error("Receipt path must be absolute");
  const parent=dirname(path), directory=lstatSync(parent);
  if(!directory.isDirectory() || (directory.mode&0o077)!==0 || realpathSync(parent)!==parent || (process.getuid && directory.uid!==process.getuid())) throw new Error("Receipt directory must be private, owned and canonical");
  return parent;
}
function privateFile(path:string){
  privateDirectory(path);
  const file=lstatSync(path);
  if(!file.isFile() || file.nlink!==1 || (file.mode&0o077)!==0 || realpathSync(path)!==path || (process.getuid && file.uid!==process.getuid())) throw new Error("Receipt file must be private, owned and canonical");
}
// A cached SQLite handle can survive a renamed/unmounted/replaced pathname.
// Check the exact private directory and file identity before using that handle.
// This observes path changes; it is not a mount reservation or an external durable hold.
function pathnameIdentity(path:string){
  privateFile(path);
  const directory=lstatSync(dirname(path),{bigint:true}), file=lstatSync(path,{bigint:true});
  if(!directory.isDirectory() || !file.isFile() || file.nlink!==BigInt(1) ||
    (directory.mode&BigInt(0o077))!==BigInt(0) || (file.mode&BigInt(0o077))!==BigInt(0) ||
    (process.getuid && (directory.uid!==BigInt(process.getuid()) || file.uid!==BigInt(process.getuid())))) throw new Error("Receipt pathname identity unavailable");
  return {directoryDev:directory.dev,directoryIno:directory.ino,fileDev:file.dev,fileIno:file.ino};
}
type PathnameIdentity=ReturnType<typeof pathnameIdentity>;
function samePathname(path:string,expected:PathnameIdentity){
  const actual=pathnameIdentity(path);
  return actual.directoryDev===expected.directoryDev && actual.directoryIno===expected.directoryIno &&
    actual.fileDev===expected.fileDev && actual.fileIno===expected.fileIno;
}
function receiptHasher(key:string){
  if(!/^[a-f0-9]{64}$/.test(key))throw new Error("Invalid receipt configuration");
  return (v:string)=>createHmac("sha256",Buffer.from(key,"hex")).update(v).digest("hex");
}
function validateStore(db:InstanceType<typeof DatabaseSync>,key:string){
  const checked=db.prepare("SELECT key_check FROM metadata").all();
  if(checked.length!==1 || checked[0].key_check!==receiptHasher(key)("website-receipt-store-key-check-v1")) throw new Error("Receipt store key mismatch");
  if(Number(db.prepare("PRAGMA user_version").get()?.user_version)!==SCHEMA_VERSION) throw new Error("Receipt schema version mismatch");
  db.prepare("SELECT fingerprint,receipt_id,status,received_at,settled_at,email_key,phone_key FROM receipts LIMIT 0").all();
}
function inspectDb(db:InstanceType<typeof DatabaseSync>) {
  const integrity=db.prepare("PRAGMA quick_check").all();
  if(integrity.length!==1 || integrity[0].quick_check!=="ok")throw new Error("Receipt integrity check failed");
  const counts={pending:0,accepted:0,accepted_review:0,held:0};
  for(const row of db.prepare("SELECT status,count(*) AS n FROM receipts GROUP BY status").all()) {
    const status=String(row.status);if(!Object.prototype.hasOwnProperty.call(counts,status))throw new Error("Unknown receipt status");
    counts[status as keyof typeof counts]=Number(row.n);
  }
  return {schemaVersion:SCHEMA_VERSION,counts,oldestUnresolvedAt:db.prepare("SELECT min(received_at) AS n FROM receipts WHERE status <> 'accepted'").get()?.n??null};
}
function openVerifiedReadOnly(path:string,key:string){
  const identity=pathnameIdentity(path),db=new DatabaseSync(path,{readOnly:true});
  try{db.exec("PRAGMA busy_timeout=2000; PRAGMA query_only=ON;");validateStore(db,key);if(!samePathname(path,identity))throw new Error("Receipt pathname changed");return {db,identity};}catch(e){db.close();throw e;}
}
export function inspectPersistentInquiryStore(path:string,key:string){const {db,identity}=openVerifiedReadOnly(path,key);try{const report=inspectDb(db);if(!samePathname(path,identity))throw new Error("Receipt pathname changed");return report;}finally{db.close();}}
/** Restricted operator-only read; returns receipt IDs but no fingerprints, email or phone keys. */
export function listPersistentInquiryHolds(path:string,key:string,limit=100){
  if(!Number.isSafeInteger(limit)||limit<1||limit>200)throw new Error("Invalid held receipt limit");
  const {db,identity}=openVerifiedReadOnly(path,key);
  try{const result=db.prepare("SELECT receipt_id,status,received_at,settled_at FROM receipts WHERE status <> 'accepted' ORDER BY received_at,receipt_id LIMIT ?").all(limit);if(!samePathname(path,identity))throw new Error("Receipt pathname changed");return result;}
  finally{db.close();}
}
// Destination and staging identities must remain the same across the async backup.
// A same-key, valid but stale replacement is not a backup of this operation.
function backupDirectoryIdentity(path:string){
  const parent=privateDirectory(path), directory=lstatSync(parent,{bigint:true});
  if(!directory.isDirectory() || (directory.mode&BigInt(0o077))!==BigInt(0) ||
    (process.getuid && directory.uid!==BigInt(process.getuid())))throw new Error("Backup directory identity unavailable");
  return {directoryDev:directory.dev,directoryIno:directory.ino};
}
function sameBackupDirectory(path:string,expected:ReturnType<typeof backupDirectoryIdentity>){
  try{
    const actual=backupDirectoryIdentity(path);
    return actual.directoryDev===expected.directoryDev && actual.directoryIno===expected.directoryIno;
  }catch{return false;}
}
function sameBackupFile(path:string,expected:PathnameIdentity){
  try{
    const file=lstatSync(path,{bigint:true});
    return file.isFile() && (file.nlink===BigInt(1)||file.nlink===BigInt(2)) &&
      (file.mode&BigInt(0o077))===BigInt(0) &&
      (!process.getuid || file.uid===BigInt(process.getuid())) &&
      file.dev===expected.fileDev && file.ino===expected.fileIno && realpathSync(path)===path;
  }catch{return false;}
}
/** Native online backup, staged privately and atomically published with no overwrite.
 * Never restores or activates a store; a restored copy is a reconciliation hold.
 */
export async function backupPersistentInquiryStore(path:string,key:string,destination:string){
  const parent=privateDirectory(destination),destinationIdentity=backupDirectoryIdentity(destination),{db,identity}=openVerifiedReadOnly(path,key);
  let dir:string|undefined,temp:string|undefined,stagingIdentity:PathnameIdentity|undefined;
  let publicationVerified=false;
  function destinationCurrent(){
    return sameBackupDirectory(destination,destinationIdentity);
  }
  function stagingDirectoryCurrent(){
    return !!temp && !!stagingIdentity && sameBackupDirectory(temp,stagingIdentity);
  }
  function checkStaging(){
    if(!destinationCurrent() || !temp || !stagingIdentity || !samePathname(temp,stagingIdentity))throw new Error("Backup destination or staging pathname changed");
  }
  try {
    if(!destinationCurrent())throw new Error("Backup destination pathname changed");
    dir=mkdtempSync(join(parent,".receipt-backup-"));
    temp=join(dir,"copy.sqlite");closeSync(openSync(temp,"wx",0o600));
    stagingIdentity=pathnameIdentity(temp);
    checkStaging();
    await backup(db,temp);
    checkStaging();
    const report=inspectPersistentInquiryStore(temp,key);
    const fd=openSync(temp,"r");try{fsyncSync(fd);}finally{closeSync(fd);}
    if(!samePathname(path,identity))throw new Error("Receipt pathname changed");
    checkStaging();
    linkSync(temp,destination);
    const parentFd=openSync(parent,"r");try{fsyncSync(parentFd);}finally{closeSync(parentFd);}
    // A published artifact may exist if a final check fails; do not delete or call it verified.
    if(!samePathname(path,identity))throw new Error("Receipt pathname changed");
    if(!destinationCurrent() || !stagingDirectoryCurrent() || !sameBackupFile(temp,stagingIdentity) ||
      !sameBackupFile(destination,stagingIdentity))throw new Error("Backup destination or staging pathname changed");
    publicationVerified=true;
    return report;
  }finally{
    db.close();
    // Never recursively remove a replacement directory or a substitute staged file.
    // A detached or uncertain staging artifact needs separate operator reconciliation.
    if(dir && temp && stagingIdentity && destinationCurrent() && stagingDirectoryCurrent() &&
      sameBackupFile(temp,stagingIdentity))rmSync(dir,{recursive:true,force:true});
    else if(publicationVerified)throw new Error("Backup staging cleanup identity uncertain");
    if(publicationVerified && (!destinationCurrent() || !stagingIdentity ||
      !sameBackupFile(destination,stagingIdentity)))throw new Error("Backup publication identity uncertain");
  }
}

/** Single-host durable exact-replay protection. Never use on a shared network disk.
 * Initialization is deliberately separate from runtime: missing volumes fail closed.
 * Uncertain claims are retained until separately reconciled; never auto-retry.
 */
export function createPersistentInquiryReceiptGuard(options: {
  path:string; key:string; initialize?:boolean; now?:()=>number;
  maxEntries?:number; maxRecent?:number; maxPerContact?:number; acceptedTtlMs?:number;
}) {
  const {path,key,initialize=false,now=Date.now,maxEntries=20000,maxRecent=120,maxPerContact=6,acceptedTtlMs=DAY}=options;
  if(!isAbsolute(path) || !/^[a-f0-9]{64}$/.test(key) ||
    ![maxEntries,maxRecent,maxPerContact,acceptedTtlMs].every(n=>Number.isSafeInteger(n)&&n>0)) throw new Error("Invalid receipt configuration");
  privateDirectory(path);
  if(initialize) closeSync(openSync(path,"wx",0o600));
  const identity=pathnameIdentity(path);
  let identityHeld=false;
  function identityCurrent(){
    if(identityHeld)return false;
    try{if(samePathname(path,identity))return true;}catch{/* fail closed */}
    identityHeld=true; // No automatic rearm even if the original pathname reappears.
    return false;
  }
  const hmac=receiptHasher(key);
  const keyCheck=hmac("website-receipt-store-key-check-v1");
  const db=new DatabaseSync(path);
  try {
    db.exec("PRAGMA busy_timeout=2000; PRAGMA journal_mode=WAL; PRAGMA synchronous=FULL;");
    if(initialize) {
      db.exec("BEGIN IMMEDIATE; CREATE TABLE metadata(key_check TEXT NOT NULL); CREATE TABLE receipts(fingerprint TEXT PRIMARY KEY, receipt_id TEXT NOT NULL UNIQUE, status TEXT NOT NULL CHECK(status IN ('pending','accepted','accepted_review','held')), received_at INTEGER NOT NULL, settled_at INTEGER,email_key TEXT NOT NULL,phone_key TEXT); CREATE INDEX receipt_time ON receipts(received_at); CREATE INDEX receipt_email_time ON receipts(email_key,received_at); CREATE INDEX receipt_phone_time ON receipts(phone_key,received_at); PRAGMA user_version=2;");
      db.prepare("INSERT INTO metadata VALUES(?)").run(keyCheck);
      db.exec("COMMIT");
    }
    validateStore(db,key);
    if(!identityCurrent())throw new Error("Receipt pathname changed");
  } catch(e) {db.close();throw e;}
  function fingerprint(data:ContactFormData) {
    const {timestamp,receiptId,serverReceivedAt,receiptDurability,...details}=data;
    const canonical=Object.entries(details).filter(([,v])=>v!==undefined).sort(([a],[b])=>a<b?-1:a>b?1:0);
    return hmac("inquiry-v1:"+JSON.stringify(canonical));
  }
  const inflight=new Map<string,Promise<ContactResult>>();
  async function deliver(data:ContactFormData,send:Send):Promise<ContactResult> {
    if(!identityCurrent())return failure();
    const hash=fingerprint(data);
    const active=inflight.get(hash);
    if(active) return active;
    let receiptId:string;
    const time=now();
    const emailKey=hmac("contact-email-v1:"+data.email.trim().toLowerCase());
    const rawDigits=(data.phone||"").replace(/\D/g,"");
    const digits=rawDigits.length===11 && rawDigits.startsWith("1")?rawDigits.slice(1):rawDigits;
    const phoneKey=digits.length>=7&&digits.length<=15?hmac("contact-phone-v1:"+digits):null;
    try {
      db.exec("BEGIN IMMEDIATE");
      db.prepare("DELETE FROM receipts WHERE status='accepted' AND settled_at<=? AND received_at<=?").run(time-acceptedTtlMs,time-600000);
      const existing=db.prepare("SELECT fingerprint,receipt_id,status FROM receipts WHERE fingerprint=?").get(hash) as Receipt|undefined;
      if(existing) {db.exec("COMMIT");return {success:identityCurrent() && (existing.status==="accepted" || existing.status==="accepted_review")};}
      const total=Number(db.prepare("SELECT count(*) AS n FROM receipts").get()?.n);
      const recent=Number(db.prepare("SELECT count(*) AS n FROM receipts WHERE received_at>?").get(time-600000)?.n);
      const emailCount=Number(db.prepare("SELECT count(*) AS n FROM receipts WHERE email_key=? AND received_at>?").get(emailKey,time-600000)?.n);
      const phoneCount=phoneKey?Number(db.prepare("SELECT count(*) AS n FROM receipts WHERE phone_key=? AND received_at>?").get(phoneKey,time-600000)?.n):0;
      if(!(total<maxEntries && recent<maxRecent && emailCount<maxPerContact && phoneCount<maxPerContact)) {db.exec("COMMIT");return failure();}
      receiptId=randomUUID();
      db.prepare("INSERT INTO receipts(fingerprint,receipt_id,status,received_at,settled_at,email_key,phone_key) VALUES(?,?,'pending',?,NULL,?,?)").run(hash,receiptId,time,emailKey,phoneKey);
      db.exec("COMMIT");
    } catch {try {db.exec("ROLLBACK");}catch{} return failure();}
    const task=Promise.resolve().then(()=>{
      // The pending claim may already exist. Never dispatch via an invalidated handle.
      if(!identityCurrent())return failure();
      return send({...data,receiptId,serverReceivedAt:new Date(time).toISOString(),receiptDurability:"persistent"});
    })
      .then(r=>({accepted:r.success===true,review:r.reconciliationRequired===true}),()=>({accepted:false,review:true}))
      .then(({accepted,review})=>{
        try {
          // A provider may have accepted already. Leave pending on the old store,
          // and report unconfirmed rather than settling against a detached handle.
          if(!identityCurrent())return failure();
          const result=db.prepare("UPDATE receipts SET status=?,settled_at=? WHERE fingerprint=? AND receipt_id=? AND status='pending'").run(accepted?(review?"accepted_review":"accepted"):"held",now(),hash,receiptId);
          return {success:identityCurrent() && accepted && Number(result.changes)===1};
        }catch{return failure();}
      }).finally(()=>{inflight.delete(hash);});
    inflight.set(hash,task);
    return task;
  }
  return {deliver,close:()=>db.close()};
}
