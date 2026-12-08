# GRID-A20-F45 Excel workbook pre- and post-process hooks

Callbacks run before and after the rows are written so apps can add sheets, names and extra rows.

## API

`xlsx.beforeRows(ctx)` runs before the rows are written, `xlsx.afterRows(ctx)` after. `ctx` is `{ workbook, sheet, range }`:

- `range` is the A1 range of the data rows; `sheet.name` the final sheet name; `sheet.appendRow(values)` adds a row below the data (and any bottom banner).
- `workbook.addSheet(name, rows, { position })` adds a plain-values sheet before or after the data sheet (names are cleaned and made unique); `workbook.defineName(name, reference)` adds a workbook-level name.
- Hooks are synchronous (an async hook is rejected with a clear message): fetch whatever you need before calling the export. Any thrown error stops the export with `XLSX beforeRows hook failed: <message>` and the original error as `cause`.
- In `exportWorkbook` each sheet calls its own hooks. Images and custom styles are not part of this hook API yet; use the style options.
