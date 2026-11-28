import type { AssistantTurn, StartDiagnosticInput } from "./contracts";

export type { AssistantTurn, StartDiagnosticInput } from "./contracts";

export interface DiagnosticProvider {
  start(input: StartDiagnosticInput): Promise<unknown>;
}

export function parseAssistantTurn(value: unknown): AssistantTurn | undefined {
  if (typeof value !== "object" || value === null || Array.isArray(value)) return undefined;

  const candidate = value as Record<string, unknown>;
  if (Object.keys(candidate).some((key) => key !== "message" && key !== "question")) return undefined;
  if (
    typeof candidate.message !== "string" ||
    !candidate.message.trim() ||
    typeof candidate.question !== "string" ||
    !candidate.question.trim()
  ) {
    return undefined;
  }

  return {
    message: candidate.message.trim(),
    question: candidate.question.trim(),
  };
}
