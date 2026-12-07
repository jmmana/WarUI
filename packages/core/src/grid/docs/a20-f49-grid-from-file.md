# GRID-A20-F49 Create a grid from an imported file

`createGridFromFile(file, options)` reads a CSV, JSON, NDJSON or Excel file and builds a new grid with no predefined columns.

## API

- `options`: `headerRow` (default true; false names columns `Column 1`, `Column 2`...), `inferTypes` (default true; see GRID-A20-F41), `sheet`, `maxRows`, `delimiter`, `existingRowCount` + `confirmReplace` (asked before replacing data; returning false gives `status: 'declined'` and an empty grid), `gridCreated(event)`.
- Result: `grid` (always a grid, empty on failure), `rows`, `status` (`created`, `failed`, `declined`), `error`, `rowCount`, `columnCount`, `truncated`, `inference`, `message` (for announcing, for example `Loaded 1,240 rows and 12 columns`) and `getColumnDefs()`.
- `getColumnDefs()` returns serializable `{ id, field, header, type, format?, width }`; `columnsFromDefs(defs)` turns saved definitions into `ColumnDef`s with formatters for dates, numbers and booleans.
- Empty and duplicate header names are made unique (`Name (2)`); ragged rows are padded; wide files work; the grid's accessible name is the file name.
- A file that cannot be parsed never throws: `status: 'failed'`, `error` holds the reason.

## Accessibility

Announce `message` in a status region; the created grid is named after the file.
