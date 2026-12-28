import { describe, expect, it, vi } from "vitest";
import { appRouter } from "./routers";
import { sendContactEmail } from "./contact";
import type { TrpcContext } from "./_core/context";

// Mock the contact email sender
vi.mock("./contact", () => ({
  sendContactEmail: vi.fn().mockResolvedValue({ success: true }),
}));

function createPublicContext(): TrpcContext {
  return {
    user: null,
    req: {
      protocol: "https",
      headers: {},
    } as TrpcContext["req"],
    res: {
      clearCookie: vi.fn(),
    } as unknown as TrpcContext["res"],
  };
}

describe("contact.submit", () => {
  it("accepts a valid contact form submission", async () => {
    const ctx = createPublicContext();
    const caller = appRouter.createCaller(ctx);

    const result = await caller.contact.submit({
      name: "John Doe",
      email: "john@example.com",
      phone: "555-123-4567",
      type: "buying",
      interests: ["Buyer programs", "Relocating"],
      message: "I'm looking to buy a home in Colorado.",
    });

    expect(result).toEqual({ success: true });
  });

  it("accepts a minimal submission with only required fields", async () => {
    const ctx = createPublicContext();
    const caller = appRouter.createCaller(ctx);

    const result = await caller.contact.submit({
      name: "Jane Smith",
      email: "jane@example.com",
      interests: [],
    });

    expect(result).toEqual({ success: true });
  });

  it("rejects an unconfirmed delivery rather than displaying a success state", async () => {
    vi.mocked(sendContactEmail).mockResolvedValueOnce({ success: false });
    const caller = appRouter.createCaller(createPublicContext());
    await expect(caller.contact.submit({
      name: "Synthetic Tester",
      email: "qa@example.invalid",
      interests: [],
    })).rejects.toThrow("We could not confirm receipt");
  });

  it("coalesces exact concurrent and replayed calls without accepting a browser receipt ID",async()=>{
    const caller=appRouter.createCaller(createPublicContext());
    const input={name:"Synthetic Duplicate",email:"duplicate@example.invalid",interests:[],timestamp:"one",receiptId:"forged-id"};
    const before=vi.mocked(sendContactEmail).mock.calls.length;
    const values=await Promise.all([caller.contact.submit(input),caller.contact.submit({...input,timestamp:"two"})]);
    expect(values).toEqual([{success:true},{success:true}]);
    expect(await caller.contact.submit({...input,timestamp:"three"})).toEqual({success:true});
    expect(vi.mocked(sendContactEmail).mock.calls.length-before).toBe(1);
    const payload=vi.mocked(sendContactEmail).mock.calls.at(-1)![0];
    expect(payload.receiptId).toMatch(/^[a-f0-9-]{36}$/);
    expect(payload.receiptId).not.toBe("forged-id");
    expect(payload.serverReceivedAt).toBeDefined();
    expect(payload.receiptDurability).toBe("process");
  });
  it("rejects submission without a name", async () => {
    const ctx = createPublicContext();
    const caller = appRouter.createCaller(ctx);

    await expect(
      caller.contact.submit({
        name: "",
        email: "test@example.com",
        interests: [],
      })
    ).rejects.toThrow();
  });

  it("rejects submission with invalid email", async () => {
    const ctx = createPublicContext();
    const caller = appRouter.createCaller(ctx);

    await expect(
      caller.contact.submit({
        name: "Test User",
        email: "not-an-email",
        interests: [],
      })
    ).rejects.toThrow();
  });
});
