import { afterEach, describe, expect, it, vi } from "vitest";
import { mkdtempSync, rmSync, chmodSync, readFileSync, statSync, existsSync, renameSync, mkdirSync, readdirSync, copyFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { createPersistentInquiryReceiptGuard as guard, inspectPersistentInquiryStore, listPersistentInquiryHolds, backupPersistentInquiryStore } from "./_core/persistentInquiryReceipt";
import { deliverWebsiteInquiry } from "./_core/inquiryReceipt";
const data={name:"Synthetic Test",email:"qa@example.invalid",interests:[]};
const dirs:string[]=[];
const open:Array<ReturnType<typeof guard>>=[];
const key="ab".repeat(32);
function setup(extra:Partial<Parameters<typeof guard>[0]>={}) {
  const dir=mkdtempSync(join(tmpdir(),"myrock-receipt-"));dirs.push(dir);
  const options={path:join(dir,"receipt.sqlite"),key,...extra};
  const g=guard({...options,initialize:true});open.push(g);
  return {options,g,dir};
}
function reopen(options:Parameters<typeof guard>[0]) {const g=guard(options);open.push(g);return g;}
function close(g:ReturnType<typeof guard>){g.close();open.splice(open.indexOf(g),1);}
afterEach(()=>{for(const g of open.splice(0))g.close();for(const dir of dirs.splice(0))rmSync(dir,{recursive:true,force:true});vi.unstubAllEnvs();});
describe("isolated durable website receipt claims",()=>{
  it("persists accepted exact replays across connections and restarts",async()=>{
    const {options,g}=setup();const other=reopen(options);
    const send=vi.fn(async()=>({success:true}));
    expect(await g.deliver({...data,timestamp:"one"},send)).toEqual({success:true});
    expect(await other.deliver({...data,timestamp:"two"},send)).toEqual({success:true});
    close(g);close(other);const newGuard=reopen(options);
    expect(await newGuard.deliver(data,send)).toEqual({success:true});
    expect(send).toHaveBeenCalledOnce();
    expect(send).toHaveBeenCalledWith(expect.objectContaining({receiptDurability:"persistent",receiptId:expect.any(String)}));
  });
  it("claims before delivery, holds another connection, and coalesces locally",async()=>{
    const {options,g}=setup();const other=reopen(options);
    let resolve!:(value:{success:boolean})=>void;
    const send=vi.fn(()=>new Promise<{success:boolean}>(r=>{resolve=r;}));
    const first=g.deliver(data,send), duplicate=g.deliver(data,send);
    expect(await other.deliver(data,send)).toEqual({success:false});
    resolve({success:true});expect(await first).toEqual({success:true});
    expect(await duplicate).toEqual({success:true});expect(send).toHaveBeenCalledOnce();
  });
  it("never retries an unresolved pending receipt after an interrupted process",async()=>{
    const {options,g}=setup();let resolve!:(value:{success:boolean})=>void;
    const send=vi.fn(()=>new Promise<{success:boolean}>(r=>{resolve=r;}));
    const pending=g.deliver(data,send);await Promise.resolve();close(g);
    const reopened=reopen(options);
    expect(await reopened.deliver(data,send)).toEqual({success:false});
    resolve({success:true});expect(await pending).toEqual({success:false});
    expect(await reopened.deliver(data,send)).toEqual({success:false});
    expect(send).toHaveBeenCalledOnce();
  });
  it("retains failed and uncertain claims even after accepted receipt expiry",async()=>{
    let now=1000;const {options,g}=setup({now:()=>now,acceptedTtlMs:100});
    const send=vi.fn().mockRejectedValue(new Error("synthetic"));
    expect(await g.deliver(data,send)).toEqual({success:false});
    close(g);now+=1000000;const reopened=reopen(options);
    expect(await reopened.deliver(data,send)).toEqual({success:false});expect(send).toHaveBeenCalledOnce();
  });
  it("retains acknowledged intake with a partial provider write without replay after expiry",async()=>{
    let now=1000;const {options,g}=setup({now:()=>now,acceptedTtlMs:100});
    const send=vi.fn(async()=>({success:true,reconciliationRequired:true}));
    expect(await g.deliver(data,send)).toEqual({success:true});
    close(g);now+=1000000;const reopened=reopen(options);
    expect(await reopened.deliver(data,send)).toEqual({success:true});
    expect(send).toHaveBeenCalledOnce();
  });
  it("permits distinct intent and expires only accepted receipts",async()=>{
    let now=1000;const {g}=setup({now:()=>now,acceptedTtlMs:600000});const send=vi.fn(async()=>({success:true}));
    await g.deliver(data,send);await g.deliver({...data,message:"new intent"},send);
    now+=599999;await g.deliver(data,send);expect(send).toHaveBeenCalledTimes(2);
    now++;await g.deliver(data,send);expect(send).toHaveBeenCalledTimes(3);
  });
  it("fails closed at capacity and during global rolling admission limit",async()=>{
    const {g}=setup({maxEntries:1});const {g:rate}=setup({maxRecent:1});
    const send=vi.fn(async()=>({success:true}));
    for(const store of [g,rate]) {
      await store.deliver(data,send);
      expect(await store.deliver({...data,email:"second@example.invalid"},send)).toEqual({success:false});
      expect(await store.deliver(data,send)).toEqual({success:true});
    }
    expect(send).toHaveBeenCalledTimes(2);
  });
  it("refuses missing files, unsafe permissions, reinitialization and changed HMAC keys",()=>{
    const {options,g,dir}=setup();close(g);
    expect(()=>guard({...options,path:join(dir,"missing.sqlite")})).toThrow();
    expect(()=>guard({...options,key:"cd".repeat(32)})).toThrow();
    expect(()=>guard({...options,initialize:true})).toThrow();
    chmodSync(options.path,0o644);expect(()=>guard(options)).toThrow();
  });
  it("does not store raw contact values on disk",async()=>{
    const {options,g}=setup();await g.deliver({...data,message:"synthetic-secret-body"},async()=>({success:true}));close(g);
    const file=readFileSync(options.path).toString("utf8");
    expect(file).not.toContain(data.email);expect(file).not.toContain(data.name);expect(file).not.toContain("synthetic-secret-body");
  });
  it("limits normalized contact identifiers across new payloads and connections without blocking exact replay",async()=>{
    let now=1000;const {options,g}=setup({maxPerContact:1,now:()=>now});const other=reopen(options);
    const d={...data,phone:"+1 (303) 555-0100"};
    const send=vi.fn(async()=>({success:true}));
    expect(await g.deliver(d,send)).toEqual({success:true});
    expect(await other.deliver({...d,email:"QA@EXAMPLE.INVALID",message:"changed"},send)).toEqual({success:false});
    expect(await other.deliver({...d,email:"second@example.invalid",phone:"3035550100"},send)).toEqual({success:false});
    expect(await other.deliver(d,send)).toEqual({success:true});expect(send).toHaveBeenCalledTimes(1);
    now+=600000;expect(await other.deliver({...d,message:"new"},send)).toEqual({success:true});
  });
  it("uses read-only integrity inspection and creates an exclusive native backup of live WAL state",async()=>{
    const {options,g,dir}=setup();
    await g.deliver(data,async()=>({success:true}));
    await g.deliver({...data,message:"uncertain"},async()=>({success:true,reconciliationRequired:true}));
    await g.deliver({...data,message:"failed"},async()=>({success:false}));
    const report=inspectPersistentInquiryStore(options.path,options.key);
    expect(report.counts).toEqual({accepted:1,accepted_review:1,held:1,pending:0});
    const holds=listPersistentInquiryHolds(options.path,options.key);
    expect(holds.map(h=>h.status).sort()).toEqual(["accepted_review","held"]);
    expect(JSON.stringify(holds)).not.toContain("fingerprint");
    const dest=join(dir,"backup.sqlite");
    expect(await backupPersistentInquiryStore(options.path,options.key,dest)).toEqual(report);
    expect(statSync(dest).mode&0o077).toBe(0);
    expect(inspectPersistentInquiryStore(dest,options.key)).toEqual(report);
    await expect(backupPersistentInquiryStore(options.path,options.key,dest)).rejects.toThrow();
    expect(inspectPersistentInquiryStore(dest,options.key)).toEqual(report);
    const restored=reopen({...options,path:dest});const send=vi.fn(async()=>({success:true}));
    expect(await restored.deliver({...data,message:"uncertain"},send)).toEqual({success:true});
    expect(await restored.deliver({...data,message:"failed"},send)).toEqual({success:false});expect(send).not.toHaveBeenCalled();
    const bad=join(dir,"bad.sqlite");await expect(backupPersistentInquiryStore(options.path,"cd".repeat(32),bad)).rejects.toThrow();expect(existsSync(bad)).toBe(false);
  });
  it("does not fall back to memory when configured storage is unavailable",async()=>{
    vi.stubEnv("WEBSITE_RECEIPT_MODE","durable");vi.stubEnv("WEBSITE_RECEIPT_DB_PATH","");vi.stubEnv("WEBSITE_RECEIPT_HMAC_KEY","");
    const send=vi.fn(async()=>({success:true}));
    expect(await deliverWebsiteInquiry(data,send)).toEqual({success:false});expect(send).not.toHaveBeenCalled();
  });
  it("holds cached replays and new deliveries when the original receipt directory disappears",async()=>{
    const {g,dir}=setup();const send=vi.fn(async()=>({success:true}));
    expect(await g.deliver(data,send)).toEqual({success:true});
    const moved=dir+".moved";dirs.push(moved);renameSync(dir,moved);
    expect(await g.deliver(data,send)).toEqual({success:false});
    expect(await g.deliver({...data,message:"new synthetic intent"},send)).toEqual({success:false});
    renameSync(moved,dir);
    expect(await g.deliver(data,send)).toEqual({success:false});
    expect(send).toHaveBeenCalledOnce();
  });
  it("rejects a valid same-key replacement store rather than using a detached connection",async()=>{
    const {options,g,dir}=setup();const send=vi.fn(async()=>({success:true}));
    const moved=dir+".moved";dirs.push(moved);renameSync(dir,moved);mkdirSync(dir,{mode:0o700});
    const replacement=guard({...options,initialize:true});open.push(replacement);
    expect(await g.deliver(data,send)).toEqual({success:false});
    expect(send).not.toHaveBeenCalled();
    expect(inspectPersistentInquiryStore(options.path,options.key).counts.pending).toBe(0);
  });
  it("does not dispatch after the claimed receipt pathname disappears",async()=>{
    const {options,g,dir}=setup();const send=vi.fn(async()=>({success:true}));
    const pending=g.deliver(data,send);const moved=dir+".moved";dirs.push(moved);renameSync(dir,moved);
    expect(await pending).toEqual({success:false});expect(send).not.toHaveBeenCalled();
    renameSync(moved,dir);
    expect(inspectPersistentInquiryStore(options.path,options.key).counts.pending).toBe(1);
    expect(await g.deliver(data,send)).toEqual({success:false});
  });
  it("holds a pending receipt if the pathname disappears during a provider operation",async()=>{
    const {options,g,dir}=setup();let resolve!:(value:{success:boolean})=>void;
    const send=vi.fn(()=>new Promise<{success:boolean}>(r=>{resolve=r;}));
    const pending=g.deliver(data,send);await Promise.resolve();expect(send).toHaveBeenCalledOnce();
    const moved=dir+".moved";dirs.push(moved);renameSync(dir,moved);
    expect(await g.deliver(data,send)).toEqual({success:false});
    resolve({success:true});expect(await pending).toEqual({success:false});
    renameSync(moved,dir);
    expect(inspectPersistentInquiryStore(options.path,options.key).counts.pending).toBe(1);
    const reopened=reopen(options);expect(await reopened.deliver(data,send)).toEqual({success:false});
    expect(send).toHaveBeenCalledOnce();
  });
  it("refuses to publish a verified backup when its source pathname disappears",async()=>{
    const {options,g,dir}=setup();await g.deliver(data,async()=>({success:true}));
    const out=mkdtempSync(join(tmpdir(),"myrock-backup-destination-"));dirs.push(out);
    const dest=join(out,"backup.sqlite");const operation=backupPersistentInquiryStore(options.path,options.key,dest);
    const moved=dir+".moved";dirs.push(moved);renameSync(dir,moved);
    await expect(operation).rejects.toThrow();expect(existsSync(dest)).toBe(false);
  });
  it.each(["destination","staging","file","permission"] as const)("refuses substituted backup %s and preserves uncertain staging",async(kind)=>{
    const {options,g}=setup();const stale=setup();close(stale.g);
    const send=vi.fn(async()=>({success:true}));
    await g.deliver(data,send);
    expect(inspectPersistentInquiryStore(options.path,options.key).counts.accepted).toBe(1);
    const out=mkdtempSync(join(tmpdir(),"myrock-backup-destination-"));dirs.push(out);
    const dest=join(out,"backup.sqlite"),operation=backupPersistentInquiryStore(options.path,options.key,dest);
    const stage=readdirSync(out).find(n=>n.startsWith(".receipt-backup-"))!;
    expect(stage).toBeTruthy();
    const stageDir=join(out,stage),temp=join(stageDir,"copy.sqlite"),moved=out+".moved";dirs.push(moved);
    if(kind==="destination"){renameSync(out,moved);mkdirSync(out,{mode:0o700});mkdirSync(stageDir,{mode:0o700});}
    if(kind==="staging"){renameSync(stageDir,moved);mkdirSync(stageDir,{mode:0o700});}
    if(kind==="file")renameSync(temp,moved);
    if(kind==="permission")chmodSync(out,0o755);
    else {copyFileSync(stale.options.path,temp);chmodSync(temp,0o600);}
    await expect(operation).rejects.toThrow();
    expect(existsSync(dest)).toBe(false);
    expect(existsSync(stageDir)).toBe(true);
    if(kind!=="permission")expect(inspectPersistentInquiryStore(temp,options.key).counts.accepted).toBe(0);
    expect(send).toHaveBeenCalledOnce();
  });
});
