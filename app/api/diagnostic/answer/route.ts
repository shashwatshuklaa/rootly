import { answerWifiJourney } from "@/src/diagnostic/journeys/home-wifi-connected-no-internet";
import { readJsonBody } from "@/src/diagnostic/read-json-body";
import { getSession } from "@/src/diagnostic/session-store";

export async function POST(request: Request) {
  const parsed = await readJsonBody(request);
  if (!parsed.ok) return Response.json({ error: parsed.message }, { status: parsed.status });
  const body = parsed.value;

  if (
    typeof body !== "object" ||
    body === null ||
    !("sessionId" in body) ||
    typeof body.sessionId !== "string" ||
    !("answer" in body) ||
    typeof body.answer !== "string"
  ) {
    return Response.json({ error: "We couldn’t read that answer. Please try again." }, { status: 400 });
  }

  const session = getSession(body.sessionId);
  if (!session) {
    return Response.json({ error: "This preview session has ended. Please start again." }, { status: 404 });
  }

  const result = answerWifiJourney(session, body.answer);
  if (!result.ok) {
    return Response.json({ error: result.error }, { status: 400 });
  }

  return Response.json({ view: result.view }, { headers: { "Cache-Control": "no-store" } });
}
