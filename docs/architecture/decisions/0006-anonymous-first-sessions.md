# ADR 0006: Start sessions without account creation

- **Status:** Accepted first-version direction; session lifecycle details open
- **Date:** 2026-11-28

## Context

The initial audience includes people without a technical background. Requiring an account would add a step before they can try a short troubleshooting session. The first version is intended to let a user begin without creating an account.

## Decision

Support anonymous diagnostic sessions without requiring account creation in the first version. Keep session access checks on the server. Do not make an account system a prerequisite for the first home Wi-Fi troubleshooting journey.

## Consequences

The first version must not rely on a `User` record to start or continue a session. The session access mechanism, recovery behavior, expiry, persistence, and deletion experience still require design before implementation. Anonymous access does not remove the need to prevent one user from accessing another user's session.

## Reconsider when

User research or product requirements show that cross-device recovery, history, or another capability requires accounts, and the privacy and security costs are understood.
