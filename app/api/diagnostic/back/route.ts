import { goBackWifiJourney } from "@/src/diagnostic/journeys/home-wifi-connected-no-internet";
import { readJsonBody } from "@/src/diagnostic/read-json-body";
import { getSession, recordSessionActivity } from "@/src/diagnostic/session-store";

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
    return Response.json({ error: "We couldn’t return to the previous question." }, { status: 400 });
  }

  const session = getSession(body.sessionId);
  if (!session) {
    return Response.json({
      code: "session_unavailable",
      error: "This preview session may have expired after 60 minutes without activity, or it may have ended. Start a new check to continue.",
    }, { status: 410, headers: { "Cache-Control": "no-store" } });
  }

  recordSessionActivity(session.id);
  return Response.json({ view: goBackWifiJourney(session) }, {
    headers: { "Cache-Control": "no-store" },
  });
}
