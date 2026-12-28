import { beforeEach, describe, expect, it, vi } from "vitest";
import { createContext } from "./_core/context";
import { appRouter } from "./routers";
import { COOKIE_NAME } from "../shared/const";
import { sendContactEmail } from "./contact";

vi.mock("./_core/sdk", () => {
  throw new Error("Retired identity SDK must not load");
});
vi.mock("./db", () => {
  throw new Error("Public authorization must not load identity database");
});
vi.mock("./contact", () => ({ sendContactEmail: vi.fn() }));

function requestContext(cookie?: string) {
  const clearCookie = vi.fn();
  const req = { protocol: "https", headers: cookie ? { cookie } : {} };
  return {
    clearCookie,
    opts: {
      req: req as Parameters<typeof createContext>[0]["req"],
      res: { clearCookie } as unknown as Parameters<typeof createContext>[0]["res"],
    },
  };
}

describe("public site without retired identity provider", () => {
  beforeEach(() => { vi.clearAllMocks(); });

  it.each([undefined, `${COOKIE_NAME}=synthetic-legacy-session`, "other=unrelated"])(
    "does not authenticate from a cookie (%s)", async cookie => {
      const { opts } = requestContext(cookie);
      const ctx = await createContext(opts);
      expect(ctx.user).toBeNull();
      expect(ctx.req).toBe(opts.req);
      expect(ctx.res).toBe(opts.res);
      expect(await appRouter.createCaller(ctx).auth.me()).toBeNull();
    }
  );

  it("denies the legacy private procedure", async () => {
    const { opts } = requestContext(`${COOKIE_NAME}=synthetic-legacy-session`);
    const caller = appRouter.createCaller(await createContext(opts));
    await expect(caller.system.notifyOwner({ title: "synthetic", content: "synthetic" }))
      .rejects.toMatchObject({ code: "FORBIDDEN" });
  });

  it("preserves public lead capture without an authenticated session", async () => {
    vi.mocked(sendContactEmail).mockResolvedValue({ success: true });
    const { opts } = requestContext(`${COOKIE_NAME}=synthetic-legacy-session`);
    const caller = appRouter.createCaller(await createContext(opts));
    const lead = { name: "Synthetic Tester", email: "qa@example.invalid", interests: [] };
    await expect(caller.contact.submit(lead)).resolves.toEqual({ success: true });
    expect(sendContactEmail).toHaveBeenCalledOnce();
    expect(sendContactEmail).toHaveBeenCalledWith({...lead,receiptId:expect.stringMatching(/^[a-f0-9-]{36}$/),serverReceivedAt:expect.any(String),receiptDurability:"process"});
  });

  it("still clears a retired cookie at logout", async () => {
    const { opts, clearCookie } = requestContext(`${COOKIE_NAME}=synthetic-legacy-session`);
    const caller = appRouter.createCaller(await createContext(opts));
    await expect(caller.auth.logout()).resolves.toEqual({ success: true });
    expect(clearCookie).toHaveBeenCalledWith(COOKIE_NAME, expect.objectContaining({ path: "/", httpOnly: true }));
  });
});
