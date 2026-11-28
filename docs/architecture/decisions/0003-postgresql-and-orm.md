# ADR 0003: Use PostgreSQL; defer ORM selection

- **Status:** PostgreSQL accepted direction; ORM open
- **Date:** 2026-11-28

## Context

Diagnostic sessions relate to questions, answers, evidence, hypotheses, actions, and outcomes. The project baseline names PostgreSQL. A separate, unapproved specification proposed MongoDB, but the current project direction is relational and PostgreSQL-based.

## Decision

Use PostgreSQL as the planned primary database. Choose one TypeScript ORM/migration workflow—Prisma or Drizzle—after modeling the initial entities and comparing developer workflow, migrations, and operational fit. No ORM is selected or installed yet.

## Consequences

Foreign keys, transactions, and relational queries can express core session relationships. The schema must still be designed for retention, correction, access control, and safe deletion. The standalone MongoDB proposal is not the active database decision.

## Reconsider when

Observed access patterns or a specific product requirement show that PostgreSQL no longer fits better than a documented alternative.
