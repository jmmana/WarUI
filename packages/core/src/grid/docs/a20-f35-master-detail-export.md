# GRID-A20-F35 Master-detail export

Exports master rows with their detail tables inline under each master or on separate linked sheets.

## API

`xlsx.details: { mode: 'inline' | 'sheets', detailExporter(row), expandedOnly?, isExpanded?(row), sheetPrefix? }`. `detailExporter` returns `{ headers?, rows, title? }` for a master row (or nothing).

- `inline`: the detail header (bold) and rows are written directly under the master, shifted one column right and at outline level 1 so Excel can collapse them. Row numbers of later masters shift accordingly. A native table is skipped when details are inline (warning `table-grouped`).
- `sheets`: each master with details gets a sheet named `<sheetPrefix> <title>` (cleaned, 31 characters, unique) and its first cell links to it.
- `expandedOnly` with `isExpanded` exports only the masters for which it returns true.

Grouped or aggregated exports do not support details (`details-unsupported`). Details in PDF sections are not part of this release.
