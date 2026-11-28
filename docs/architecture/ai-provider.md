# AI provider architecture

**Status:** The backend-owned provider boundary is established direction. Provider, model, budget, and data-processing terms are unresolved.

## Boundary

The diagnostic domain calls a provider-neutral interface for bounded tasks such as summarizing a report, proposing clarifying questions, or drafting hypotheses. Provider-specific SDK calls stay behind server-side adapters. The browser never receives provider credentials or chooses an unrestricted model.

Conceptually, an adapter accepts a typed task and returns a normalized result plus safe operational metadata (provider/model identifier, latency, token or usage count if available, and a request correlation ID). It must not return executable authority.

In the local prototype, the start route treats the adapter result as untrusted and accepts only an object with exactly two fields: a non-empty `message` string and a non-empty `question` string. It trims both strings before creating a session. Extra fields, malformed output, or a rejected call fail closed with a generic retryable error. This is only a minimal runtime check for the opening turn; no external provider is connected, and a schema library, output-size, timeout, retry, and spending limits remain open.

## Controls

- Validate every response against a strict runtime schema (Zod is the leading candidate).
- Apply deterministic product policy before and after model generation.
- Treat user text and pasted logs as untrusted data, including prompt-injection content.
- Do not enable arbitrary tool use, shell access, browser access, or model-directed external actions.
- Limit input size, output size, retries, latency, and request/session spending.
- Keep provider keys server-only; redact secrets and sensitive content from logs.
- Version prompts, schemas, model configuration, and evaluations so behavior can be reproduced.
- Fail closed to a safe clarification or retryable error when output cannot be validated.

## Provider count and routing

Keep the interface capable of supporting more than one provider, but start with one provider unless evaluation or availability needs show a second is justified. The earlier standalone specification proposed two vendors and intelligent routing; that is an unapproved option, not the current decision. Do not send duplicate user content to multiple providers by default. Any fallback must have an explicit policy for data sharing, cost, failure modes, and provider retention.

## Data sent to providers

No provider has been selected and the complete data-sharing policy remains open. One restriction is established: do not send real user conversations to an external provider until its terms have been reviewed and the allowed sharing has been approved. Before enabling a provider, document what fields are sent, purpose, retention, training use, region, subprocessors, deletion behavior, contractual terms, and cost controls. Minimize or redact personal information where practical. Do not promise that a provider does not retain or train on data without verifying the applicable plan and contract.

For local development and evaluation, use a mock implementation of the provider interface with fictional fixtures. Do not require a live provider key for local setup. Connecting a real provider also waits for a provider selection and an agreed spending limit.

## Selection gate

Compare candidates on structured-output reliability, domain task quality in Rootly's own evaluations, latency, availability, pricing under an agreed cap, data terms, region, retention, security posture, and operational fit. Re-check current documentation and terms at selection time. No dependency is added by this architecture note.
