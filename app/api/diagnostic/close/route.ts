import { deleteSession, getSession } from "@/src/diagnostic/session-store";
import { readJsonBody } from "@/src/diagnostic/read-json-body";

export async function POST(request: Request) {
  const parsed = await readJsonBody(request);
  if (!parsed.ok) return Response.json({ error: parsed.message }, { status: parsed.status });
  const body = parsed.value;

  if (
    typeof body !== "object" ||
    body === null ||
    !("sessionId" in body) ||
    typeof body.sessionId !== "string"
  ) {
    return Response.json({ error: "We couldn’t close this preview session." }, { status: 400 });
  }

  const session = getSession(body.sessionId);
  if (session) deleteSession(session.id);
  return Response.json({ closed: true }, { headers: { "Cache-Control": "no-store" } });
}
