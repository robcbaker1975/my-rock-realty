import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { sendToGHL } from "./_core/ghl";

const data = { name: "Synthetic Tester", email: "qa@example.invalid", interests: [] };
const mockedFetch = vi.fn();

describe("GHL contact acknowledgement versus opportunity outcome", () => {
  beforeEach(() => {
    mockedFetch.mockReset();
    vi.stubGlobal("fetch", mockedFetch);
    vi.stubEnv("GHL_API_BASE_URL", "https://qa.example.invalid");
    vi.stubEnv("GHL_API_KEY", "synthetic-only");
    vi.stubEnv("GHL_LOCATION_ID", "qa-location");
    vi.stubEnv("GHL_PIPELINE_MAP", '{"General Inquiry":"qa-pipeline"}');
    vi.stubEnv("GHL_STAGE_MAP", '{"General Inquiry":"qa-stage"}');
    mockedFetch.mockResolvedValueOnce({
      ok: true, json: async () => ({ contact: { id: "qa-contact" } }),
    });
  });
  afterEach(() => {
    vi.unstubAllGlobals();
    vi.unstubAllEnvs();
  });

  it("preserves confirmed contact ID on an uncertain opportunity write without retry", async () => {
    mockedFetch.mockRejectedValueOnce(new Error("synthetic timeout"));
    expect(await sendToGHL(data)).toEqual({ status: "success", contactId: "qa-contact" });
    expect(mockedFetch).toHaveBeenCalledTimes(2);
  });

  it("preserves confirmed contact ID on a failed opportunity response without retry", async () => {
    mockedFetch.mockResolvedValueOnce({ ok: false, status: 502, text: async () => "" });
    expect(await sendToGHL(data)).toEqual({ status: "success", contactId: "qa-contact" });
    expect(mockedFetch).toHaveBeenCalledTimes(2);
  });
});
