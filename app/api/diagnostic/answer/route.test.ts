import { describe, expect, it } from "vitest";
import { POST } from "./route";

describe("POST /api/diagnostic/answer", () => {
  it("returns an ended-session response when the session is missing", async () => {
    const response = await POST(
      new Request("http://rootly.test/api/diagnostic/answer", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ sessionId: "missing-test-session", answer: "agree" }),
      }),
    );

    expect(response.status).toBe(404);
    expect(await response.json()).toEqual({
      error: "This preview session has ended. Please start again.",
    });
  });
});
