# Security, privacy, and AI safety requirements

**Status:** Requirements baseline. Anonymous sessions without account creation are selected for the first version. Jurisdiction, session-retention details, provider, provider-sharing terms, and launch review remain open.

## Trust boundaries and threats

Treat all user input, pasted logs, URLs, copied code, and future attachments as untrusted. Content may contain secrets, personal data, malicious instructions, or misleading claims. Model output is also untrusted. The application, not the model, owns authorization, state transitions, safety policy, and external access.

Threat modeling should cover account/session takeover, insecure direct object access, injection and cross-site scripting, CSRF, abuse and denial of service, secret leakage, prompt injection, unsafe recommendations, provider compromise, data retention/deletion failures, and supply-chain vulnerabilities.

## Required controls before a public release

- Validate input at every server boundary; encode output for its rendering context.
- Authenticate and authorize every private resource access; test that users cannot read or mutate another user's sessions.
- Use secure session handling, CSRF defenses where applicable, rate limits, and abuse controls.
- Store secrets in a managed secret store; never commit credentials or return them to clients.
- Use least-privilege database and provider credentials, encrypted transport, and encrypted managed storage.
- Minimize data sent to external providers; define retention, export, deletion, and incident processes.
- Keep security-relevant audit events without copying sensitive user text into logs by default.
- Validate AI responses, apply deterministic safety checks, and reject invalid state changes.
- Prefer non-destructive diagnostic steps; do not execute arbitrary commands or let the model operate tools.
- Review dependencies and licenses before adding them; patch known vulnerabilities under a documented process.
- Perform an OWASP ASVS-based review appropriate to the actual release, plus AI-specific threat review.

## Risk and action policy

The initial audience is people without a technical background, seeking help with common everyday technology issues. Rootly should guide patiently, use plain language, and not assume prior technical knowledge. Policy should classify requests and candidate steps. Start with safe, reversible steps and check whether each one worked before moving on. Before recommending a step that could delete data, weaken security, or cost money, explain the specific risk and ask the user to confirm. Also apply risk explanation and explicit confirmation to other destructive, irreversible, privileged, or production-changing steps. Confirmation to consider a step does not mean it has been performed. Rootly does not execute commands in the initial design.

Requests outside the supported technical scope should receive a clear boundary response. High-consequence domains must not receive definitive diagnosis or individualized professional advice. Exact taxonomy, copy, and escalation paths require domain and safety review.

## Current local-preview data flow

These are observations about the local prototype, not a production privacy policy:

- The browser sends the problem description and later answers to the app's API. The server keeps the diagnostic session, including its messages and evidence, in a process-local in-memory map keyed by a generated UUID. The browser keeps the active view in React memory; it does not use cookies, `localStorage`, or `sessionStorage` for the session.
- The prototype uses a fixed mock provider. It does not send session content to an external AI service, and it does not write the session to a database.
- API responses that contain session data set `Cache-Control: no-store`. Explicitly ending a session or closing it when starting over removes it from the in-memory map immediately.
- Refreshing or closing the browser tab loses the browser's active session state and does not resume it later. The server-side entry expires after 60 minutes without activity; the session store schedules its removal and also rejects expired IDs on access. There is no database or browser storage in this preview.

This behavior is suitable only for the local preview. The 60-minute inactivity expiry is a local prototype rule, not a production retention policy or deletion guarantee. Durable recovery, production retention and deletion, and storage behavior for multiple application instances remain open.

## Privacy decisions required before provider use or launch

- Anonymous sessions are the first-version direction. The local preview uses the bounded lifetime described above; production expiry, recovery, and deletion behavior still need definition.
- What user content is persisted, for what purpose, and for how long.
- Development and evaluation use fictional examples. Do not send real user conversations to an external AI provider until its data terms have been reviewed and the allowed sharing has been approved.
- Whether and what content is sent to a selected AI provider beyond that restriction.
- Provider retention, training use, subprocessors, geographic processing, and deletion terms.
- User access, export, correction, deletion, and session-expiry behavior.
- Launch geography, age policy, and applicable legal review.

### Anonymous-session lifetime

For the local preview, sessions remain anonymous, in memory only, and non-resumable after refresh or tab close. They expire after 60 minutes without activity. Ending a session or starting a new check removes the prior session immediately. An expired session ID cannot read or change its session data, and the preview asks the user to start a new check.

Production retention, persistence, account access, recovery, and deletion behavior remain open. The following options describe future product choices and are not production decisions.

| Option | User experience | Additional decision or work |
|---|---|---|
| Keep sessions temporary and non-resumable | Refreshing or closing the tab loses the session. The server copy needs a cleanup rule. | Decide whether production uses an inactivity expiry and define the period and enforcement. |
| Expire after inactivity | An unfinished session is removed after an idle period. Expiry alone does not let a user resume after a refresh. | Choose the production idle period and define its enforcement and verification. |
| Let users resume later | A user can return to an unfinished session after leaving the page. | Choose a persistent store and a safe recovery/access method, then define expiry, deletion, and recovery behavior for that stored data. |

These are production design options to review, not additional decisions for the local preview.

## References

Use the [OWASP ASVS](https://owasp.org/www-project-application-security-verification-standard/) as a web security verification source and the [OWASP GenAI Security Project](https://genai.owasp.org/llm-top-10/) as an AI risk reference. These are inputs to threat modeling, not proof that a system is secure or legally compliant.
