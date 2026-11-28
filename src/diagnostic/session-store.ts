import type { WifiJourneySession } from "./journeys/home-wifi-connected-no-internet";

type RootlyRuntime = typeof globalThis & {
  __rootlyWifiSessions?: Map<string, WifiJourneySession>;
};

const runtime = globalThis as RootlyRuntime;
const sessions = (runtime.__rootlyWifiSessions ??= new Map());

/** Local-preview storage only. It is not durable or suitable for production. */
export function saveSession(session: WifiJourneySession) {
  sessions.set(session.id, session);
}

export function getSession(sessionId: string) {
  return sessions.get(sessionId);
}

export function deleteSession(sessionId: string) {
  sessions.delete(sessionId);
}
