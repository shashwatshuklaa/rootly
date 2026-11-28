# Development roadmap

**Status:** Proposed sequence. No calendar estimates are committed. Application implementation starts only after the documentation is reviewed and the blocking product choices are resolved.

| Milestone | Outcome | Exit criteria |
|---|---|---|
| 1. Product and safety decisions | Confirm the first issue family within common everyday technology support, detailed action boundaries, session/account mode, data/provider rules, and success measure. | Decisions recorded; supported and excluded cases are testable; safety owner/reviewer identified. The initial audience and problem area are established in the product docs. |
| 2. Architecture and data contracts | Finalize module boundaries, PostgreSQL schema, ORM, state model, provider contract, and ADRs. | Contracts reviewed; threat/data-flow diagrams align with decisions; no unowned critical question blocks implementation. |
| 3. Application foundation | Create the web application, local setup, validation, persistence, CI, and minimal security baseline. | Clean setup documented; automated checks run; no real user data or live model key required for local development. |
| 4. Text diagnostic vertical slice | Deliver one user journey for one selected everyday technology issue family, designed for people without technical backgrounds. | Adaptive questions and guidance use plain language; the user receives one safe, reversible step at a time, can report whether it worked before the next step, and receives an explanation and confirmation gate before any step that could delete data, weaken security, or cost money. Competing hypotheses, evidence, and uncertainty are visible. |
| 5. Safety and quality evaluation | Add scenario suite, adversarial inputs, and failure handling. | Critical cases pass; unsafe state transitions are rejected; regressions are reproducible. |
| 6. Privacy and account controls | Implement only the account/guest choice that is approved. | Ownership, retention, export/deletion, provider-sharing disclosures, and incident processes are verified. |
| 7. Limited pilot readiness | Establish operational limits, support, monitoring, and release gates. | Provider and hosting terms approved; spend caps, rollback, security review, and quality targets met. |
| 8. Expand carefully | Add new technical cases, provider fallback, or input modes based on evidence. | Each expansion has a clear user need, data/safety review, and evaluation coverage. |

The order can be adjusted when a decision or evaluation provides new evidence. Do not add voice, image, document, vector search, a workflow engine, or microservices as a proxy for product progress.
