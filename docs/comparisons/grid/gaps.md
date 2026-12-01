# WarGrid gaps

Capabilities that at least one compared product documents and that the WarGrid catalog (epic #11) does not specify yet. A gap is **candidate** until the catalog is checked and **confirmed** once it has a backlog issue.

| Gap | Seen in | Evidence | Status | WarGrid issue |
| --- | --- | --- | --- | --- |
| Native Excel tables inside exported XLSX files | AG Grid Enterprise | [Excel tables](https://www.ag-grid.com/javascript-data-grid/excel-export-tables/) | Candidate | — |
| Adaptive dialogs for filter, sort and edit on mobile (card-style rows are already specified as GRID-A25-F19, experimental) | Syncfusion EJ2 Grid | [Adaptive UI](https://ej2.syncfusion.com/javascript/documentation/grid/adaptive) | Candidate (partial: GRID-A25-F19) | — |

The first pass in #1880 reported eight candidate gaps; only the two above have documented evidence so far. The product audits will add the rest here.

## Phase 1 — Filtering and search (A10)

Audit status: 9 of 20 products reviewed (AG Grid, Syncfusion, Wijmo, Handsontable, SlickGrid, Tabulator, Perspective, Glide, Vaadin). Proposed IDs continue the A10 numbering in #187/#188 (last existing: GRID-A10-F29). **To document** means: write the feature spec in the catalog format and add it to the A10 child issue.

| Proposed ID | Capability to add to WarGrid | Seen in (edition) | Priority | Status |
| --- | --- | --- | --- | --- |
| GRID-A10-F30 | Multi filter: several filter types (e.g. set + text) combined in one column | AG Grid (paid) | P1 | To document |
| GRID-A10-F31 | Relative date ranges and conditions (today, last N days, this month, this quarter) | AG Grid (free), Handsontable (paid) | P1 | To document |
| GRID-A10-F32 | Hierarchical set filter: dates as year › month › day and tree-shaped values | AG Grid (paid) | P1 | To document |
| GRID-A10-F33 | Excel-style filter menu: sort, value list and conditions in one panel | AG Grid (paid), Wijmo (paid), Syncfusion (cond.) | P1 | To document |
| GRID-A10-F34 | Apply / Clear / Reset / Cancel buttons and deferred (apply-on-commit) filtering | AG Grid (free), Tabulator (free), Wijmo (paid) | P1 | To document |
| GRID-A10-F35 | Cascading value lists: each column's values reflect the other active filters | Handsontable (paid), Tabulator (free) | P1 | To document |
| GRID-A10-F36 | Filter value source per column: raw value, formatted display value or another field | SlickGrid (free), Wijmo (paid) | P1 | To document |
| GRID-A10-F37 | Add the current selection to the filter (and "filter by this cell value") | Syncfusion (cond.), Wijmo (paid) | P2 | To document |
| GRID-A10-F38 | Per-column filter UI type and operator selector inside the filter row | Syncfusion (cond.) | P2 | To document |
| GRID-A10-F39 | Grid-level filter expression bar with type-ahead across columns | AG Grid (paid) | P2 | To document |
| GRID-A10-F40 | Search that highlights and navigates matches without hiding rows | Tabulator (free), Glide (free) | P2 | To document |
| GRID-A10-F41 | Extra operators: in-list, not-between, not-starts/ends-with, keywords, wildcards | Tabulator, Handsontable (paid), Wijmo (paid) | P2 | To document |
| GRID-A10-F42 | Quick search modes: multi-term, exact match, include hidden columns | Wijmo (paid) | P2 | To document |
| GRID-A10-F43 | Filtering columns whose cells hold multiple values (arrays, tags) | AG Grid (paid) | P2 | To document |
| GRID-A10-F44 | Slider and autocomplete filter inputs | SlickGrid (free) | P2 | To document |
| GRID-A10-F45 | Filter commands and visuals: clear-all shortcut, toggle filter row, styling of filtered columns | Handsontable (paid), SlickGrid (free) | P3 | To document |
| GRID-A10-F46 | Read-only filter UI that shows active filters without editing | AG Grid (free) | P3 | To document |
| GRID-A10-F47 | Tri-state boolean filter (true / false / any) | Tabulator (free) | P3 | To document |
| GRID-A10-F48 | Exclude pinned rows from filtering | Handsontable (paid) | P3 | To document |
| GRID-A10-F49 | Linked filtering across grids and from a selection in another view | Perspective (free) | P3 | To document |
| GRID-A10-F50 | BigInt column filter | AG Grid (free) | P3 | To document |

Already covered elsewhere in the catalog (not gaps): filters tool panel (GRID-A22-F15), natural-language filtering (GRID-A27-F14), filter persistence and initial filters (GRID-A21-F03, GRID-A05-F14), typed operator syntax (GRID-A10-F29), custom filter options (GRID-A10-F24), nested field filtering (GRID-A03-F02), backend capability negotiation (GRID-A04-F08). Range-input validation (from ≤ to) becomes an acceptance criterion of GRID-A10-F03/F04.
