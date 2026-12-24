# war-kanban

## Core exceptions

These functions stay in the core on purpose. Each one is tagged `@exception default-path` in its JSDoc.

- `firstUpdated` (war-kanban.ts): runs on every default mount (proved by core-honest).
- `updated` (war-kanban.ts): runs on every default mount (proved by core-honest); emits `war-layout-change`.
- `getKanbanHost` (kanban-host.ts): runs on every default mount (proved by core-honest).

## Density

`density` sets these values; the matching custom property, when set, wins over the preset.

| Custom property | compact | comfortable (default) | spacious |
|---|---|---|---|
| `--war-kanban-column-gap` | 0.5rem | 0.75rem | 1rem |
| `--war-kanban-column-padding` | 0.25rem | 0.5rem | 0.75rem |
| `--war-kanban-header-height` | 2rem | 2.5rem | 3rem |
| `--war-kanban-card-gap` | 0.25rem | 0.5rem | 0.75rem |

## Right-to-left and saved layouts

`scrollLeft`, and the value in `war-scroll`, are the pixels scrolled from the start edge: positive in both directions, whatever sign the browser uses.

`getLayoutState()` returns plain JSON with a `version`. The board never stores it: where it is kept is up to the app.
