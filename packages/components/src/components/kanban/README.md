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

## Vertical orientation

With `orientation="vertical"` the columns are lanes, top to bottom, and the cards flow across.

| Option | horizontal | vertical |
|---|---|---|
| `columnWidth`, `columnWidths`, resize handles | width of a column | not used |
| `columns[].width` | width (fluid mode) | height of the lane |
| `columns[].minWidth`, `maxWidth` | width limits | height limits |
| `laneHeight` | not used | height of every lane without its own |
| `pinnedColumns`, `virtualizeColumns`, card `virtualization` | apply | not used |
| Arrow keys | Left and Right between columns | Up and Down between lanes |

## Sub-columns, breakpoints and virtual columns

- A board with `columns[].children` has no column add, rename, delete, reorder, only its columns outside groups can be pinned, and it draws every column. In swimlanes only the leaf columns are drawn.
- `breakpoints` changes `orientation`, `density` and `columnWidthMode`. A saved layout taken while one applies holds its density.
- `virtualizeColumns` is not used with swimlanes, sub-columns or vertical orientation, and columns cannot be dragged to a new order with it.

## Field mapping

`fieldMap` binds records of any shape: `{ id, title, columnId, order, description, tags }` name the property that holds each one. `cards` keeps your records; a change writes only the mapped property that changed, and events and the adapter receive records of your shape. `order` is read and written when it is a number: cards are drawn in that order and a moved card gets a number between its neighbours. Templates receive the record plus `id`, `title` and the column field. A missing title reads "Untitled", and in development a missing property is logged with the record id.

## Errors

`errorTemplate({ error, columnId, attempts, retry })` draws a board error (no `columnId`) or a column error in place of the default. `retryLoad()` and `retryColumn(id)` retry from code. `pendingTemplate(card)` is drawn inside a card while its change waits for an answer.

## Data adapter

`dataAdapter` makes the board load and save through your functions: `loadColumns`, then `loadItems({ columnId })` for each column, and `moveItem`, `createItem`, `updateItem` and `deleteItem` for the changes, including undo and redo. Every call receives `{ signal }` last and is announced by `war-adapter-call`. Plain values are accepted as well as promises.

- A missing mutation method removes the controls that need it.
- `false` or a rejection rolls the change back. `createItem` may return the stored card with the server's id.
- A failed `loadItems` shows in its column only, and Retry repeats the same query.
- `refresh()` loads again. A new adapter aborts the calls of the old one. Removing the board aborts loads; saves finish.
- With an adapter the board owns `cards` and `columns`. `adapter-mode="hybrid"` keeps your `cards` on screen, as a cache, until the loaded ones replace them.
- Column changes are not sent to the adapter, and the board computes no ranks: `move.rank` is the `rank` field of the card, or the `fieldMap.order` one, when it has it.
- When several cards move together there is one `moveItem` per card; if one fails, the board rolls all of them back, so call `refresh()` if your server kept some.
