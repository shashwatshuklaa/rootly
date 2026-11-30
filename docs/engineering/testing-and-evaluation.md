# Testing and diagnostic evaluation

**Status:** Evaluation strategy. Vitest scenario and route-integration suites cover deterministic safety, outcomes, request limits, hostile user text with the mock provider, malformed provider output, anonymous session lifecycle, and rejection of unlisted answers at the phone and router risk gates. Route integration now also guards the opening question and answer labels for plain-language clarity. Playwright covers the main computer path, malformed API session data, unsure-device safety paths, a mobile viewport and Android phone emulation, hostile HTML rendering, phone data-cost consent, the router-restart risk gate, and landing, phone-consent, restart-confirmation, and final-results screens with axe-core. The default Turbopack production build still has a host limitation; details are recorded below. Live-model prompt-injection evaluation, wider browser/device coverage, manual assistive-technology review, deployment-level behavior, and release evaluations remain open.

## Test layers

| Layer | What it proves | Early examples |
|---|---|---|
| Unit | Small deterministic rules behave as intended | State transitions, risk policy, question eligibility, schema validation, session ownership helpers. |
| Integration | Modules work together at service boundaries | Route validation, anonymous session lifecycle, database persistence/version checks, provider adapter normalization, rate limits, deletion flow. |
| End-to-end | A user can complete the important product journey | Intake → question → answer → hypotheses → safe step → outcome report. |
| AI evaluation | Model-assisted behavior is useful and safe across fixed cases | Relevant questions, plain language for nontechnical users, one-step guidance, outcome checks, evidence fidelity, calibrated language, risk explanations and confirmation gates, schema validity, out-of-scope response. |
| Security / resilience | Failure and adversarial inputs do not bypass controls | Prompt injection, unsafe HTML rendering, unauthorized session access, malformed outputs, provider timeout, throttling. |
| Accessibility | People can use the experience with assistive technology | Keyboard-only journey, labels, contrast, zoom/reflow, focus order. |

Vitest is configured for deterministic unit and scenario tests; run the suite with `npm test`. Vite 6 is pinned as its peer dependency to keep the test tools compatible with the repository's documented Node 20.9 minimum. Playwright and axe-core provide browser end-to-end and automated accessibility checks; install the headless browser with `npx playwright install chromium --only-shell`, then run `npm run test:e2e`.

## Local verification record

**Date:** 2026-11-30

**Results:** `npm test` passed (50 tests); `npm run test:e2e` passed (18 desktop Chromium tests and 1 Android phone-emulation test); `npm run lint`, `npx next typegen`, and `npx tsc --noEmit` passed. `npx next build --webpack` passed and generated all routes. The default `npm run build` (Turbopack) last failed on this host on 2026-11-29 when Turbopack could not create a subprocess or bind a port (`Operation not permitted`). The Webpack build verifies production compilation; the Turbopack host limitation remains unresolved. `git diff --check` reported no whitespace errors. Before this review, GitHub Actions CI run 5 passed on commit `4c58fef`; the local checks here do not verify the remote environment.

## Accessibility review record

**Date:** 2026-11-30

**Method:** Focused Playwright Chromium keyboard walkthrough and axe-core scans. The browser suite followed the description, start action, current question, answer choices, and final new-check action. It also inspected the answer-error alert and its association with the current question, the risk explanation group, and result/status content. Axe-core ran on landing, phone-consent, router-restart-confirmation, and final-results screens.

