# Initial release scope

**Status:** Product boundary baseline, with key details still to be decided.

## Included direction

- Long-term audience: everyone. Initial audience: people without a technical background.
- Everyday technology troubleshooting, including internet connectivity, device setup, and common phone or computer problems.
- Web application.
- Text input.
- Interactive diagnostic sessions with adaptive questions.
- Competing hypotheses, evidence evaluation, and plain-language uncertainty.
- Patient, plain-language guidance that does not assume technical knowledge; handle one step at a time and check whether each step worked.
- Start with safe, reversible recommendations. Before recommending a step that could delete data, weaken security, or cost money, explain the risk and ask the user to confirm.
- Backend-controlled AI access; model output is validated before it can affect session state.

The first detailed documented journey is [a device connected to home Wi-Fi with no internet](journeys/home-wifi-connected-no-internet.md). This documents one case; the first issue family to implement and the order of other cases remain open. Internet connectivity, device setup, and common phone or computer problems are in scope, not an approved priority order.

## Explicitly outside the initial release

- Medical, mental-health, legal, financial, or other high-consequence advice.
- Broad “diagnose anything” claims.
- Voice, image, or document input.
- Autonomous command execution, device control, or external actions.
- Multiple separately deployed services, a vector database, Redis, or a workflow platform without a demonstrated requirement.
- A production rollout or paid provider commitment before data handling, terms, and spending controls are approved.

## Release boundary and safety

Start with safe, reversible checks. Before recommending a step that could delete data, weaken security, or cost money, Rootly must explain the specific risk and ask the user to confirm. Confirmation to consider a recommendation is not confirmation that the user has carried it out. Rootly must never execute commands itself.

High-risk or out-of-scope requests need a safe response path. The exact technical-case taxonomy, escalation language, and prohibited action list require product review before launch.

## Decisions still open

- Which issue family within everyday technology support should be implemented first?
- Are sessions anonymous, account-based, or both?
- What content can be sent to an external AI provider, and for how long may it be retained?
- Which provider and model may be used, and what request/session/monthly spending limits apply?
- Which outcome measures and minimum release thresholds define success?
