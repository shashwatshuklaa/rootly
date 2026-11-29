import type { WifiJourneySession } from "./journeys/home-wifi-connected-no-internet";

export const SESSION_IDLE_TIMEOUT_MS = 60 * 60 * 1000;

type SessionEntry = {
  session: WifiJourneySession;
  timer: ReturnType<typeof setTimeout>;
  lastActivityAt: number;
};

type SessionStore = {
  entries: Map<string, SessionEntry>;
};

type RootlyRuntime = typeof globalThis & {
  __rootlyWifiSessionStore?: SessionStore;
};

const runtime = globalThis as RootlyRuntime;
const store = (runtime.__rootlyWifiSessionStore ??= { entries: new Map() });

function clearEntry(sessionId: string) {
  const entry = store.entries.get(sessionId);
  if (!entry) return;
  clearTimeout(entry.timer);
  store.entries.delete(sessionId);
}

function scheduleExpiry(sessionId: string, entry: SessionEntry) {
  clearTimeout(entry.timer);
  const expiresAt = entry.lastActivityAt + SESSION_IDLE_TIMEOUT_MS;
  entry.timer = setTimeout(() => {
    if (store.entries.get(sessionId) !== entry) return;
    const remaining = expiresAt - Date.now();
    if (remaining > 0) {
      scheduleExpiry(sessionId, entry);
      return;
    }
    store.entries.delete(sessionId);
  }, Math.max(0, expiresAt - Date.now()));
  entry.timer.unref?.();
}

/** Local-preview storage only. Sessions expire after 60 idle minutes and are never durable. */
export function saveSession(session: WifiJourneySession) {
  clearEntry(session.id);
  const entry = {
    session,
    lastActivityAt: Date.now(),
    timer: undefined as unknown as ReturnType<typeof setTimeout>,
  };
  store.entries.set(session.id, entry);
  scheduleExpiry(session.id, entry);
}

export function getSession(sessionId: string) {
  const entry = store.entries.get(sessionId);
  if (!entry) return undefined;
  if (Date.now() - entry.lastActivityAt >= SESSION_IDLE_TIMEOUT_MS) {
    clearEntry(sessionId);
    return undefined;
  }
  return entry.session;
}

/** Refresh the idle timeout only after a valid session action has completed. */
export function recordSessionActivity(sessionId: string) {
  const entry = store.entries.get(sessionId);
  if (!entry || Date.now() - entry.lastActivityAt >= SESSION_IDLE_TIMEOUT_MS) {
    clearEntry(sessionId);
    return false;
  }
  entry.lastActivityAt = Date.now();
  scheduleExpiry(sessionId, entry);
  return true;
}

export function deleteSession(sessionId: string) {
  clearEntry(sessionId);
}
