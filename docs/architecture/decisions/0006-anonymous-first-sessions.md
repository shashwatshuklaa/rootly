# ADR 0006: Start sessions without account creation

- **Status:** Accepted first-version direction; local-preview lifecycle selected; production lifecycle open
- **Date:** 2026-11-28

## Context

The initial audience includes people without a technical background. Requiring an account would add a step before they can try a short troubleshooting session. The first version is intended to let a user begin without creating an account.

## Decision

Support anonymous diagnostic sessions without requiring account creation in the first version. Keep session access checks on the server. Do not make an account system a prerequisite for the first home Wi-Fi troubleshooting journey.

## Consequences

The first version must not rely on a `User` record to start or continue a session. In the local preview, sessions are held in memory, are not resumable after refresh or tab close, expire after 60 minutes without activity, and close immediately when ended or replaced by a new check. This is not a production retention or recovery decision. Production session access, expiry, persistence, recovery, and deletion behavior remain open. Anonymous access does not remove the need to prevent one user from accessing another user's session.

## Reconsider when

User research or product requirements show that cross-device recovery, history, or another capability requires accounts, and the privacy and security costs are understood.
