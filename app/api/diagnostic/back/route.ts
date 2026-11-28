import { goBackWifiJourney } from "@/src/diagnostic/journeys/home-wifi-connected-no-internet";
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
    typeof body.sessionId !== "string"
  ) {
    return Response.json({ error: "We couldn’t return to the previous question." }, { status: 400 });
  }

  const session = getSession(body.sessionId);
  if (!session) {
    return Response.json({ error: "This preview session has ended. Please start again." }, { status: 404 });
  }

  return Response.json({ view: goBackWifiJourney(session) }, {
    headers: { "Cache-Control": "no-store" },
  });
}
