# Product vision and requirements

**Status:** Planning baseline. The product direction is established. The home Wi-Fi connected/no-internet journey is the selected first case; additional issue families and detailed acceptance thresholds remain open.

## Vision

Rootly helps people understand a problem, investigate possible causes, and decide what to try next. It is a structured diagnostic guide, not a general chat wrapper and not an authority that claims certainty.

For an initial report such as “my website stopped working,” Rootly should:

1. Restate the problem and identify missing context.
2. Ask focused follow-up questions.
3. Maintain multiple plausible hypotheses.
4. Relate observations to hypotheses, including conflicting evidence.
5. Explain uncertainty and what information could change the assessment.
6. Suggest safe, prioritized checks and solutions.
7. Guide the user through an agreed step.
8. Ask what happened and record whether the issue improved.

The long-term audience is everyone, with more domains and input types added over time. The initial audience is people without a technical background. The first product is a web application for text-based help with common everyday technology issues, including internet connectivity, device setup, and common phone or computer problems.

## Product principles

- Investigate before recommending when missing information could change the advice.
- Distinguish user-reported facts, extracted content, and model inferences.
- Present hypotheses as possibilities and explain the evidence behind them.
- Prefer reversible, low-risk checks before disruptive actions.
- Guide patiently in plain language; do not assume technical knowledge.
- Work through one troubleshooting step at a time and check whether it worked before choosing what to do next.
- Before recommending a step that could delete data, weaken security, or cost money, explain the risk and ask the user to confirm.
- Let users correct information, skip questions, stop, and review next steps.
- Treat a user-reported improvement as an outcome signal, not proof of causation.
- Keep policy and workflow decisions under application control.
- Expand only when usefulness and safety can be evaluated for the new scope.

## Product requirements

| ID | Requirement | Acceptance intent |
|---|---|---|
| P-01 | Start a text investigation | A user can describe a technical problem in ordinary language. |
| P-02 | Ask adaptive questions | Each question addresses a relevant information gap in plain language; users can skip or correct prior answers without needing technical knowledge. |
| P-03 | Track competing causes | The system shows plausible hypotheses and supporting, weakening, or missing evidence. |
| P-04 | Explain uncertainty | Results avoid unsupported numeric probabilities and categorical certainty. |
| P-05 | Recommend prioritized steps | Start with safe, reversible steps. Explain each step in plain language, including its purpose, expected observation, and relevant risk or prerequisite. Before recommending a step that could delete data, weaken security, or cost money, explain the risk and ask the user to confirm. |
| P-06 | Guide and verify | Guide the user patiently through one step at a time, check whether each step worked before proceeding, and update the investigation from the user's report. |
| P-07 | Enforce safety boundaries | Out-of-scope or high-risk content is handled according to deterministic product policy. |
| P-08 | Protect personal data | Collection, storage, provider sharing, retention, export, and deletion are explicit before launch. |

The [home Wi-Fi connected/no-internet journey](journeys/home-wifi-connected-no-internet.md) is the selected first case. Additional issue families and detailed product acceptance thresholds remain open and will be refined as the journey is evaluated.

## Measures of usefulness

The initial evaluation should measure whether Rootly asks relevant questions, represents evidence fairly, gives safe next steps, and accurately records user-reported outcomes. Candidate product measures include user-rated usefulness, user-reported improvement after a step, time and number of questions to a useful next step, and correct handling of out-of-scope cases. These are candidates, not approved success targets. A reported improvement must not be presented as proof Rootly caused the improvement.

See [initial scope](initial-scope.md), [testing and evaluation](../engineering/testing-and-evaluation.md), and the [roadmap](../roadmap/development-roadmap.md).
