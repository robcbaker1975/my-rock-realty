import type { Express } from "express";

// Preserve the historic route as an explicit retirement response. No token
// exchange, user lookup, database write, cookie issuance or external redirect.
export function registerOAuthRoutes(app: Express) {
  app.get("/api/oauth/callback", (_req, res) => {
    res.setHeader("Cache-Control", "no-store");
    res.status(410).json({ error: "This login service is no longer available." });
  });
}
