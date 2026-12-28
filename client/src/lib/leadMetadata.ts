/** In-memory attribution only. No new cookies, storage, pixels or fingerprinting. */
export function cleanAttributionUrl(value:string,originOnly=false):string {
  try {
    const url=new URL(value);
    return url.protocol==="http:"||url.protocol==="https:"?(url.origin+(originOnly?"":url.pathname)).slice(0,2048):"";
  } catch { return ""; }
}
export function readAttribution(href:string,referrer:string) {
  const query=(()=>{try{return new URL(href).searchParams;}catch{return new URLSearchParams();}})();
  const label=(key:string)=>(query.get(key)||"").replace(/[\u0000-\u001f\u007f\u2028\u2029]/g," ").trim().slice(0,300);
  return {page_url:cleanAttributionUrl(href),referrer:cleanAttributionUrl(referrer,true),utm_source:label("utm_source"),utm_medium:label("utm_medium"),utm_campaign:label("utm_campaign")};
}
let landing:ReturnType<typeof readAttribution>|undefined;
export function captureLandingAttribution() {
  if(typeof window!=="undefined"&&!landing) landing=readAttribution(window.location.href,document.referrer);
}
export function collectLeadMetadata() {
  if(typeof window==="undefined") return {};
  captureLandingAttribution();
  return {
    ...readAttribution(window.location.href,document.referrer),page_title:document.title.slice(0,300),
    landing_page:landing?.page_url,landing_referrer:landing?.referrer,
    landing_utm_source:landing?.utm_source,landing_utm_medium:landing?.utm_medium,landing_utm_campaign:landing?.utm_campaign,
    timestamp:new Date().toISOString(),
  };
}
