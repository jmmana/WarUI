# GRID-A20-F42 Dropped-features report for import and export

Every import or export can report the file features that could not be carried over, so apps can tell users what was lost.

## API

- `scanXlsxDropped(input, { maxBytes? })` lists unsupported parts of an `.xlsx`: charts, pivot tables, macros (`vbaProject.bin`, never read or run), images, slicers, notes, embedded objects, external links, data connections, conditional formatting, data validation, sheet protection, sheet extensions and unknown `xl/` parts. Each item is `{ feature, location, reason }`; `location` is the sheet name when known, otherwise the part path.
- `droppedFromExportWarnings(warnings)` maps export warnings (`early-date`, `truncated-string`, `formula-fallback`...) to the same shape, with the column id as location.
- `grid.reportDroppedFeatures(operation, items, { failOnDrop?, warn? })` groups the items by type (`groups`, `total`, `summary`), writes console warnings in development builds (one line per item; per type when there are more than 20), emits `featuresDropped` and returns the report. With `failOnDrop` it throws `DroppedFeaturesError` (carrying `report`) after emitting; call it before committing rows and nothing changes.
- `buildDroppedReport(operation, items, options)` is the same without a grid.

## Edge cases

Nothing dropped gives an empty list and `Nothing was dropped.`; unknown parts are listed as `unknown part`; very many items are grouped by type in the console and in `groups`.

## Accessibility

Show `report.summary` in a status region so the count is announced after the import, and render `groups` or `items` as a list under a heading (the demo does both).
