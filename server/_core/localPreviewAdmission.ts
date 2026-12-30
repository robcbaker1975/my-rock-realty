/** Local QA guard only. Do not use as authentication or enable previews on a
 * public production service. This deliberately rejects proxy headers. */
type LocalPreviewRequest = {
  remoteAddress?: string;
  host?: string;
  rawHeaders: readonly string[];
  originalUrl: string;
  headers: Readonly<Record<string, unknown>>;
};

function admitDirectLocalRequest(flag: unknown, request: LocalPreviewRequest): boolean {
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
  return true;
}

export function allowLocalPreview(
  flag: unknown, kind: "agent" | "portal", request: LocalPreviewRequest
): boolean {
  if (!admitDirectLocalRequest(flag, request)) return false;
  return kind==="portal" ? /^\/__portal-preview\/?$/.test(request.originalUrl)
    : kind==="agent" && /^\/__agent-preview\/[a-z0-9-]+\/?$/.test(request.originalUrl);
}


// These are existing public image assets, not a preview route or private data.
// Only direct, explicitly enabled local agent preview GET/HEAD requests can
// skip the canonical HTTPS redirect for these exact fixture image paths.
const localAgentFixtureImages = new Set([
  "/media/denver-aerial.jpg",
  "/logo-light.png",
  "/colorado-mountain-road-hero.webp",
]);
export function allowLocalPreviewImage(
  flag: unknown, method: string, request: LocalPreviewRequest
): boolean {
  return (method === "GET" || method === "HEAD")
    && localAgentFixtureImages.has(request.originalUrl)
    && admitDirectLocalRequest(flag, request);
}
