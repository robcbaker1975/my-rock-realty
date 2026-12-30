import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { sendContactEmail } from "./contact";

// The native mail provider acceptance is a separate operator-approved action.
// This suite exercises real Nodemailer message assembly only, in memory.
const { sendMail } = vi.hoisted(() => ({ sendMail: vi.fn() }));
vi.mock("nodemailer", () => ({
  default: { createTransport: vi.fn(() => ({ sendMail })) },
}));
vi.mock("./_core/ghl", () => ({
  sendToGHL: vi.fn().mockResolvedValue({ status: "skipped", reason: "synthetic" }),
}));

describe("offline broker-only SMTP message assembly", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.stubEnv("SMTP_USER", "sender@example.invalid");
    vi.stubEnv("SMTP_PASS", "synthetic-only");
    vi.stubEnv("CONTACT_EMAILS", "broker@example.invalid");
  });
  afterEach(() => vi.unstubAllEnvs());

  it("builds one direct recipient and no additional delivery headers without opening a socket", async () => {
    const actual = await vi.importActual<typeof import("nodemailer")>("nodemailer");
    const inMemory = actual.default.createTransport({ streamTransport: true, buffer: true, newline: "unix" });
    sendMail.mockImplementation(async options => {
      const message = await inMemory.sendMail(options);
      expect(message.envelope).toEqual({ from: "sender@example.invalid", to: ["broker@example.invalid"] });
      const rendered = message.message.toString();
      expect(rendered).toMatch(/^To: broker@example\.invalid\r?$/m);
      expect(rendered).toMatch(/^Reply-To: prospect@example\.invalid\r?$/m);
      expect(rendered).not.toMatch(/^(?:Cc|Bcc):/mi);
      return { accepted: message.envelope.to, rejected: [] };
    });
    expect(await sendContactEmail({ name: "Synthetic inquiry", email: "prospect@example.invalid", interests: [] })).toEqual({ success:true });
    expect(sendMail).toHaveBeenCalledTimes(1);
  });
});
