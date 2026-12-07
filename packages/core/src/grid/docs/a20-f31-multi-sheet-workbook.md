# GRID-A20-F31 Multi-sheet workbook and multi-grid export

Exports several grids, or subsets of one grid, as one workbook with one named sheet each.

## API

`exportWorkbook([{ grid, sheetName?, options?, rows? }], { fileName?, dateSystem?, onWarning?, onError? })` writes one sheet per entry into one `.xlsx` and returns `{ fileName, bytes, sheets, warnings }`.

- Each entry keeps its own export options (`options.xlsx`, columns, banner, tables...). `rows` exports a subset of one grid.
- Sheet names lose `[]:*?/\`, are cut to 31 characters and made unique ignoring case (`Name (2)`); `sheets[i].renamed` and the `sheet-name` warning report it. Table names stay unique across the workbook.
- An empty grid gives an empty sheet. Up to 255 sheets.
- PDF output of several grids is not part of this release; `format: 'pdf'` throws.
