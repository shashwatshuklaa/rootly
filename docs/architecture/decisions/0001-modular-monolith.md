# ADR 0001: Start with a modular monolith

- **Status:** Accepted planning baseline
- **Date:** 2026-11-28

## Context

Rootly needs a web experience, a structured diagnostic workflow, persistence, and server-side AI calls. The repository is empty, and there is no usage evidence that justifies distributed services.

## Decision

Begin with one deployable application organized into explicit product and domain modules. Keep UI, diagnostic rules, persistence, safety policy, and AI provider adapters behind clear boundaries.

## Consequences

The first version has fewer services to deploy and operate. Module boundaries and tests must prevent the monolith from becoming an undifferentiated codebase. Separate services may be considered when scale, reliability, or team ownership creates a measurable need.

## Reconsider when

A module needs independent scaling or release cadence, has distinct security/compliance requirements, or creates a reliability boundary that cannot be handled inside the application.
