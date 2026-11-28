# Diagnostic workflow

**Status:** Proposed workflow model; state transitions are application-controlled.

## Session states

```text
intake → clarifying → evaluating → action_ready → guiding → verifying
   └──────────────→ paused / stopped / out_of_scope
verifying → evaluating (new evidence) | resolved_reported | unresolved | stopped
```

`resolved_reported` means the user reported improvement. It is not proof that a proposed action caused the improvement. A session may pause or stop from any active state. The server validates all transitions; a model cannot select a transition directly.

## Diagnostic cycle

1. **Intake:** record the user's description as a report, not as a verified fact.
2. **Triage:** check the domain and risk policy. Route unsupported or high-risk issues to the approved safe response.
3. **Clarify:** identify uncertainties that could change the next step and ask a concise, relevant question in plain language. Do not assume the user knows technical terms; explain a term when it is needed. Be patient if the user is unsure, and allow “I don't know,” skip, correction, and stop paths.
4. **Form hypotheses:** record a bounded set of plausible explanations and what observations would support or weaken each.
5. **Evaluate evidence:** link user-provided observations to hypotheses; preserve contradictions and missing information.
6. **Choose next step:** start with a safe, reversible test that can distinguish between plausible explanations.
7. **Guide:** explain one step at a time in plain language, including its purpose, expected result, prerequisites, and risk. Do not move on to another step until the user has had a chance to report what happened.
8. **Verify:** after each step, ask whether it worked and what the user observed. Record the outcome, update evidence, and choose the next step based on that report.

## First-slice contract: home Wi-Fi with no internet

The [home Wi-Fi journey](../product/journeys/home-wifi-connected-no-internet.md) is the first scenario used to build and evaluate the general diagnostic workflow. It is not a separate solver implementation or a requirement to maintain a fixed catalog of every possible issue and answer. The workflow uses the same report, question, hypothesis, evidence, recommendation, and outcome concepts for this and later supported cases.

For this slice, the application must be able to:

- preserve the user's report separately from facts learned through clarification;
- keep competing explanations and link observations that support, weaken, or do not distinguish them;
- choose a relevant clarification or one safe check from the current evidence, with the journey's safety rules enforced by application policy;
- record a check as completed, skipped, unavailable, or inconclusive, and ask for its result before advancing;
- explain the specific risk and collect explicit confirmation before guiding the user to carry out the journey's gated actions; and
- finish with user-reported resolution, unresolved, stopped, or out-of-scope status without claiming an unverified cause.

The journey provides concrete behavior and evaluation examples. The application workflow and state transitions remain reusable and application-controlled; case-specific guidance cannot bypass shared safety policy.

## Question selection

Question choice is a product workflow, not free-form model autonomy. Candidate ranking factors are: relevance to unresolved uncertainty, likely ability to change the next step, user burden, sensitivity, and safety. Ask only when the expected benefit justifies the burden. Use patient, everyday language and do not assume technical knowledge. Allow “I don't know,” skip, correction, and stop paths.

## Hypothesis and evidence records

Each hypothesis should contain a short description, current qualitative status, supporting evidence references, conflicting evidence references, missing evidence, and a concise rationale. Do not present calibrated numeric likelihoods until a domain-specific calibration and evaluation process supports them. Keep provenance on each item: user statement, system observation if later introduced, or model inference.

## Actions and state changes

An action is a step for the user to consider, not a tool call. Rootly should start with safe, reversible steps and explain expected observations in plain language. Before recommending a step that could delete data, weaken security, or cost money, explain the specific risk and ask the user to confirm. Confirmation to consider the recommendation does not mean the user has carried it out. Other destructive, irreversible, privileged, or production-changing steps also require risk explanation and explicit confirmation under product policy. The model cannot execute shell commands or contact external systems.

## Invalid model output

Malformed, incomplete, policy-violating, or out-of-schema output does not change state. The application should retry only within defined limits or fall back to a safe clarification/error response. Preserve the previous valid session state.
