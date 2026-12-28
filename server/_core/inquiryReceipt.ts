import { createHmac, randomBytes, randomUUID } from "node:crypto";
import type { ContactFormData, ContactResult } from "../contact";

/**
 * Bounded single-process replay guard. It does not constitute persistent or
 * cross-instance idempotency, identity verification, or permission to contact.
 * A failed/uncertain attempt is held for the same interval as success.
 */
export function createInquiryReceiptGuard({ttlMs=15*60*1000,maxEntries=2048,now=Date.now}: {ttlMs?:number;maxEntries?:number;now?:()=>number}={}) {
  const key=randomBytes(32);
  const entries=new Map<string,{settledAt?:number; result:Promise<ContactResult>}>();
  function fingerprint(data: ContactFormData) {
    // The router validates the fields. Browser time is not submission identity.
    const {timestamp, receiptId, serverReceivedAt, ...details}=data;
    const canonical=Object.entries(details).filter(([,v])=>v!==undefined).sort(([a],[b])=>a.localeCompare(b));
    return createHmac("sha256",key).update(JSON.stringify(canonical)).digest("hex");
  }
  return function deliver(data: ContactFormData, send:(data:ContactFormData)=>Promise<ContactResult>): Promise<ContactResult> {
    const time=now();
    for(const [id,e] of entries) if(e.settledAt!==undefined && time-e.settledAt>=ttlMs) entries.delete(id);
    const hash=fingerprint(data);
    const existing=entries.get(hash);
    if(existing) return existing.result;
    // Never evict unresolved claims or silently retry when capacity is exhausted.
    if(entries.size>=maxEntries) return Promise.resolve({success:false});
    const receiptId=randomUUID();
    const payload={...data,receiptId,serverReceivedAt:new Date(time).toISOString()};
    const entry:{settledAt?:number; result:Promise<ContactResult>}={result:Promise.resolve().then(()=>send(payload)).then(r=>({success:r.success===true})).catch(()=>({success:false})).finally(()=>{entry.settledAt=now();})};
    entries.set(hash,entry);
    return entry.result;
  };
}
export const deliverWebsiteInquiry = createInquiryReceiptGuard();
