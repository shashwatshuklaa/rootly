# Development roadmap

**Status:** Proposed sequence. No calendar estimates are committed. The local application foundation and a mock-backed home Wi-Fi journey now exist in the working tree; they are not production-ready. Anonymous sessions, fictional development/evaluation data, and the early success signal are recorded in the product, privacy, and evaluation docs. Database persistence, a live provider, real-user data sharing, automated tests, and public release remain open gates.

| Milestone | Outcome | Exit criteria |
|---|---|---|
| 1. Product and safety decisions | Record the selected first build slice, user approach, safety boundaries, data limits, and early success signal. | The home Wi-Fi journey is the selected first slice; anonymous first-version sessions are the direction; fictional examples are used during development/evaluation; no real conversations go to an external provider before terms and sharing limits are approved; user-reported resolution is the primary early outcome signal. Provider, spending cap, retention details, and release thresholds remain explicit gates. |
| 2. Architecture and data contracts | Finalize module boundaries, PostgreSQL schema, ORM, state model, and provider contract around the first slice. | Contracts reviewed; threat/data-flow diagrams align with the selected anonymous-session and provider-sharing rules; provider-specific work is gated on provider and spending decisions. |
| 3. Application foundation | Create the web application, local setup, validation, persistence, CI, and minimal security baseline. | Clean setup documented; automated checks run; synthetic fixtures and a mock provider path allow local development without real user data or a live model key. |
| 4. Text diagnostic vertical slice | Deliver the home Wi-Fi journey for people without technical backgrounds. | Adaptive questions and guidance use plain language; the user receives one safe, reversible step at a time, can report whether it worked before the next step, and receives an explanation and confirmation gate before any step that could delete data, weaken security, or cost money. Competing hypotheses, evidence, and uncertainty are visible. Use a mock provider until provider, terms, and spending decisions are approved; real-user provider use also waits for approved sharing limits. |
| 5. Safety and quality evaluation | Add scenario suite, adversarial inputs, and failure handling. | Critical cases pass; unsafe state transitions are rejected; regressions are reproducible. |
| 6. Privacy and session controls | Complete the anonymous-session lifecycle and user privacy controls. | Ownership, session expiry, recovery/deletion, provider-sharing disclosures, and incident processes are verified. |
| 7. Limited pilot readiness | Establish operational limits, support, monitoring, and release gates. | Provider and hosting terms approved; spend caps, rollback, security review, and quality targets met. |
| 8. Expand carefully | Add new technical cases, provider fallback, or input modes based on evidence. | Each expansion has a clear user need, data/safety review, and evaluation coverage. |

The order can be adjusted when a decision or evaluation provides new evidence. Do not add voice, image, document, vector search, a workflow engine, or microservices as a proxy for product progress.

## First build plan

The first build is one complete text journey for a device connected to home Wi-Fi with no internet. It is a narrow working slice of Rootly's general diagnostic process, not a manually maintained list of every possible problem and answer.

1. **Review the journey and contracts.** Map its intake facts, competing hypotheses, evidence updates, safe checks, confirmation gates, unresolved outcome, and evaluation examples to the diagnostic state model and data model. Keep the existing modular-monolith and backend-controlled provider direction.
2. **Build the application foundation.** Establish the web app, local developer setup, request validation, anonymous session handling, persistence boundaries, security baseline, and automated checks. Use synthetic fixtures and a mock provider path; do not require real user data, external provider access, or a live model key for local development.
3. **Implement the guided journey.** Support one question or troubleshooting step at a time, capture the user's result before advancing, show competing causes and uncertainty in plain language, apply deterministic risk gates, and end with resolved, unresolved, or user-stopped outcomes. Use the mock provider until a real provider and spend limit are selected and its terms are reviewed.
4. **Evaluate before any pilot.** Run the journey's example cases plus malformed output, prompt injection, provider failure, and accessibility scenarios. Human-review clarity and safety. Agree release thresholds and an operating/spending limit before external provider use or a pilot.

**Not yet authorized by these planning decisions:** selecting or paying for an AI provider, sending real user conversations to a provider, setting provider/hosting spend caps, or launching a public pilot. These remain open decisions and gates.
