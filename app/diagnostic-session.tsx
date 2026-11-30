"use client";

import { useEffect, useRef, useState } from "react";
import type { FormEvent } from "react";
import type {
  Choice,
  DiagnosticPrompt,
  DiagnosticSessionView,
  HypothesisView,
  PromptId,
  SessionMessage,
  SessionStatus,
} from "@/src/diagnostic/contracts";

type StartResult =
  | { supported: false; message: string }
  | { supported: true; view: DiagnosticSessionView };

type SessionResult = { view: DiagnosticSessionView };

class SessionUnavailableError extends Error {}

const statusLabel: Record<SessionStatus, string> = {
  active: "In progress",
  resolved_reported: "You report it’s working",
  unresolved: "Still unresolved",
  stopped: "Stopped by you",
  unsupported: "Not covered in this preview",
};

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

const promptIds: PromptId[] = [
  "device_type",
  "first_phone_consent",
  "first_online_test",
  "comparison_available",
  "comparison_device_type",
  "comparison_phone_consent",
  "comparison_online_test",
  "wifi_toggle_phone_consent",
  "wifi_toggle_step",
  "wifi_verify_phone_consent",
  "wifi_verify_test",
  "provider_outage",
  "router_status",
  "router_restart_confirmation",
  "router_restart_step",
  "router_verify_phone_consent",
  "router_verify_test",
];

function isSessionStatus(value: unknown): value is SessionStatus {
  return (
    typeof value === "string" &&
    ["active", "resolved_reported", "unresolved", "stopped", "unsupported"].includes(value)
  );
}

function isSessionMessage(value: unknown): value is SessionMessage {
  return (
    isRecord(value) &&
    typeof value.id === "number" &&
    (value.role === "assistant" || value.role === "user") &&
    typeof value.content === "string"
  );
}

function isHypothesis(value: unknown): value is HypothesisView {
  return (
    isRecord(value) &&
    typeof value.name === "string" &&
    typeof value.status === "string" &&
    ["still possible", "more likely", "less likely"].includes(value.status) &&
    typeof value.reason === "string"
  );
}

function isChoice(value: unknown): value is Choice {
  return isRecord(value) && typeof value.value === "string" && typeof value.label === "string";
}

function isPrompt(value: unknown): value is DiagnosticPrompt {
  return (
    isRecord(value) &&
    promptIds.includes(value.id as PromptId) &&
    typeof value.question === "string" &&
    Array.isArray(value.choices) &&
    value.choices.every(isChoice) &&
    (value.lead === undefined || typeof value.lead === "string") &&
    (value.riskExplanation === undefined || typeof value.riskExplanation === "string") &&
    (value.instruction === undefined || typeof value.instruction === "string")
  );
}

function isDiagnosticSessionView(value: unknown): value is DiagnosticSessionView {
  return (
    isRecord(value) &&
    typeof value.sessionId === "string" &&
    typeof value.journeyName === "string" &&
    isSessionStatus(value.status) &&
    Array.isArray(value.messages) &&
    value.messages.every(isSessionMessage) &&
    Array.isArray(value.hypotheses) &&
    value.hypotheses.every(isHypothesis) &&
    (value.prompt === undefined || isPrompt(value.prompt)) &&
    typeof value.canGoBack === "boolean"
  );
}

function isStartResult(value: unknown): value is StartResult {
  if (!isRecord(value) || typeof value.supported !== "boolean") return false;
  if (!value.supported) return typeof value.message === "string";
  return isDiagnosticSessionView(value.view);
}

function isSessionResult(value: unknown): value is SessionResult {
  return isRecord(value) && isDiagnosticSessionView(value.view);
}

