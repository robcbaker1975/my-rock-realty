import "dotenv/config";
import express from "express";
import { createServer } from "http";
import net from "net";
import { createExpressMiddleware } from "@trpc/server/adapters/express";
import { registerOAuthRoutes } from "./oauth";
import { appRouter } from "../routers";
import { createContext } from "./context";
import { serveStatic, setupVite } from "./vite";
import { createWebsitePostAdmission } from "./websitePostAdmission";
import { bindWebsiteResponseDrain, createWebsiteShutdown, websiteInquiryLifecycle, websiteProcessHealth } from "./websiteInquiryLifecycle";
import { getPreviewProfile, renderAgentWebsitePreview, PREVIEW_CSP } from "../agentWebsitePreview";
import { renderAgentPortal, AGENT_PORTAL_CSP } from "../agentPortal";
import { allowLocalPreview, allowLocalPreviewImage } from "./localPreviewAdmission";

function isPortAvailable(port: number): Promise<boolean> {
  return new Promise(resolve => {
    const server = net.createServer();
    server.listen(port, () => {
      server.close(() => resolve(true));
    });
    server.on("error", () => resolve(false));
  });
}

async function findAvailablePort(startPort: number = 3000): Promise<number> {
  for (let port = startPort; port < startPort + 20; port++) {
    if (await isPortAvailable(port)) {
      return port;
    }
  }
  throw new Error(`No available port found starting from ${startPort}`);
}