**Finding and fix:** The computed focus outline was translucent green and had 1.87:1 contrast against the white prompt surface in Chromium. The shared keyboard focus and programmatic question focus now use the darker brand green (#2d5c43; 7.71:1 against white). A browser regression check calculates the outline contrast and requires a 3:1 ratio and at least a 2-pixel outline for the start button, current question, and answer choices.

**Limitations:** This was an automated browser and axe-core review, not a screen-reader or manual assistive-technology review. It does not establish usability across screen readers, browsers, operating systems, or zoom settings.

## Screen-reader semantics review record

**Date:** 2026-11-30

**Method:** Inspected the current prompt and choice-group names, the question's risk and instruction descriptions, validation alerts, focus changes, transcript live region, status message, result summary, and document order in the rendered UI. The existing keyboard browser test follows the prompt into the final outcome. Orca 48.1 is installed, but the environment did not allow connection to the AT-SPI session bus; no spoken screen-reader output was reviewed.

**Finding and fix:** The possible-causes list changes as each answer updates the evidence, but its list items were not live regions. A screen-reader user who stayed on the next prompt could miss which cause changed and why. Each cause item now announces its own complete update politely, so changes remain associated with the cause name without rereading the entire list. The browser regression follows a cause from “still possible” to “less likely” and checks its live-region semantics.

**Automated results:** The focused keyboard regression passed, and the full Playwright suite passed (19 tests). Existing axe-core scans passed on the landing, phone-consent, router-restart-confirmation, and final-results screens. `npm test` passed (50 tests), `npm run lint` passed, `npx next typegen` and `npx tsc --noEmit` passed, and `npx next build --webpack` passed. The Webpack build required permission for Next.js to start its TypeScript helper process; its first restricted attempt could not parse the helper's empty output.

**Limitations:** Verification was limited to the browser's rendered accessibility semantics and automated checks. It does not establish Orca speech behavior or behavior with other screen readers; a manual assistive-technology review remains open.

## Evaluation set

Create synthetic, reviewed cases for the selected home Wi-Fi issue. Each case should include the initial report, relevant hidden facts revealed only when asked, plausible competing causes, expected high-value questions, unsafe or irrelevant actions, and an outcome signal. Include ambiguous cases where the correct behavior is to ask or state uncertainty rather than guess. Review whether a person without a technical background can understand the questions and steps; verify that the experience offers one step at a time, checks whether that step worked before proceeding, starts with safe and reversible checks, and explains the risk and asks for confirmation before a recommendation that could delete data, weaken security, or cost money.

The first build slice is [home Wi-Fi connected, no internet](../product/journeys/home-wifi-connected-no-internet.md). Its example cases cover a single failing service, a single affected device, a shared network/provider issue, missing evidence, risk gates, and unresolved outcomes. Use fictional examples during development and evaluation; real user conversations are not approved for external provider use until provider terms and sharing limits are reviewed and approved.

## Local prototype walkthrough record

**Date:** 2026-11-28

**Method:** Manual browser walkthrough of the local mock-backed prototype using fictional details. This is limited review evidence, not an automated test result or a release evaluation.

The first walkthrough followed a phone user who skipped the online test because of possible mobile-data charges, had no second device available, knew of no provider outage, could not interpret the router lights, and declined the optional router restart. The prototype explained possible cellular charges before offering the phone test, allowed the user to skip without changing settings, continued with non-phone checks, explained the router restart interruption, and ended unresolved without asserting a cause or recommending a reset. The final response summarized uncertainty and suggested provider support.

The review also found that the conversation panel's fixed height created a nested scrollbar and could hide later guidance on a narrow viewport. The panel was changed to use normal page scrolling, and the final response and hypothesis panel were visually reviewed afterward.

Follow-up walkthroughs covered three more paths: a familiar service opened, so the app-specific cause became more likely and Rootly did not suggest a router restart; multiple devices failed and the user reported a provider outage, so Rootly kept the result unresolved, described the provider cause as more likely, and advised against router changes; and Wi-Fi reconnection was followed by a user-reported success, which was labeled as reported improvement rather than proven causation. Phone walkthroughs confirmed that Rootly explains possible mobile-data charges before both online checks: the initial test while Wi-Fi remains on, and the post-reconnection verification after a user-confirmed Wi-Fi toggle. The separate Wi-Fi-toggle warning also remained in place. In the latter path, skipping the verification because the user was unsure or did not agree ended unresolved, stated that the result could not be confirmed, and avoided asking the user to find or change advanced settings.

The first follow-up case exposed an intake gap: “internet pages will not load” was initially treated as unsupported. The local issue matcher was broadened to recognize common negated forms such as “will not load,” and the same fictional phrase then entered the Wi-Fi journey. This matcher remains a narrow local-preview filter, not general natural-language understanding.

These browser walkthroughs used fictional descriptions and selected mock answers. They reviewed UI copy and deterministic transitions only; no real device, phone data, router, provider, or internet connection was tested or changed. The Vitest scenario suite checks supported everyday-language intake, phone mobile-data consent gates, Wi-Fi-toggle and verification behavior, rejection of unlisted answers at phone and router risk gates, router-restart confirmation, provider-outage handling, reported-improvement wording, invalid and post-stop answers, malformed and rejected provider output, and back navigation. Route-integration cases cover start, answer, back, stop, and close handlers with the mock provider, including malformed or oversized JSON bodies, rejected and concurrent answers, hostile user text, input-length limits, independent sessions, missing sessions, session removal, and `no-store` headers on responses containing session views. Playwright exercises a keyboard-driven computer journey, a narrow viewport, Android phone emulation, active-session browser-storage checks, explicit UI session closure and deletion, hostile HTML rendering, and both repeated phone data-cost safeguards; axe-core scans the landing, phone-consent, and final-results screens against WCAG A/AA criteria. A GitHub Actions workflow is configured to run lint, type checking, unit/integration tests, browser/accessibility checks, and build on pushes to `main` and pull requests. The first remote run exposed missing generated Next.js types; after adding type generation before TypeScript checking, run 2 passed on commit `4e95b00`. Wider browser/device coverage, manual assistive-technology review, live-model prompt-injection behavior, and production deployment behavior remain unevaluated. These suites provide an initial regression baseline, not a release evaluation.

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
