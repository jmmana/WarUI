# GRID-A20-F30 Export as a native Excel table

Writes the grid as a real Excel table object with a name, style, banding and optional totals row.

## API

Set `xlsx.asTable` to `true` or `{ name, style, bandedRows, bandedColumns, totalsRow }`. The table covers the last header row and the data rows; filter buttons come from the table (it wins over `xlsx.autoFilter`).

- The name is cleaned to a valid Excel name (letters, digits, `_`, `.`) and made unique in the workbook; a changed name emits warning `table-name`.
- Header cells must be unique text: duplicates get ` (2)` suffixes (`table-header`).
- Merged header cells are not allowed in tables: they are dropped (`table-merge`); upper header rows stay as plain cells above the table.
- `totalsRow` adds a row of `SUBTOTAL(109, range)` formulas over numeric columns and a `Total` label.
- Grouped/aggregated exports and empty exports are not written as tables (`table-grouped`, `table-empty`).
