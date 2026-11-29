# Engineering standards

**Status:** Baseline for implementation. The local app, TypeScript, ESLint, Vitest, and Playwright suites are configured. Lint, type checking, tests, browser/accessibility checks, and the Webpack production build passed locally on 2026-11-30. The first GitHub Actions run exposed missing generated Next.js types; after adding type generation before TypeScript checking, run 2 passed on commit `4e95b00`.

## Code and design

- Use TypeScript with strict settings and clear module boundaries.
- Keep domain behavior independent of UI and provider SDK details.
- Validate untrusted input at runtime; static types alone do not validate external data.
- Make session states, error cases, permissions, and side effects explicit.
- Favor small changes with focused tests and clear acceptance criteria.
- Avoid dependencies and infrastructure without a concrete requirement.
- Document significant trade-offs in an ADR; update or supersede the record when a decision changes.

## Security and privacy

- Follow secure defaults, least privilege, data minimization, and defense in depth.
- Never commit secrets. Keep provider credentials on the server.
- Do not place sensitive user content, tokens, or full prompts in ordinary logs.
- Review authentication, authorization, retention, deletion, and provider data handling as product requirements, not later cleanup.
- Treat logs and model responses as untrusted content; do not execute generated commands.

## Change workflow

1. Read the relevant requirements, safety policy, and ADRs.
2. State the intended change and identify touched data, APIs, permissions, and safety boundaries.
3. Make the smallest cohesive change.
4. Run the checks that exist and report exact outcomes; never claim unrun checks passed.
5. Review the diff for correctness, privacy, access control, security, accessibility, and consistency.
6. Update docs, tests, and ADRs alongside behavior changes.
7. Keep commits focused and descriptive. Do not push until the founder approves.

## Delivery and operations

Start with a repeatable local development path and automated checks in GitHub Actions when application code exists. Define deployment, backups, restore testing, monitoring, support, and incident ownership before operating a production service. Do not select paid services or make purchases without explicit approval.

## Documentation conventions

Mark decisions as **Accepted**, **Proposed**, or **Open**. Add a “last checked” date to research that can change. Link to primary sources, avoid copying standards text unnecessarily, and keep open questions visible. Architecture decisions use short Markdown records with context, decision, status, consequences, and reconsideration triggers.
