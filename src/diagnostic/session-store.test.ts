import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { WifiJourneySession } from "./journeys/home-wifi-connected-no-internet";
import {
  deleteSession,
  getSession,
  recordSessionActivity,
  saveSession,
  SESSION_IDLE_TIMEOUT_MS,
} from "./session-store";

function makeSession(id: string): WifiJourneySession {
  return { id, description: "A fictional test", status: "active", messages: [], evidence: {}, history: [] };
}

beforeEach(() => {
  vi.useFakeTimers();
  vi.setSystemTime(new Date("2026-11-30T00:00:00Z"));
});

afterEach(() => {
  vi.useRealTimers();
});

describe("local preview session lifecycle", () => {
  it("automatically expires and removes a session after 60 idle minutes", () => {
    const session = makeSession("expiry-test");
    saveSession(session);

    vi.advanceTimersByTime(SESSION_IDLE_TIMEOUT_MS - 1);
    expect(getSession(session.id)).toBe(session);
    vi.advanceTimersByTime(1);

    expect(getSession(session.id)).toBeUndefined();
  });

  it("extends the idle timeout after valid activity", () => {
    const session = makeSession("activity-test");
    saveSession(session);
    vi.advanceTimersByTime(59 * 60 * 1000);

    expect(recordSessionActivity(session.id)).toBe(true);
    vi.advanceTimersByTime(59 * 60 * 1000);
    expect(getSession(session.id)).toBe(session);
    vi.advanceTimersByTime(60 * 1000);

    expect(getSession(session.id)).toBeUndefined();
  });

  it("deletes a session immediately and does not allow its ID to access it again", () => {
    const session = makeSession("delete-test");
    saveSession(session);
    deleteSession(session.id);

    expect(getSession(session.id)).toBeUndefined();
    expect(recordSessionActivity(session.id)).toBe(false);
  });
});
