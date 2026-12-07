# GRID-A20-F39 Report title and note rows in exports

Adds title, date, filter text and remark rows above and below the data of an Excel export.

## API

`exportBanner: { top?, bottom?, includeFilters?, describeFilters?(), mergeAcross? }` (XLSX). Items are strings or `{ text, style }` with the usual cell style object; empty texts are skipped.

- Top rows come once before the column headers, bottom rows once after the data (and after a table totals row); everything else (header, formulas, freeze pane, merges, autofilter, tables, notes) is shifted so it stays on the right cells.
- `includeFilters` adds one top row, `Filters: a; b`, from `describeFilters()`.
- `mergeAcross` (default true) merges each banner row across the exported columns and wraps long text.
- CSV and PDF banners are not part of this release.
