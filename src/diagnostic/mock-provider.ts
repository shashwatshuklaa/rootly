import type { DiagnosticProvider } from "./provider";

/** A local placeholder. It does not call an AI provider or retain user text. */
export const mockDiagnosticProvider: DiagnosticProvider = {
  async start() {
    return {
      message:
        "I can help check this one step at a time. Please don’t share any passwords.",
      question: "What device is having the problem?",
    };
  },
};
