import { afterEach, describe, expect, it, vi } from "vitest";
import { mockDiagnosticProvider } from "@/src/diagnostic/mock-provider";
import { deleteSession } from "@/src/diagnostic/session-store";
import { POST } from "./route";

const baseUrl = "http://rootly.test/api/diagnostic/start";
const supportedDescription = "My laptop is on home Wi-Fi, but internet pages will not load.";

function request() {
  return new Request(baseUrl, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ description: supportedDescription }),
  });
}

afterEach(() => vi.restoreAllMocks());

describe("POST /api/diagnostic/start provider boundary", () => {
  it.each([
    null,
    [],
    {},
    { message: "A safe introduction.", question: 42 },
    { message: "  ", question: "What device is affected?" },
    { message: "A safe introduction.", question: "What device is affected?", toolCall: "execute" },
  ])("fails closed when the provider returns malformed output", async (providerOutput) => {
    vi.spyOn(mockDiagnosticProvider, "start").mockResolvedValue(providerOutput);

    const response = await POST(request());

    expect(response.status).toBe(502);
    expect(response.headers.get("cache-control")).toBe("no-store");
    expect(await response.json()).toEqual({
      error: "We couldn’t start a check just now. Please try again.",
    });
  });

  it("returns a generic retryable response if the provider rejects", async () => {
    vi.spyOn(mockDiagnosticProvider, "start").mockRejectedValue(new Error("private provider detail"));

    const response = await POST(request());
    const body = await response.json();

    expect(response.status).toBe(502);
    expect(body.error).toMatch(/try again/i);
    expect(JSON.stringify(body)).not.toContain("private provider detail");
  });

  it("trims valid provider fields before showing them to the user", async () => {
    vi.spyOn(mockDiagnosticProvider, "start").mockResolvedValue({
      message: "  I can help one step at a time.  ",
      question: "  What device is affected?  ",
    });

    const response = await POST(request());
    const payload = await response.json();
    expect(response.status).toBe(200);
    const sessionId = payload.view.sessionId as string;

    try {
      expect(payload.view.messages[1].content).toBe("I can help one step at a time.");
      expect(payload.view.prompt.question).toBe("What device is affected?");
    } finally {
      deleteSession(sessionId);
    }
  });
});
