# war-in-place-editor

## Core exceptions

These functions stay in the core on purpose. Each one is tagged `@exception default-path` in its JSDoc.

- `msg` (in-place-editor-base-messages.ts): runs on every default mount (proved by core-honest).
- `destroy` (in-place-editor-base-group.ts): runs on every default mount (proved by core-honest).
- `editable` (in-place-editor-base-accessors.ts): runs on every default mount (proved by core-honest).
- `displayValue` (in-place-editor-base-display.ts): runs on every default mount (proved by core-honest).
- `computeCollectionDisplay` (in-place-editor-base-display.ts): runs on every default mount (proved by core-honest).
- `blockedReason` (in-place-editor-base-display.ts): runs on every default mount (proved by core-honest).
- `fitFieldSize` (war-in-place-editor.ts): runs on every default mount (proved by core-honest).
