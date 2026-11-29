# Rootly

Rootly is an AI-assisted diagnostic and problem-solving product in an early local prototype phase. The product is intended to help people investigate problems, compare plausible explanations with evidence, choose a safe next step, and check whether that step helped.

The repository contains the product documentation and a local web prototype for the first guided journey: a device connected to home Wi-Fi with no internet. The journey is powered by deterministic mock logic, not an AI model. It uses temporary in-memory sessions and does not connect to an AI provider or a database.

## Run locally

Use Node.js 20.9 or newer. Install the locked dependencies and start the development server:

```sh
npm ci
npm run dev
```

Open `http://localhost:3000`. Enter a description of the supported Wi-Fi issue to walk through its questions, safe checks, confirmation gates, and outcome summary. Other issue types receive a clear notice that they are not part of this first preview. Use fictional details. Refreshing or closing the browser tab loses the active view, while the server-side in-memory session expires after 60 minutes without activity. Ending the session or starting a new check closes it sooner. Sessions are not resumed after a refresh or tab close.

Run `npm test` for the deterministic journey, API-route, and request-validation tests. Run `npm run lint` and `npx tsc --noEmit` for lint and type checks.

For browser and accessibility checks, install Playwright's Chromium once with `npx playwright install chromium --only-shell`, then run `npm run test:e2e`.

## Start here

- [Product vision and requirements](docs/product/vision-and-requirements.md)
- [Initial release scope](docs/product/initial-scope.md)
- [System architecture](docs/architecture/system-architecture.md)
- [Diagnostic workflow](docs/architecture/diagnostic-workflow.md)
- [Data model](docs/architecture/data-model.md)
- [AI provider boundary](docs/architecture/ai-provider.md)
- [Security, privacy, and AI safety](docs/security/safety-and-privacy.md)
- [Open-source research catalog](docs/research/open-source-catalog.md)
- [Testing and evaluation](docs/engineering/testing-and-evaluation.md)
- [Engineering standards](docs/engineering/standards.md)
- [Development roadmap](docs/roadmap/development-roadmap.md)
- [Architecture decisions](docs/architecture/decisions/)

## Decision status

Documents distinguish user-established direction from recommendations and open questions. A proposal in these documents is not founder approval. Architecture decisions record the current planning baseline and can be superseded when new evidence or an explicit product decision warrants it.

## Repository

The local branch is `main` and `origin` points to `https://github.com/shashwatshuklaa/rootly.git`. The initial application uses the documented Next.js, React, and TypeScript direction. Provider selection, database/ORM, anonymous-session retention, and real-user data sharing remain open.
