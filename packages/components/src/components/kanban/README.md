# war-kanban

## Core exceptions

These functions stay in the core on purpose. Each one is tagged `@exception default-path` in its JSDoc.

- `firstUpdated` (war-kanban.ts): runs on every default mount (proved by core-honest).
- `updated` (war-kanban.ts): runs on every default mount (proved by core-honest); emits `war-layout-change`.
- `getKanbanHost` (kanban-host.ts): runs on every default mount (proved by core-honest).
