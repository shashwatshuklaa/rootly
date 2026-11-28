# ADR 0004: Keep diagnostic state transitions explicit and application-controlled

- **Status:** Accepted planning baseline
- **Date:** 2026-11-28

## Context

Rootly's defining behavior is a multi-step investigation with questions, hypotheses, evidence, actions, and outcome verification. An unconstrained model response must not silently advance or rewrite an investigation.

## Decision

Represent workflow states and allowed transitions explicitly in application logic. Treat model results as untrusted proposed data; validate structure and policy before applying changes. Do not introduce a separate workflow orchestration framework for the first release.

## Consequences

Transitions can be tested deterministically and invalid output can be rejected without losing the last valid session state. The application owns retries, pause/stop handling, and concurrency. A workflow platform can be evaluated later if durable execution needs justify its cost.

## Reconsider when

Long-running sessions, retries, scheduling, or failure recovery become too complex to maintain reliably within the application.
