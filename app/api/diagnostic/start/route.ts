import { randomUUID } from "node:crypto";
import { mockDiagnosticProvider } from "@/src/diagnostic/mock-provider";
import {
  createWifiJourneySession,
  isHomeWifiNoInternet,
  viewWifiJourney,
} from "@/src/diagnostic/journeys/home-wifi-connected-no-internet";
import { parseAssistantTurn } from "@/src/diagnostic/provider";
import { readJsonBody } from "@/src/diagnostic/read-json-body";
import { saveSession } from "@/src/diagnostic/session-store";

const MAX_DESCRIPTION_LENGTH = 1200;

export async function POST(request: Request) {
  const parsed = await readJsonBody(request);
  if (!parsed.ok) return Response.json({ error: parsed.message }, { status: parsed.status });
  const body = parsed.value;

  if (
    typeof body !== "object" ||
    body === null ||
    !("description" in body) ||
    typeof body.description !== "string"
  ) {
    return Response.json({ error: "Please enter a short description." }, { status: 400 });
  }

  const description = body.description.trim();
  if (!description || description.length > MAX_DESCRIPTION_LENGTH) {
    return Response.json({ error: "Please enter a short description." }, { status: 400 });
  }

  if (!isHomeWifiNoInternet(description)) {
    return Response.json({
      supported: false,
      message:
        "This local preview currently guides one example: a device connected to home Wi-Fi but unable to get online. It does not yet diagnose other issue types. Rootly is being built around a reusable troubleshooting process that can support more everyday technology problems.",
    });
  }

  let providerOutput: unknown;
  try {
    providerOutput = await mockDiagnosticProvider.start({ description });
  } catch {
    return Response.json(
      { error: "We couldn’t start a check just now. Please try again." },
      { status: 502, headers: { "Cache-Control": "no-store" } },
    );
  }

  const opening = parseAssistantTurn(providerOutput);
  if (!opening) {
    return Response.json(
      { error: "We couldn’t start a check just now. Please try again." },
      { status: 502, headers: { "Cache-Control": "no-store" } },
    );
  }

  const session = createWifiJourneySession(randomUUID(), description, opening);
  saveSession(session);

  return Response.json({ supported: true, view: viewWifiJourney(session) }, {
    headers: { "Cache-Control": "no-store" },
  });
}
