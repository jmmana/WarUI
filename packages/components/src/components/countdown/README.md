# war-countdown

## Core exceptions

These functions stay in the core on purpose. Each one is tagged `@exception default-path` in its JSDoc.

- `parseTarget` (countdown-time.ts): runs on every default mount (proved by core-honest).
- `parseSpan` (countdown-time.ts): runs on every default mount (proved by core-honest).
- `parseThresholds` (countdown-time.ts): runs on every default mount (proved by core-honest).
- `rawClock` (countdown-base-clock.ts): runs on every default mount (proved by core-honest).
- `anchor` (countdown-base-clock.ts): runs on every default mount (proved by core-honest).
- `evaluate` (countdown-base-phase.ts): runs on every default mount (proved by core-honest).
- `updatePhase` (countdown-base-phase.ts): runs on every default mount (proved by core-honest).
- `settle` (countdown-base-phase.ts): runs on every default mount (proved by core-honest).
- `scheduleStart` (countdown-base-scheduling.ts): runs on every default mount (proved by core-honest).
- `syncPersist` (countdown-base-scheduling.ts): runs on every default mount (proved by core-honest).
- `fireThresholds` (countdown-base-scheduling.ts): runs on every default mount (proved by core-honest).
- `renderBase` (countdown-base-render.ts): runs on every default mount (proved by core-honest).
- `renderOverlay` (countdown-base-render.ts): runs on every default mount (proved by core-honest).
- `renderExtras` (countdown-base-render.ts): runs on every default mount (proved by core-honest).
- `bindVisibility` (countdown-base-listeners.ts): runs on every default mount (proved by core-honest).
- `bindActivityReset` (countdown-base-listeners.ts): runs on every default mount (proved by core-honest).
- `bindKeyboard` (countdown-base-listeners.ts): runs on every default mount (proved by core-honest).
- `bindFocusHint` (countdown-base-listeners.ts): runs on every default mount (proved by core-honest).
- `bindSync` (countdown-base-listeners.ts): runs on every default mount (proved by core-honest).
