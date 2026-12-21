# war-resizable-box

## Core exceptions

These functions stay in the core on purpose. Each one is tagged `@exception default-path` in its JSDoc.

- `boxParseHandles` (resizable-box-model.ts): runs on every default mount (proved by core-honest).
- `getConfigDiagnostics` (resizable-box-base-provider.ts): runs on every default mount (proved by core-honest).
- `sync` (resizable-box-base-geometry.ts): runs on every default mount (proved by core-honest).