async function startServer() {
  const app = express();
  const server = createServer(app);
  // Production only. Reviewed candidate; deploy only after native platform cutoff acceptance.
  // No forced success, provider retry, or forced process exit on a drain hold.
  if (process.env.NODE_ENV === "production") {
    bindWebsiteResponseDrain(server, websiteInquiryLifecycle);
    const shutdown = createWebsiteShutdown(server, websiteInquiryLifecycle, 20000);
    let signalled = false;
    const onSignal = () => {
      if (signalled) return;
      signalled = true;
      void shutdown().then(result => {
        console.log("[Website] Shutdown:", result, "active:", websiteInquiryLifecycle.status().active);
        if (result !== "DRAINED") process.exitCode = 1;
      }, () => { console.error("[Website] Shutdown unverified"); process.exitCode = 1; });
    };
    // Registered before intake starts; duplicate signals must not restart shutdown.
    process.on("SIGTERM", onSignal);
    process.on("SIGINT", onSignal);
  }



  // ── Security headers ────────────────────────────────────────────────────────
  // Remove Express fingerprint
  app.disable("x-powered-by");

  // Baseline security headers (applied to every response)
  app.use((_req, res, next) => {
    res.setHeader("X-Content-Type-Options", "nosniff");
    res.setHeader("X-Frame-Options", "SAMEORIGIN");
    res.setHeader("Referrer-Policy", "strict-origin-when-cross-origin");
    res.setHeader("Permissions-Policy", "geolocation=(), microphone=(), camera=()");

    // HSTS — only for HTTPS traffic (Render/Cloudflare sets X-Forwarded-Proto)
    const proto = _req.headers["x-forwarded-proto"] || _req.protocol;
    if (proto === "https") {
      res.setHeader("Strict-Transport-Security", "max-age=31536000; includeSubDomains");
    }

    // Evidence-based Content Security Policy
    // 'unsafe-inline' in script-src is required by Buying Buddy's inline init block
    // (var MBB = {...} in index.html line 13-15). Cannot be removed without breaking BB.
    // 'unsafe-inline' in style-src is required by Buying Buddy widget inline styles.
    const csp = [
      "default-src 'self'",
      // Self + Buying Buddy (mbb2.com, d2w6u17ngtanmy CloudFront)
      // 'unsafe-inline' required: Buying Buddy inline init script in index.html
      "script-src 'self' 'unsafe-inline' https://www.mbb2.com https://d2w6u17ngtanmy.cloudfront.net https://basemap.mbb2.com https://cdn.jsdelivr.net",
      // Self + Google Fonts CSS
      // 'unsafe-inline' required: Buying Buddy widget injects inline styles at runtime
      "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com https://s3.amazonaws.com https://d2olf7uq5h0r9a.cloudfront.net/widget-themes/ https://d2w6u17ngtanmy.cloudfront.net https://basemap.mbb2.com",
      // Self + Google Fonts files + Buying Buddy widget fonts (s3.amazonaws.com, d2w6u17ngtanmy CloudFront)
      "font-src 'self' https://fonts.gstatic.com https://s3.amazonaws.com https://d2w6u17ngtanmy.cloudfront.net",
      // Self + CDN-hosted images (favicon, og:image) + Buying Buddy listing images
      "img-src 'self' data: https://d2xsxph8kpxj0f.cloudfront.net https://d2w6u17ngtanmy.cloudfront.net https://www.mbb2.com https://photos.sparkplatform.com https://cdn.photos.sparkplatform.com https://*.sparkplatform.com https://*.amazonaws.com https://*.cartocdn.com https://d2jdjs2y9vy4n2.cloudfront.net https://dngu9c9cm21ua.cloudfront.net https://basemap.mbb2.com https://www.leadsandcontacts.com https://s3.amazonaws.com/bluefiregroup/ https://s3.amazonaws.com/lacstorage.leadsandcontacts.com/ https://s3.us-east-1.amazonaws.com/lacstorage.leadsandcontacts.com/",
      // Self + tRPC/API calls + Buying Buddy data endpoints
      "connect-src 'self' https://www.mbb2.com https://d2w6u17ngtanmy.cloudfront.net https://basemap.mbb2.com",
      // Account-specific Buying Buddy map worker requirement (not arbitrary worker hosts).
      "worker-src 'self' blob:",
      // Vendor-listed optional frame hosts remain held pending integration/privacy review.
      // Direct embedded forms remain held; use the reviewed website intake.
      "frame-src 'none'",
      // Prevent this page from being framed by other origins
      "frame-ancestors 'self'",
      "base-uri 'self'",
      "form-action 'self'",
    ].join("; ");
    res.setHeader("Content-Security-Policy", csp);

    next();
  });
  // ── End security headers ─────────────────────────────────────────────────────

  // This is an intentionally unlisted public-by-link recruiting page, not a private login.
  // Apply before SPA fallback, including non-JavaScript crawlers.
  app.use((req,res,next)=>{
    if (/^\/(for-colorado-agents|idx-test|listing-results|listing-details)\/?$/i.test(req.path)) res.setHeader("X-Robots-Tag","noindex, nofollow, noarchive");
    next();
  });

  // Reserved, local-only synthetic website previews. Do not load the brokerage
  // SPA shell (which contains real provider scripts) for this namespace.
  app.all(/^\/__agent-preview(?:\/.*)?$/, (req, res) => {
    res.setHeader("Cache-Control", "no-store");
    res.setHeader("X-Robots-Tag", "noindex, nofollow, noarchive");
    res.setHeader("Content-Security-Policy", PREVIEW_CSP);
    if (!allowLocalPreview(process.env.AGENT_WEBSITE_PREVIEW, "agent", {
      remoteAddress: req.socket.remoteAddress, host: req.get("host"), rawHeaders: req.rawHeaders,
      originalUrl: req.originalUrl, headers: req.headers,
    })) {
      res.status(404).type("text").send("Not found");
      return;
    }
    const slug = req.path.match(/^\/__agent-preview\/([a-z0-9-]+)\/?$/)?.[1];
    const profile = slug ? getPreviewProfile(slug) : undefined;
    if (!profile) { res.status(404).type("text").send("Not found"); return; }
    if (req.method !== "GET" && req.method !== "HEAD") {
      res.setHeader("Allow", "GET, HEAD");
      res.status(405).type("text").send("Preview cannot accept submissions");
      return;
    }
    res.status(200).type("html").send(renderAgentWebsitePreview(profile));
  });


  // Local-only, offline sign-in gateway preview. No real account URL or auth
  // connection is configured; no portal hostname routing or publication.
  app.all(/^\/__portal-preview(?:\/.*)?$/, (req, res) => {
    res.setHeader("Cache-Control", "no-store");
    res.setHeader("X-Robots-Tag", "noindex, nofollow, noarchive");
    res.setHeader("Content-Security-Policy", AGENT_PORTAL_CSP);
    res.setHeader("X-Frame-Options", "DENY");
    res.setHeader("Referrer-Policy", "no-referrer");
    if (!allowLocalPreview(process.env.AGENT_PORTAL_PREVIEW, "portal", {
      remoteAddress: req.socket.remoteAddress, host: req.get("host"), rawHeaders: req.rawHeaders,
      originalUrl: req.originalUrl, headers: req.headers,
    })) {
      res.status(404).type("text").send("Not found"); return;
    }
    if (req.method !== "GET" && req.method !== "HEAD") {
      res.setHeader("Allow", "GET, HEAD");
      res.status(405).type("text").send("Preview cannot accept submissions"); return;
    }
    res.status(200).type("html").send(renderAgentPortal());
  });

  // This route reports web-process availability only, not safe lead delivery or backups.
  // Keep private provider, receipt and monitoring details out of the public response.
  app.all("/api/website-health", (req, res) => websiteProcessHealth(req, res, websiteInquiryLifecycle));

  const postAdmission=createWebsitePostAdmission();
  // Public tRPC forms need bounded JSON only. No active file-upload route.
  // Block unsolicited cross-site browser submissions; this is not a bot or rate limiter.
  app.use("/api/trpc", (req,res,next)=>{
    if(req.method==="POST") {
      res.setHeader("Cache-Control","no-store");
      const origin=req.get("origin");
      const allowed=new Set(["https://myrockhomes.com","https://www.myrockhomes.com","https://my-rock-realty-staging.onrender.com"]);
      const host=req.get("host")||"";
      const local=["127.0.0.1","::1","::ffff:127.0.0.1"].includes(req.socket.remoteAddress||"");
      if(local && /^(127\.0\.0\.1|localhost)(:\d{1,5})?$/.test(host)) {
        allowed.add("http://"+host);allowed.add("https://"+host);
      }
      if(req.get("sec-fetch-site")==="cross-site" || (origin && !allowed.has(origin))) {
        res.status(403).json({error:"Request origin not allowed."});return;
      }
      if(!req.is("application/json")) {res.status(415).json({error:"JSON required."});return;}
      const admission=postAdmission(req.path);
      if(!admission) {res.setHeader("Retry-After","60");res.status(429).json({error:"Request limit reached. Please try again later or contact My Rock Realty directly."});return;}
      res.once("finish",admission);res.once("close",admission);
    }
    next();
  });
  app.use(express.json({limit:"256kb"}));
  app.use(express.urlencoded({limit:"32kb",extended:false}));
  app.use((err: any,_req:express.Request,res:express.Response,next:express.NextFunction)=>{
    if(err?.type==="entity.too.large"){res.status(413).json({error:"Request is too large."});return;}
    if(err?.type==="entity.parse.failed"){res.status(400).json({error:"Malformed request."});return;}
    next(err);
  });

  // 301 redirect: enforce non-www canonical hostname in production
  // Uses x-forwarded-host (set by the CDN/load balancer) to determine the
  // original custom domain. Falls back to host header only if x-forwarded-host
  // is absent. API routes (/api/*) are excluded to prevent POST redirects.
  // Redirects: http://myrockhomes.com/*, http://www.myrockhomes.com/*, https://www.myrockhomes.com/* → https://myrockhomes.com/*
  app.use((req, res, next) => {
    if (process.env.NODE_ENV !== "production") return next();
    // Skip API routes — POST redirects break browser fetch
    if (req.path.startsWith("/api/")) return next();
    // The synthetic local agent template references existing public images.
    // Never make a local HTTP exception for ordinary pages, arbitrary files,
    // public hostnames or any request bearing proxy headers.
    if (allowLocalPreviewImage(process.env.AGENT_WEBSITE_PREVIEW, req.method, {
      remoteAddress:req.socket.remoteAddress, host:req.get("host"), rawHeaders:req.rawHeaders,
      originalUrl:req.originalUrl, headers:req.headers,
    })) return next();
    // Prefer x-forwarded-host (custom domain) over host header (Cloud Run hostname)
    const forwardedHost = req.headers["x-forwarded-host"];
    const host = (Array.isArray(forwardedHost) ? forwardedHost[0] : forwardedHost) || req.headers.host || "";
    const proto = req.headers["x-forwarded-proto"] || req.protocol;
    const isWww = host.toLowerCase() === "www.myrockhomes.com";
    const isHttps = proto === "https";
    if (isWww || !isHttps) {
      // Never reflect a request-supplied hostname in a redirect. Preserve path/query.
      const target = host.toLowerCase() === "my-rock-realty-staging.onrender.com" ? "my-rock-realty-staging.onrender.com" : "myrockhomes.com";
      return res.redirect(301, `https://${target}${req.originalUrl.startsWith("/") ? req.originalUrl : "/"}`);
    }
    next();
  });

  // 301 redirect: Colorado Springs homes duplicate → canonical URL
  app.get(["/colorado-springs-homes-for-sale", "/colorado-springs-homes-for-sale/"], (_req, res) =>
    res.redirect(301, "/colorado-springs-co-homes-for-sale")
  );

  // 301 redirect: Windsor duplicate → canonical (real-estate class, richer content)
  app.get(["/windsor-co-homes-for-sale", "/windsor-co-homes-for-sale/"], (_req, res) =>
    res.redirect(301, "/windsor-co-real-estate")
  );

  // 301 redirect: Boulder non-sitemap slug → sitemap canonical
  app.get(["/boulder-co-homes-for-sale", "/boulder-co-homes-for-sale/"], (_req, res) =>
    res.redirect(301, "/boulder-homes-for-sale")
  );

  // 301 redirect: Fort Collins non-sitemap slug → sitemap canonical
  app.get(["/fort-collins-homes-for-sale", "/fort-collins-homes-for-sale/"], (_req, res) =>
    res.redirect(301, "/fort-collins-co-homes-for-sale")
  );

  // 301 redirects: Academy alternate slugs → canonical URL
  app.get(["/military-relocation/usafa", "/military-relocation/usafa/"], (_req, res) =>
    res.redirect(301, "/military-relocation/us-air-force-academy/")
  );
  app.get(["/military-relocation/air-force-academy", "/military-relocation/air-force-academy/"], (_req, res) =>
    res.redirect(301, "/military-relocation/us-air-force-academy/")
  );

  // Preserve historic public links and attribution while routing to canonical pages.
  const legacyPageAliases = [
    ["/buying-remotely", "/military-relocation/buying-remotely/"],
    ["/veterans-buying-colorado", "/military-relocation/veterans-buying-colorado/"],
    ["/denver-real-estate-market-report-2025", "/blog/denver-real-estate-market-report-2025/"],
  ] as const;
  for (const [alias, canonical] of legacyPageAliases) {
    app.get([alias, alias + "/"], (req, res) => {
      const queryStart = req.originalUrl.indexOf("?");
      const query = queryStart === -1 ? "" : req.originalUrl.slice(queryStart);
      res.redirect(301, canonical + query);
    });
  }

  // Historic links pointed to a nonexistent contact page. Preserve attribution
  // while redirecting to the existing homepage contact form.
  app.get(["/contact", "/contact/"], (req, res) => {
    const queryStart = req.originalUrl.indexOf("?");
    const query = queryStart < 0 ? "" : req.originalUrl.slice(queryStart);
    res.redirect(301, "/" + query + "#contact");
  });

  // OAuth callback under /api/oauth/callback
  registerOAuthRoutes(app);
  // The unused template chat is retired pending an authenticated replacement.
  app.post("/api/chat", (_req, res) => {
    res.status(410).json({ error: "Chat is not available." });
  });
  // tRPC API
  app.use(
    "/api/trpc",
    createExpressMiddleware({
      router: appRouter,
      createContext,
    })
  );
  // development mode uses Vite, production mode uses static files
  if (process.env.NODE_ENV === "development") {
    await setupVite(app, server);
  } else {
    serveStatic(app);
  }

  // In production (Render), use PORT directly — do not scan for an alternative.
  // Render assigns a specific port and watches only that port for the open signal.
  // Port-scanning in production causes the server to bind on a different port
  // that Render never detects, triggering a port scan timeout.
  // In development, scan for an available port to handle local conflicts.
  let port: number;
  if (process.env.NODE_ENV === "production") {
    port = parseInt(process.env.PORT || "3000");
  } else {
    const preferredPort = parseInt(process.env.PORT || "3000");
    port = await findAvailablePort(preferredPort);
    if (port !== preferredPort) {
      console.log(`Port ${preferredPort} is busy, using port ${port} instead`);
    }
  }

  // Explicitly bind to 0.0.0.0 in production.
  // Node.js defaults to '::' (IPv6 wildcard) when no host is given.
  // Render's port scanner uses IPv4 — binding only on '::' without dual-stack
  // means Render cannot detect the open port, causing a port scan timeout.
  // In development, keep the default behavior (no host restriction).
  if (websiteInquiryLifecycle.status().draining) return;
  if (process.env.NODE_ENV === "production") {
    server.listen(port, "0.0.0.0", () => {
      console.log(`Server running on http://0.0.0.0:${port}/`);
    });
  } else {
    server.listen(port, () => {
      console.log(`Server running on http://localhost:${port}/`);
    });
  }
}

startServer().catch(console.error);
