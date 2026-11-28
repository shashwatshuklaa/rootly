import { describe, expect, it } from "vitest";
import { readJsonBody } from "./read-json-body";

function request(body: string, headers: Record<string, string> = { "content-type": "application/json" }) {
  return new Request("http://rootly.test/api", { method: "POST", headers, body });
}

describe("readJsonBody", () => {
  it("accepts a JSON request", async () => {
    const result = await readJsonBody(request('{"answer":"yes"}'));

    expect(result).toEqual({ ok: true, value: { answer: "yes" } });
  });

  it("requires an application/json content type", async () => {
    const result = await readJsonBody(request("{}", { "content-type": "text/plain" }));

    expect(result).toMatchObject({ ok: false, status: 415 });
  });

  it("returns a readable error for malformed JSON", async () => {
    const result = await readJsonBody(request("{broken"));

    expect(result).toMatchObject({ ok: false, status: 400 });
  });

  it("rejects invalid or over-limit content lengths", async () => {
    const invalidLength = await readJsonBody(
      request("{}", { "content-type": "application/json", "content-length": "many" }),
    );
    const largeLength = await readJsonBody(
      request("{}", { "content-type": "application/json", "content-length": "8193" }),
    );

    expect(invalidLength).toMatchObject({ ok: false, status: 400 });
    expect(largeLength).toMatchObject({ ok: false, status: 413 });
  });

  it("enforces the request size limit while reading the body", async () => {
    const result = await readJsonBody(request(JSON.stringify({ data: "x".repeat(8200) })));

    expect(result).toMatchObject({ ok: false, status: 413 });
  });
});
