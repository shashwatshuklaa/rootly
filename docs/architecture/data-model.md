# Data model

**Status:** Proposed relational model for PostgreSQL and the first home Wi-Fi slice. This is a conceptual schema; table names, exact columns, ORM, anonymous-session access mechanism, and retention schedule remain open.

The local preview uses an in-memory session map with a 60-minute inactivity timeout; that prototype behavior does not select a production schema or retention schedule.

PostgreSQL is the established database direction. The earlier standalone specification proposed MongoDB, but that was not adopted and conflicts with the project baseline. The data below is intentionally expressed as entities and relationships rather than provider-specific migration code.

## Core entities

| Entity | Purpose | Important fields / relationships |
|---|---|---|
| `User` | Not required for the first version, which starts sessions without accounts; possible future identity if accounts are later approved | No first-version account record. If added later, internal ID and created time; session ownership must be enforced server-side. |
| `DiagnosticSession` | Current investigation and lifecycle | ID, anonymous access reference (design open), state, domain label, created/updated time, version, retention/deletion state. |
| `ProblemReport` | Initial issue and corrected summary | Session ID, text, provenance, revision, created time. Avoid storing duplicate raw content without a need. |
| `Question` | Question asked during the workflow | Session ID, prompt, purpose, response type, state, policy/version metadata. |
| `Answer` | User's response or skip/correction | Question ID, session ID, content, provenance, created time. |
| `Hypothesis` | A possible explanation | Session ID, description, qualitative status, rationale, revision. |
| `EvidenceItem` | Observation that informs the investigation | Session ID, source type, content/reference, sensitivity marker, provenance, created time. |
| `HypothesisEvidence` | Link between evidence and hypothesis | Evidence ID, hypothesis ID, relationship (supports / weakens / context), explanation. |
| `RecommendedAction` | Suggested user-performed check or fix | Session ID, purpose, prerequisites, risk tier, confirmation requirement, status, sequence. |
| `Outcome` | User report after a step | Action/session ID, result, improvement report, notes, created time. |
| `SessionEvent` | Append-oriented audit trail of meaningful changes | Session ID, event type, actor class, state/version, policy and prompt version identifiers, timestamp. Do not copy secrets or full prompts into events. |

Relationships should be constrained with foreign keys and transactions where one logical change spans multiple records. Use optimistic version checks to prevent concurrent answers from silently overwriting a newer session state. Index by session ID, owner ID where applicable, and timestamps needed for expiry and history views.

## Data handling principles

- Store only information needed to provide and improve the service.
- Keep identity data separate from diagnostic content where practical.
- Record source and revision so a user can correct extracted or inferred facts.
- Do not store provider credentials in session records.
- Treat deletion and expiry as end-to-end operations covering derived records, external storage if later added, and backups according to a documented policy.
- Decide whether full content needs persistence only after anonymous-session lifecycle, provider sharing, export, and retention requirements are resolved.
- Use fictional examples for development and evaluation. Do not send real user conversations to an external provider until provider terms and allowed sharing have been reviewed and approved.

## Open choices

ORM and migration workflow (Prisma vs Drizzle), anonymous-session access and recovery design, retention periods, content encryption/key management, export format, and deletion behavior for backups need design review before persistence implementation. Binary file storage is excluded from the initial text-only scope.
