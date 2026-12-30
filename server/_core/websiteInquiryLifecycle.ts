import type { IncomingMessage, Server, ServerResponse } from "node:http";

/** In-process protection for actual provider operations, independent of socket lifetime.
 * Not a distributed queue, persistent receipt, delivery confirmation or release permission.
 */
export function createWebsiteInquiryLifecycle(maxActive = 32) {
  if (!Number.isSafeInteger(maxActive) || maxActive < 1) throw new Error("Invalid inquiry limit");
  let active = 0;
  let draining = false;
  let drained: Promise<void> | undefined;
  let finishDrain: (() => void) | undefined;
  async function run<T>(work: () => Promise<T>): Promise<{ admitted: false } | { admitted: true; value: T }> {
    if (draining || active >= maxActive) return { admitted: false };
    active++;
    try {
      return { admitted: true, value: await work() };
    } finally {
      active--;
      if (draining && active === 0) finishDrain?.();
    }
  }
  function startDrain(): Promise<void> {
    if (!drained) {
      draining = true;
      drained = new Promise<void>(resolve => { finishDrain = resolve; });
      if (active === 0) finishDrain!();
    }
    return drained;
  }
  return Object.freeze({ run, startDrain, status: () => ({ active, draining }) });
}
export const websiteInquiryLifecycle = createWebsiteInquiryLifecycle();

/** Node may retain a formerly active keep-alive socket after its response finishes.
 * Register before request handlers; close only idle connections after response completion.
 */
export function bindWebsiteResponseDrain(server: Server, lifecycle: ReturnType<typeof createWebsiteInquiryLifecycle>) {
  server.prependListener("request", (_req, res) => {
    res.once("finish", () => {
      if (lifecycle.status().draining) setImmediate(() => server.closeIdleConnections());
    });
  });
}

type ShutdownResult = "DRAINED" | "DRAIN_TIMEOUT" | "SERVER_CLOSE_UNVERIFIED";
/** Stop accepting work before closing HTTP; wait for work itself as well as sockets.
 * A timeout never settles, retries or deletes a receipt. The platform may still kill
 * the process, so durable receipt/reconciliation and measured shutdown time are required.
 */
export function createWebsiteShutdown(server: Pick<Server, "close" | "closeAllConnections">,
  lifecycle: ReturnType<typeof createWebsiteInquiryLifecycle>, deadlineMs: number) {
  if (!Number.isSafeInteger(deadlineMs) || deadlineMs < 1 || deadlineMs > 120000) throw new Error("Invalid drain deadline");
  let stopping: Promise<ShutdownResult> | undefined;
  return function shutdown(): Promise<ShutdownResult> {
    if (stopping) return stopping;
    const idle = lifecycle.startDrain();
    stopping = (async () => {
      let timer: ReturnType<typeof setTimeout> | undefined;
      try {
        const closed = new Promise<boolean>(resolve => {
          try { server.close(error => resolve(!error)); } catch { resolve(false); }
        });
        const result = await Promise.race([
          Promise.all([idle, closed]).then(([, ok]): ShutdownResult => ok ? "DRAINED" : "SERVER_CLOSE_UNVERIFIED"),
          new Promise<ShutdownResult>(resolve => { timer = setTimeout(() => resolve("DRAIN_TIMEOUT"), deadlineMs); }),
        ]);
        if (result !== "DRAINED") {
          // Closing client sockets does not cancel or settle in-flight provider work.
          try { server.closeAllConnections(); } catch { /* still unresolved; report hold */ }
        }
        return result;
      } finally { if (timer !== undefined) clearTimeout(timer); }
    })();
    return stopping;
  };
}

/** Public web-process status only. Not a receipt/CRM/backup or authorization check.
 * Never leak private counts or use an external provider to determine web liveness.
 */
export function websiteProcessHealth(req: Pick<IncomingMessage, "method">, res: ServerResponse,
  lifecycle: ReturnType<typeof createWebsiteInquiryLifecycle>) {
  res.setHeader("Cache-Control", "no-store");
  res.setHeader("X-Robots-Tag", "noindex, nofollow, noarchive");
  res.setHeader("Content-Type", "application/json; charset=utf-8");
  if (req.method !== "GET" && req.method !== "HEAD") {
    res.statusCode = 405;
    res.setHeader("Allow", "GET, HEAD");
    res.end(JSON.stringify({ status: "method_not_allowed" }));
    return;
  }
  const { draining } = lifecycle.status();
  res.statusCode = draining ? 503 : 200;
  res.end(req.method === "HEAD" ? undefined : JSON.stringify({ status: draining ? "draining" : "serving" }));
}
