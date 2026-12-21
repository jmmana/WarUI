# war-kanban

## Core exceptions

These functions stay in the core on purpose. Each one is tagged `@exception default-path` in its JSDoc.

- `getBlockSize` (kanban-layout.ts): runs on every default mount (proved by core-honest).
- `resolveColumnGroups` (kanban-template.ts): runs on every default mount (proved by core-honest).
- `computeBoardContext` (kanban-template.ts): runs on every default mount (proved by core-honest).
- `renderKanbanBoard` (kanban-template.ts): runs on every default mount (proved by core-honest).
