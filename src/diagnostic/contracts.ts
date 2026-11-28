export type AssistantTurn = {
  message: string;
  question: string;
};

export type SessionStatus =
  | "active"
  | "resolved_reported"
  | "unresolved"
  | "stopped"
  | "unsupported";

export type Choice = {
  value: string;
  label: string;
};

export type PromptId =
  | "device_type"
  | "first_phone_consent"
  | "first_online_test"
  | "comparison_available"
  | "comparison_device_type"
  | "comparison_phone_consent"
  | "comparison_online_test"
  | "wifi_toggle_phone_consent"
  | "wifi_toggle_step"
  | "wifi_verify_phone_consent"
  | "wifi_verify_test"
  | "provider_outage"
  | "router_status"
  | "router_restart_confirmation"
  | "router_restart_step"
  | "router_verify_phone_consent"
  | "router_verify_test";

export type DiagnosticPrompt = {
  id: PromptId;
  lead?: string;
  riskExplanation?: string;
  instruction?: string;
  question: string;
  choices: Choice[];
};

export type SessionMessage = {
  id: number;
  role: "assistant" | "user";
  content: string;
};

export type HypothesisStatus = "still possible" | "more likely" | "less likely";

export type HypothesisView = {
  name: string;
  status: HypothesisStatus;
  reason: string;
};

export type DiagnosticSessionView = {
  sessionId?: string;
  journeyName: string;
  status: SessionStatus;
  messages: SessionMessage[];
  prompt?: DiagnosticPrompt;
  hypotheses: HypothesisView[];
  canGoBack: boolean;
};

export type StartDiagnosticInput = {
  description: string;
};

export interface DiagnosticProvider {
  start(input: StartDiagnosticInput): Promise<AssistantTurn>;
}
