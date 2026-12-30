/** Local QA guard only. Do not use as authentication or enable previews on a
 * public production service. This deliberately rejects proxy headers. */
type LocalPreviewRequest = {
  remoteAddress?: string;
  host?: string;
  rawHeaders: readonly string[];
  originalUrl: string;
  headers: Readonly<Record<string, unknown>>;
};

export function allowLocalPreview(
  flag: unknown, kind: "agent" | "portal", request: LocalPreviewRequest
): boolean {
  if (flag !== "1" || !["127.0.0.1","::1","::ffff:127.0.0.1"].includes(request.remoteAddress ?? "")) return false;
  const host=request.host ?? "";
  const match=/^(?:127\.0\.0\.1|localhost)(?::([0-9]{1,5}))?$/.exec(host);
  if (!match || (match[1] !== undefined && (Number(match[1]) < 1 || Number(match[1]) > 65535))) return false;
  if (request.rawHeaders.length % 2 !== 0) return false;
  const rawHeaderNames=request.rawHeaders.filter((_,index)=>index%2===0).map(x=>x.toLowerCase());
  if(rawHeaderNames.filter(x=>x==="host").length!==1)return false;
  const names=[...Object.keys(request.headers).map(x=>x.toLowerCase()),...rawHeaderNames];
  if(names.some(k=>k==="forwarded"||k.startsWith("x-forwarded-")||k==="x-real-ip"||k==="cf-connecting-ip"))return false;
  if(request.headers["sec-fetch-site"]==="cross-site")return false;
  return kind==="portal" ? /^\/__portal-preview\/?$/.test(request.originalUrl)
    : kind==="agent" && /^\/__agent-preview\/[a-z0-9-]+\/?$/.test(request.originalUrl);
}
