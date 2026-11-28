# ADR 0003: Use PostgreSQL; ORM selection open

- **Status:** PostgreSQL accepted direction; ORM selection open
- **Date:** 2026-11-29

## Context

Rootly's diagnostic records have relational connections among sessions, questions, answers, evidence, hypotheses, recommendations, and outcomes. PostgreSQL is the accepted database direction. The project needs a TypeScript-compatible schema and a migration workflow that keeps SQL changes reviewable and supports transactions and database constraints.

The documented Node.js baseline is 20.9. Prisma ORM 7 is supported but its current documented minimum is Node.js 20.19; Prisma ORM 8 remains a release candidate and requires Node.js 22.18 or newer. Drizzle's stable release line offers a TypeScript schema, PostgreSQL support, and generated SQL migration files. These are relevant trade-offs, not a completed selection.

## Decision

Use PostgreSQL as the planned primary database. The ORM is not selected. Drizzle is a candidate because its documented TypeScript schema and generated SQL migration workflow fit the proposed need for reviewable database changes. Prisma remains a candidate with a different schema and generated-client workflow. The choice needs your review before dependencies or persistence code are added.

Do not install database packages or add persistence in this decision. Defer that work until the anonymous-session access, retention, deletion, and persistence requirements are resolved.

## Consequences

- If Drizzle is selected, its TypeScript schema and SQL migration workflow would make schema changes directly reviewable. Its application-level relation declarations do not create foreign-key constraints, so those would need to be declared explicitly.
- Prisma ORM 7 is an alternative; its supported minimum Node.js version is higher than the project's documented baseline.
- No dependencies are added. Exact versions, driver, and migration commands remain open until a tool is selected and persistence work is authorized.

## Reconsider when

Choose one ORM after reviewing the trade-offs against Rootly's query, migration, transaction, deployment, and maintenance needs. Re-check release status before implementation.

## Research checked

**Last checked:** 2026-11-29. This comparison concerns current upstream documentation; verify versions and release status again before installing packages.

- [Drizzle schema declaration](https://orm.drizzle.team/docs/sql-schema-declaration) describes TypeScript schema definitions as the source for queries and migrations.
- [Drizzle migrations](https://orm.drizzle.team/docs/migrations) documents generating SQL migration files, reviewing them, and applying them as a separate step.
- [Drizzle relations](https://orm.drizzle.team/docs/relations) distinguishes application-level relations from PostgreSQL foreign-key constraints.
- [Drizzle PostgreSQL setup](https://orm.drizzle.team/docs/get-started-postgresql) documents PostgreSQL support through Node.js drivers.
- [Drizzle ORM releases](https://github.com/drizzle-team/drizzle-orm/releases) lists the stable 0.45.4 release separately from the 1.0 release candidates.
- [Prisma ORM release status](https://www.prisma.io/docs/orm/release-status) marks Prisma ORM 8 as a release candidate; [Prisma ORM 7 upgrade requirements](https://www.prisma.io/docs/guides/upgrade-prisma-orm/v7) document Node.js 20.19.0 as its minimum.
