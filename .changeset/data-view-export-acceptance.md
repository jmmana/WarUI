---
'@warlockcode/warui': minor
---

`war-data-view` export and migration (DATA-A12 F05, F07, F11, F14):

- JSON writes a circular reference as "[Circular]" (with `war-export-warning`) and a BigInt as text, applies `dateFormat` to dates at any depth, and its metadata carries the view state and group counts;
- a column whose `exportValue` or `columnMap` value fails, or answers a promise, leaves the cell empty, the file is finished, and `war-export-warning` names the column, the number of rows and the first error;
- XLSX cleans the sheet name, cuts text and rows to what a sheet holds (with a warning), and new `xlsxOptions.outlineGroups` and `escapeFormulas`;
- a `persistence.migrate` that throws or answers nothing fires `war-persist-error` and follows `onIncompatible`; `keep-compatible` drops the slices that no longer fit.

Changed since 2.0.0:

- XLSX text that starts with `=`, `+`, `-`, `@`, a tab or a carriage return is marked as quoted text (the value is unchanged). `xlsxOptions.escapeFormulas: false` gives the 2.0.0 file.
- XLSX dates are date cells with a date format, holding the wall clock the view shows (column time zone, else `formatting.timeZone`, else local; a `valueType: 'date'` column keeps its UTC day); dates before March 1900 are written as text. The old UTC date cells are not possible.
- A failing `exportValue` no longer throws from `exportData`: listen to `war-export-warning`.
- With `jsonOptions.dateFormat: 'epoch'`, dates inside nested objects are numbers too. For text there, convert them in `exportValue`.
