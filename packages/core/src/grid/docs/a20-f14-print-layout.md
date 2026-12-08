# GRID-A20-F14 Print layout

`grid.print(options?)` prints every scoped row from a separate, non-virtualized table and returns a promise that settles after `afterPrint` with `{ rowCount, printed, cancelled }`.

Options: `scope` (as export, default `visible`, the sorted and filtered model, never only the viewport), `title` (table `<caption>`), `avoidRowBreaks` (`tr { break-inside: avoid }`), `preview`, `showGridLines` (default true), `largeRowThreshold` (default 5000; above it a confirmation with the row count shows first, declining cancels and emits no events), `confirm`, `columns`, `includeHiddenColumns`, `headerGroups`/`headerGroupMode` (merged headers use colspan), `locale` (sets `dir`/`lang`), `sensitive` (drops or masks sensitive columns like export), `labels`, `afterPrintTimeoutMs`, `cspNonce`, `window` (injectable for tests).

Events: `beforePrint { scope, rowCount, preview }` when the layout is ready; `afterPrint { ..., printed }` after the print DOM is removed.

Behaviour: the table uses `<thead>` with `display: table-header-group` so headers repeat per page. `@media print` hides every other body child (toolbars, scrollbars, selection columns never enter the table: utility and non-exportable columns are skipped) and forces a light palette under dark themes. Styles use `createGridCspStyles`; without constructable stylesheets a `<style>` element is used (give `cspNonce`). The grid is never modified; page and element scroll offsets are restored after printing, also when the dialog is cancelled (browsers still fire `afterprint`) and via a timeout fallback when it never fires.

Preview: a modal `<dialog>` with Print and Close buttons, Tab trapped between them, Escape closes, focus returns to the opener. The promise settles when the dialog closes.

Limits: very large tables are limited by browser print memory; cell values are the formatted text (HTML stripped), not rendered cell components.
