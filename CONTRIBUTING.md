# Contributing to WarUI

Thanks for helping build a truly free UI suite. Read [AGENTS.md](AGENTS.md) first: it applies to people and AI assistants alike.

## Quick start
```bash
corepack enable && pnpm install
pnpm test          # unit tests
pnpm --filter docs dev   # live portal on localhost
```

## How work is organised
- Each component has an **epic** and one **child issue per capability area**. Every feature is one live example on the portal.
- Pick an issue, comment that you are taking it, and open **one PR per area**.
- Every feature needs: the implementation, unit tests, a live example and an API note.
- The `node`, `dotnet` and `contributors` checks must be green. We squash merge.

## Rules that never change
- No premium tier, no mandatory telemetry, no mandatory AI.
- Accessibility (keyboard, screen reader, RTL) is part of "done".
- Write everything in your own words. Do not copy third-party code or docs.
- Commit with your real name and GitHub email. Generic `noreply` addresses are rejected by CI.

New here? Look for [`good first issue`](https://github.com/jmmana/warui/labels/good%20first%20issue).
