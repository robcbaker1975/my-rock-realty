/** Attribution without full referrer/page query strings or URL fragments. */
export function collectLeadMetadata() {
  if (typeof window === "undefined") return {};
  const params = new URLSearchParams(window.location.search);
  const cleanUrl = (value: string) => {
    try {
      const url = new URL(value);
      return url.protocol === "http:" || url.protocol === "https:" ? (url.origin + url.pathname).slice(0,2048) : "";
    } catch { return ""; }
  };
  return {
    page_url: cleanUrl(window.location.href),
    page_title: document.title.slice(0,300),
    utm_source: (params.get("utm_source") || "").slice(0,300),
    utm_medium: (params.get("utm_medium") || "").slice(0,300),
    utm_campaign: (params.get("utm_campaign") || "").slice(0,300),
    referrer: cleanUrl(document.referrer),
    timestamp: new Date().toISOString(),
  };
}
