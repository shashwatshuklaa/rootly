# Initial release scope

**Status:** Product boundary baseline. The first build slice and session approach are selected; provider, retention, and release details remain open.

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

The first build slice is [a device connected to home Wi-Fi with no internet](journeys/home-wifi-connected-no-internet.md). This is one starting case for a general troubleshooting product, not a fixed catalog of prewritten problems and solutions. Other issue families can be considered after evaluating this journey. Internet connectivity, device setup, and common phone or computer problems remain in the broader initial problem area.

For the first version, users can start an anonymous session without creating an account. In the local preview, sessions stay in memory and expire after 60 minutes without activity; ending a session or starting a new check closes it immediately. This does not settle production persistence, retention, expiry, account access, or recovery. Development and evaluation use fictional examples. Do not send real user conversations to an external AI provider until its data terms have been reviewed and the allowed sharing has been approved.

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

- What content, if any, can be sent to an external AI provider, and for how long may it be retained? Real user conversations are not approved for provider sharing yet.
- Which provider and model may be used, and what request/session/monthly spending limits apply?
- What minimum release thresholds define success? The primary early outcome signal is whether users report that the issue was fixed.
- How long are anonymous sessions retained, and how can a user resume or delete one?