async function postJson(path: string, body: Record<string, string>) {
  const response = await fetch(path, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  const result: unknown = await response.json();
  if (!response.ok) {
    if (isRecord(result) && result.code === "session_unavailable") {
      throw new SessionUnavailableError(
        typeof result.error === "string"
          ? result.error
          : "This preview session expired or ended. Start a new check to continue.",
      );
    }
    const message = isRecord(result) && typeof result.error === "string"
      ? result.error
      : "We couldn’t continue just now. Please try again.";
    throw new Error(message);
  }
  return result;
}

export default function DiagnosticSession() {
  const [description, setDescription] = useState("");
  const [view, setView] = useState<DiagnosticSessionView | null>(null);
  const [unsupportedMessage, setUnsupportedMessage] = useState("");
  const [sessionUnavailable, setSessionUnavailable] = useState(false);
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const descriptionRef = useRef<HTMLTextAreaElement>(null);
  const promptQuestionRef = useRef<HTMLParagraphElement>(null);
  const retryDescriptionRef = useRef<HTMLButtonElement>(null);
  const newCheckRef = useRef<HTMLButtonElement>(null);
  const focusDescriptionAfterResetRef = useRef(false);

  useEffect(() => {
    if (focusDescriptionAfterResetRef.current && !unsupportedMessage && !view) {
      focusDescriptionAfterResetRef.current = false;
      descriptionRef.current?.focus();
    } else if (unsupportedMessage) {
      retryDescriptionRef.current?.focus();
    } else if (error) {
      if (view?.prompt) promptQuestionRef.current?.focus();
      else if (!view) descriptionRef.current?.focus();
    } else if (view?.status && view.status !== "active") {
      newCheckRef.current?.focus();
    } else if (view?.prompt) {
      promptQuestionRef.current?.focus();
    }
  }, [error, unsupportedMessage, view]);

  async function handleStart(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setUnsupportedMessage("");
    setIsLoading(true);

    try {
      const result: unknown = await postJson("/api/diagnostic/start", { description });
      if (!isStartResult(result)) throw new Error("We couldn’t start just now. Please try again.");
      if (!result.supported) {
        setUnsupportedMessage(result.message);
        return;
      }
      setSessionUnavailable(false);
      setView(result.view);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "We couldn’t start just now. Please try again.");
    } finally {
      setIsLoading(false);
    }
  }

  function handleSessionError(cause: unknown, fallback: string) {
    if (cause instanceof SessionUnavailableError) {
      setView(null);
      setUnsupportedMessage("");
      setSessionUnavailable(true);
      setError(cause.message);
      return;
    }
    setError(cause instanceof Error ? cause.message : fallback);
  }

  async function answer(value: string) {
    if (!view?.sessionId || isLoading) return;
    setError("");
    setIsLoading(true);
    try {
      const result: unknown = await postJson("/api/diagnostic/answer", {
        sessionId: view.sessionId,
        answer: value,
      });
      if (!isSessionResult(result)) throw new Error("We couldn’t continue just now. Please try again.");
      setView(result.view);
    } catch (cause) {
      handleSessionError(cause, "We couldn’t continue just now. Please try again.");
    } finally {
      setIsLoading(false);
    }
  }

  async function stop() {
    if (!view?.sessionId || isLoading) return;
    setError("");
    setIsLoading(true);
    try {
      const result: unknown = await postJson("/api/diagnostic/stop", {
        sessionId: view.sessionId,
      });
      if (!isSessionResult(result)) throw new Error("We couldn’t stop just now. Please try again.");
      setView(result.view);
    } catch (cause) {
      handleSessionError(cause, "We couldn’t stop just now. Please try again.");
    } finally {
      setIsLoading(false);
    }
  }

  async function goBack() {
    if (!view?.sessionId || isLoading || !view.canGoBack) return;
    setError("");
    setIsLoading(true);
    try {
      const result: unknown = await postJson("/api/diagnostic/back", {
        sessionId: view.sessionId,
      });
      if (!isSessionResult(result)) throw new Error("We couldn’t return to the previous question.");
      setView(result.view);
    } catch (cause) {
      handleSessionError(cause, "We couldn’t return to the previous question.");
    } finally {
      setIsLoading(false);
    }
  }

  async function startOver() {
    if (view?.sessionId) {
      try {
        await postJson("/api/diagnostic/close", { sessionId: view.sessionId });
      } catch {
        // The local preview can still be cleared if its server session expired.
      }
    }
    focusDescriptionAfterResetRef.current = true;
    setDescription("");
    setView(null);
    setUnsupportedMessage("");
    setSessionUnavailable(false);
    setError("");
  }

  return (
    <div className="session-shell">
      {!view && !unsupportedMessage ? (
        <form className="starter-form" onSubmit={handleStart}>
          <label htmlFor="problem-description">
            Describe the problem in your own words
          </label>
          <textarea
            id="problem-description"
            name="description"
            value={description}
            ref={descriptionRef}
            onChange={(event) => setDescription(event.target.value)}
            placeholder="My phone says it’s connected to home Wi-Fi, but I can’t get online."
            maxLength={1200}
            required
            rows={4}
            aria-describedby={error ? "description-help description-error" : "description-help"}
          />
          <div className="form-meta">
            <span id="description-help">A short description is enough to begin.</span>
            <span>{description.length}/1200</span>
          </div>
          {error ? <p id="description-error" className="form-error" role="alert">{error}</p> : null}
          <button className="start-button" type="submit" disabled={isLoading}>
            {isLoading ? "Starting…" : sessionUnavailable ? "Start a new check" : "Start this guided check"}
            <span aria-hidden="true">→</span>
          </button>
        </form>
      ) : null}

      {unsupportedMessage ? (
        <div className="unsupported-panel" role="status">
          <p>{unsupportedMessage}</p>
          <button className="text-button" type="button" onClick={startOver} ref={retryDescriptionRef}>
            Try another description
          </button>
        </div>
      ) : null}

      {view ? (
        <div className="journey-view">
          <div className="journey-topline">
            <span className="journey-name">{view.journeyName}</span>
            <span className={`status-pill status-${view.status}`} role="status">
              {statusLabel[view.status]}
            </span>
          </div>

          <div className="transcript" aria-live="polite">
            {view.messages.map((message) => (
              <div className={`message-row message-${message.role}`} key={message.id}>
                {message.role === "assistant" ? (
                  <span className="assistant-avatar" aria-hidden="true">r</span>
                ) : null}
                <div className="message-bubble">
                  <span className="message-label">
                    {message.role === "assistant" ? "Rootly · sample guide" : "You"}
                  </span>
                  <p>{message.content}</p>
                </div>
              </div>
            ))}

            {view.prompt ? (
              <div className="message-row message-assistant current-turn">
                <span className="assistant-avatar" aria-hidden="true">r</span>
                <div className="message-bubble current-prompt">
                  <span className="message-label">Rootly · sample guide</span>
                  {view.prompt.lead ? <p>{view.prompt.lead}</p> : null}
                  {view.prompt.riskExplanation ? (
                    <div className="risk-note" id="current-prompt-risk">
                      <strong>Before you choose:</strong> {view.prompt.riskExplanation}
                    </div>
                  ) : null}
                  {view.prompt.instruction ? (
                    <div className="step-note" id="current-prompt-instruction">
                      <strong>One check</strong>
                      <p>{view.prompt.instruction}</p>
                    </div>
                  ) : null}
                  <p
                    className="prompt-question"
                    id="current-prompt-question"
                    tabIndex={-1}
                    ref={promptQuestionRef}
                  >
                    {view.prompt.question}
                  </p>
                  <div
                    className="choice-list"
                    role="group"
                    aria-labelledby="current-prompt-question"
                    aria-describedby={[
                      view.prompt.riskExplanation ? "current-prompt-risk" : null,
                      view.prompt.instruction ? "current-prompt-instruction" : null,
                      error ? "current-question-error" : null,
                    ].filter(Boolean).join(" ") || undefined}
                  >
                    {view.prompt.choices.map((choice) => (
                      <button
                        className="choice-button"
                        type="button"
                        key={choice.value}
                        onClick={() => answer(choice.value)}
                        disabled={isLoading}
                      >
                        {choice.label}
                      </button>
                    ))}
                  </div>
                  {error ? <p id="current-question-error" className="form-error" role="alert">{error}</p> : null}
                  {view.canGoBack ? (
                    <button className="text-button" type="button" onClick={goBack} disabled={isLoading}>
                      Change my previous answer
                    </button>
                  ) : null}
                  <button className="text-button stop-button" type="button" onClick={stop} disabled={isLoading}>
                    End this session
                  </button>
                </div>
              </div>
            ) : null}
          </div>

          {view.hypotheses.length > 0 ? (
            <section className="hypothesis-panel" aria-labelledby="hypotheses-title">
              <div className="hypothesis-heading">
                <div>
                  <p className="message-label">What the checks may suggest</p>
                  <h3 id="hypotheses-title">Possible causes</h3>
                </div>
                <span className="not-diagnosis">Not a confirmed diagnosis</span>
              </div>
              <ul>
                {view.hypotheses.map((hypothesis) => (
                  <li key={hypothesis.name} aria-live="polite" aria-atomic="true">
                    <div className="hypothesis-title">
                      <strong>{hypothesis.name}</strong>
                      <span>{hypothesis.status}</span>
                    </div>
                    <p>{hypothesis.reason}</p>
                  </li>
                ))}
              </ul>
            </section>
          ) : null}

          {view.status !== "active" ? (
            <div className="session-actions">
              {view.canGoBack ? (
                <button className="text-button" type="button" onClick={goBack} disabled={isLoading}>
                  Change my previous answer
                </button>
              ) : null}
              <button
                className="start-button restart-button"
                type="button"
                onClick={startOver}
                ref={newCheckRef}
              >
                Start a new check <span aria-hidden="true">→</span>
              </button>
            </div>
          ) : null}
        </div>
      ) : null}
    </div>
  );
}
