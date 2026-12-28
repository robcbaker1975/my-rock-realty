/**
 * Held, create-only website CRM capture. Existing contacts, notes, suppression,
 * pipelines, assignments and automation are never mutated by this adapter.
 */
import type { ContactFormData } from "../contact";
import { escapeLeadHtml, formatLeadEvidence } from "./leadEvidence";
import { classifyWebsiteInquiry } from "../../shared/websiteInquiry";
const CONTACT_VERSION="v4";
const NOTE_VERSION="2021-07-28";
const EXPECTED_ORIGIN="https://services.leadconnectorhq.com";
export type GHLDiag =
  | { status: "skipped"|"review"; reason: string }
  | { status: "success"; contactId: string }
  | { status: "partial"; contactId: string; reason: string }
  | { status: "failed"; httpStatus: number }
  | { status: "error"; reason: string };
function validId(value: unknown): value is string {
  return typeof value==="string" && /^[A-Za-z0-9_-]{1,128}$/.test(value);
}
function normalizePhone(value?:string):string|undefined {
  const raw=value?.trim();
  if(!raw)return undefined;
  if(!/^\+?[0-9() .-]+$/.test(raw))return undefined;
  const digits=raw.replace(/\D/g,"");
  if(raw.startsWith("+"))return /^[1-9]\d{7,14}$/.test(digits)?"+"+digits:undefined;
  if(digits.length===10)return "+1"+digits;
  if(digits.length===11&&digits.startsWith("1"))return "+"+digits;
  return undefined;
}
export async function sendToGHL(data: ContactFormData): Promise<GHLDiag> {
  if(process.env.GHL_WEBSITE_CAPTURE_APPROVED!=="true")return {status:"skipped",reason:"Website CRM capture is held pending approval"};
  if(data.receiptDurability!=="persistent" || !/^[a-f0-9]{8}-[a-f0-9]{4}-4[a-f0-9]{3}-[89ab][a-f0-9]{3}-[a-f0-9]{12}$/.test(data.receiptId||"") || process.env.WEBSITE_RECEIPT_MODE!=="durable")return {status:"skipped",reason:"Durable server receipt required"};
  if(process.env.GHL_WEBSITE_AUTOMATION_ISOLATION_APPROVED!=="true" || process.env.GHL_WEBSITE_CREATE_ONLY_VERIFIED!=="true" || classifyWebsiteInquiry(data.form_type,data.type)==="unknown_review")return {status:"skipped",reason:"CRM isolation, create-only duplicate protection or category not approved"};
  // New dedicated sub-account token only; never reuse the legacy general/agency credential.
  const apiBaseUrl=(process.env.GHL_API_BASE_URL||"").replace(/\/$/,"");
  const apiKey=process.env.GHL_WEBSITE_SUBACCOUNT_TOKEN||"";
  const locationId=process.env.GHL_LOCATION_ID||"";
  const noteUserId=process.env.GHL_WEBSITE_NOTE_USER_ID||"";
  if(apiBaseUrl!==EXPECTED_ORIGIN || !apiKey || !validId(locationId) || locationId!==process.env.GHL_WEBSITE_APPROVED_LOCATION_ID || !validId(noteUserId))return {status:"skipped",reason:"Approved CRM configuration is incomplete"};
  const email=data.email.trim().toLowerCase();
  const phone=normalizePhone(data.phone);
  if(data.phone?.trim()&&!phone)return {status:"review",reason:"Submitted phone cannot be normalized safely"};
  const noteBody=escapeLeadHtml(formatLeadEvidence(data)).replace(/\n/g,"<br>");
  if(noteBody.length>60000)return {status:"review",reason:"Inquiry evidence exceeds safe provider note size"};
  const request=(url:string,version:string,body?:unknown)=>fetch(url,{
    method:body===undefined?"GET":"POST",
    headers:{Accept:"application/json","Content-Type":"application/json",Authorization:`Bearer ${apiKey}`,Version:version},
    ...(body!==undefined?{body:JSON.stringify(body)}:{}),redirect:"error",signal:AbortSignal.timeout(10000),
  });
  // The v4 exact lookup requires one identifier at a time and checks a supplied
  // location against sub-account token scope. Any match or uncertain lookup
  // routes to broker review; never attach to, merge or modify an existing record.
  try{
    for(const [field,value] of [["email",email],...(phone?[["phone",phone]]:[])]){
      const url=new URL(apiBaseUrl+"/contacts/lookup");
      url.searchParams.set("locationId",locationId);
      url.searchParams.set(field,value);
      url.searchParams.set("limit","1");
      const res=await request(url.toString(),CONTACT_VERSION);
      if(!res.ok)return {status:"review",reason:"Exact contact lookup unavailable"};
      const result=await res.json() as {contacts?:unknown;nextCursor?:unknown};
      if(!Array.isArray(result.contacts)||result.contacts.length>0 || (result.nextCursor!==undefined && result.nextCursor!==null))return {status:"review",reason:"Existing or ambiguous contact requires manual identity review"};
    }
  }catch{return {status:"review",reason:"Exact contact lookup unconfirmed"};}
  const [firstName,...parts]=data.name.trim().split(/\s+/);
  // Duplicate-disabled settings for BOTH identifiers and one-writer isolation
  // must be confirmed in native QA. v4 sub-account creation omits locationId;
  // preceding exact lookup included it to confirm token scope.
  const payload={firstName,...(parts.length?{lastName:parts.join(" ")}:{}),email,...(phone?{phone}:{}),dnd:true};
  let contactId:string;
  try{
    const res=await request(apiBaseUrl+"/contacts",CONTACT_VERSION,payload);
    if(!res.ok)return {status:"failed",httpStatus:res.status};
    const result=await res.json() as {contact?:{id?:unknown;locationId?:unknown;email?:unknown;phone?:unknown;dnd?:unknown}};
    const c=result.contact;
    if(!c || !validId(c.id) || c.locationId!==locationId)return {status:"error",reason:"Contact acknowledgement or location unconfirmed"};
    contactId=c.id;
    if(c.dnd!==true || typeof c.email!=="string" || c.email.trim().toLowerCase()!==email || (phone&&(typeof c.phone!=="string"||normalizePhone(c.phone)!==phone)))return {status:"partial",contactId,reason:"New contact identity or outreach suppression unconfirmed"};
  }catch{return {status:"error",reason:"Create outcome unconfirmed — no automatic retry"};}
  // A new contact is deliberately DND-held pending independent review: this is
  // not evidence that a consumer opted out. Never clear or alter existing DND.
  try{
    const url=new URL(apiBaseUrl+"/notes/");
    url.searchParams.set("locationId",locationId);
    const res=await request(url.toString(),NOTE_VERSION,{
      body:noteBody,title:"Website inquiry — manual review",
      relations:[{objectKey:"contact",recordId:contactId}],userId:noteUserId,
    });
    if(!res.ok)return {status:"partial",contactId,reason:"Note acknowledgement failed — review required"};
    const result=await res.json() as {note?:{id?:unknown;relations?:unknown;userId?:unknown}};
    const n=result.note;
    if(!n || !validId(n.id) || !Array.isArray(n.relations) || n.relations.length!==1 || n.relations[0]?.objectKey!=="contact" || n.relations[0]?.recordId!==contactId || n.userId!==noteUserId)return {status:"partial",contactId,reason:"Note identity, author or relation unconfirmed"};
    return {status:"success",contactId};
  }catch{return {status:"partial",contactId,reason:"Note outcome unconfirmed — no automatic retry"};}
}
