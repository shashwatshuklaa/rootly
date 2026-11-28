# ADR 0002: Use a TypeScript web application as the starting direction

- **Status:** Accepted direction; exact versions and hosting remain open
- **Date:** 2026-11-28

## Context

The first product is a web application. The project baseline prefers Next.js, React, TypeScript, and Tailwind CSS. A single primary application language reduces the initial toolchain surface.

## Decision

Plan the first application around Next.js, React, and TypeScript. Keep backend-controlled operations in server-side modules. Tailwind CSS is the preferred styling direction. Package versions and deployment target are selected during the application-foundation milestone.

## Consequences

The team can share types and validation patterns across browser and server code. Framework conventions and server/client boundaries require deliberate review. Do not add a separate Python service unless a concrete need justifies it.

## Reconsider when

A supported domain requires capabilities that materially outweigh the cost of a second runtime, or framework constraints prevent a required product capability.
