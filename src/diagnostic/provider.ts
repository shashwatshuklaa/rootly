import type { AssistantTurn, StartDiagnosticInput } from "./contracts";

export type { AssistantTurn, StartDiagnosticInput } from "./contracts";

export interface DiagnosticProvider {
  start(input: StartDiagnosticInput): Promise<AssistantTurn>;
}
