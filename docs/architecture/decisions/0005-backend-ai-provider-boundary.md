# ADR 0005: Keep AI provider access behind a backend-owned interface

- **Status:** Accepted boundary; vendor and routing policy open
- **Date:** 2026-11-28

## Context

Rootly may use external models for bounded diagnostic tasks. Provider credentials, privacy policy, cost limits, and state transitions must remain under application control.

## Decision

Call models only from server-side code through a provider-neutral interface. Validate structured responses and apply product policy before they influence state. The initial provider, model, and whether a second provider is needed remain open decisions.

## Consequences

Provider-specific SDKs can be replaced without changing diagnostic domain rules. The adapter must not become an authority layer: models cannot execute commands, authorize access, or select arbitrary external tools. Data-sharing terms must be reviewed before sending user content.

## Reconsider when

Evaluations or availability requirements show a concrete need for routing or fallback, and provider data terms and additional costs are acceptable.
