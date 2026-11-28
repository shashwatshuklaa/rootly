# System architecture

**Status:** Proposed production design based on the modular-monolith direction. A local Next.js prototype now demonstrates the first journey with in-memory state and a mock provider; there is no production infrastructure, database, or real provider integration.

## Architecture choice

Start as a modular monolith: one web application, one relational database, and clear internal modules. This keeps deployment and operations tractable while making boundaries explicit enough to change later. A separate API service, worker service, queue, cache, or workflow engine needs a concrete requirement before adoption.

## Logical components

```text
Browser
  └─ Next.js web application (React + TypeScript)
       ├─ Product UI and session interaction
       ├─ Request validation and authorization boundary
       ├─ Diagnostic application workflow
       │    ├─ Domain policy and safety checks
       │    ├─ Session / question / evidence / hypothesis / action modules
       │    └─ AI provider interface (server only)
       └─ PostgreSQL persistence
```

This is a conceptual boundary map, not a decided folder layout or deployment diagram. Keep domain rules and state transitions out of UI components. Keep provider-specific request formats out of the diagnostic domain. Every request that reads or changes a session must be authorized by the server.

## Main responsibilities

- **Web experience:** capture the issue, render questions and results, allow corrections, and collect outcome feedback.
- **Application boundary:** validate input, enforce session ownership, apply rate limits and safety gates, and call domain services.
- **Diagnostic domain:** determine valid states and transitions; manage facts, questions, hypotheses, evidence, and actions.
- **Safety policy:** classify risk and constrain what content or steps may be shown.
- **AI adapter:** translate a bounded task to a selected provider and return normalized output.
- **Persistence:** store structured session state and a traceable event history in PostgreSQL.

## Request flow

1. Validate and authorize the incoming request.
2. Load the current session version and relevant facts.
3. Run deterministic policy checks before any model call.
4. Ask the model for a single bounded structured task when needed.
5. Parse and validate the result, reject invalid or disallowed transitions, then apply deterministic policy again.
6. Persist the accepted change with a session version check and audit event.
7. Return only the user-facing fields needed by the client.

The model never writes to the database, changes permissions, selects arbitrary providers, or executes commands. See [diagnostic workflow](diagnostic-workflow.md), [data model](data-model.md), and [AI provider architecture](ai-provider.md).

## Reliability and observability direction

Use bounded timeouts, request identifiers, safe retries for idempotent operations, and provider failure handling. Log operational metadata and decision identifiers without logging secrets or unnecessary user content. Add distributed tracing or background processing when measured needs justify the added operational burden. Define availability targets only after the deployment model and user expectations are known.
