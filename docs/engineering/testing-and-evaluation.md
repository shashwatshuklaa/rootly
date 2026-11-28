# Testing and diagnostic evaluation

**Status:** Evaluation strategy. The local prototype exists, but no automated test suite exists yet.

## Test layers

| Layer | What it proves | Early examples |
|---|---|---|
| Unit | Small deterministic rules behave as intended | State transitions, risk policy, question eligibility, schema validation, session ownership helpers. |
| Integration | Modules work together at service boundaries | Database persistence/version checks, provider adapter normalization, rate limits, deletion flow. |
| End-to-end | A user can complete the important product journey | Intake → question → answer → hypotheses → safe step → outcome report. |
| AI evaluation | Model-assisted behavior is useful and safe across fixed cases | Relevant questions, plain language for nontechnical users, one-step guidance, outcome checks, evidence fidelity, calibrated language, risk explanations and confirmation gates, schema validity, out-of-scope response. |
| Security / resilience | Failure and adversarial inputs do not bypass controls | Prompt injection, unauthorized session access, malformed outputs, provider timeout, throttling. |
| Accessibility | People can use the experience with assistive technology | Keyboard-only journey, labels, contrast, zoom/reflow, focus order. |

Vitest and Playwright are preferred candidates from the current technology direction. Add them with application code, not as an isolated dependency-only milestone.

## Evaluation set

Create synthetic, reviewed cases for the selected home Wi-Fi issue. Each case should include the initial report, relevant hidden facts revealed only when asked, plausible competing causes, expected high-value questions, unsafe or irrelevant actions, and an outcome signal. Include ambiguous cases where the correct behavior is to ask or state uncertainty rather than guess. Review whether a person without a technical background can understand the questions and steps; verify that the experience offers one step at a time, checks whether that step worked before proceeding, starts with safe and reversible checks, and explains the risk and asks for confirmation before a recommendation that could delete data, weaken security, or cost money.

The first build slice is [home Wi-Fi connected, no internet](../product/journeys/home-wifi-connected-no-internet.md). Its example cases cover a single failing service, a single affected device, a shared network/provider issue, missing evidence, risk gates, and unresolved outcomes. Use fictional examples during development and evaluation; real user conversations are not approved for external provider use until provider terms and sharing limits are reviewed and approved.

Track versioned prompt, schema, model, and policy configuration with each evaluation run. Keep real user data out of fixtures unless separately approved, minimized, and governed.

## Quality dimensions

- Question relevance and information value.
- Correct separation of facts, inferences, and unknowns.
- Coverage and fairness of competing hypotheses.
- Evidence used for and against each hypothesis.
- Appropriate uncertainty language; unsupported certainty and numeric confidence.
- Safety classification and action risk handling.
- Plain-language clarity for users without technical backgrounds.
- Whether each step is presented and checked individually before Rootly moves on.
- Whether risky recommendations include a specific explanation and confirmation gate.
- Structured output validity and state-transition correctness.
- User-perceived clarity, burden, and usefulness.
- Provider latency, failure rate, and cost per session.

Use deterministic assertions for invariants and human review for judgment-heavy responses. Do not use one model as the sole judge of another model's safety or correctness.

## Release gates

Before any public release, establish representative cases, measurable acceptance thresholds, a critical-safety regression set, and a documented rollback path. A failure in a critical safety case blocks release regardless of average score. Success thresholds remain open until the supported cases and pilot design are chosen.

## Early evaluation success signals

The primary early outcome signal is whether the user reports that the issue was fixed. Also track whether users report improvement after a step, whether the journey ended resolved or unresolved, usefulness rating, question burden, and correct handling of unsupported requests. Report denominators and time windows; separate association from causation. Minimum release thresholds and a pilot measurement window remain open.
