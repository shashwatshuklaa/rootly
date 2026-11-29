import { describe, expect, it } from "vitest";
import { POST } from "./route";

describe("POST /api/diagnostic/answer", () => {
  it("returns an unavailable-session response when the session is missing", async () => {
    const response = await POST(
      new Request("http://rootly.test/api/diagnostic/answer", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ sessionId: "missing-test-session", answer: "agree" }),
      }),
    );

    expect(response.status).toBe(410);
    expect(await response.json()).toMatchObject({
      code: "session_unavailable",
      error: expect.stringMatching(/start a new check to continue/i),
    });
  });
});
