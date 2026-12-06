# GRID-A20-F21 XLSX import

`parseXlsxImport(bytes, { sheet, headerRow, hasHeader, range, readFormulas, fillMerged, maxBytes })` reads one sheet of an `.xlsx`/`.xlsm` workbook into the parser-neutral `ImportTable` (plus `sheet`, `sheets`, `dateSystem`, `merges`, `origin`). `listXlsxSheets(bytes)` lists every sheet in workbook order with `hidden` and `state` (`visible`, `hidden`, `veryHidden`). The built-in `xlsx` entry of the import parser registry (F24) wraps it, so `validateImport(columns, { file: bytes, fileName: 'q2.xlsx', sheet: 'Q2', headerRow: 3 })` maps and validates workbook rows exactly like CSV and JSON rows.

## Reader and license constraint

The reader has no dependencies, so it adds no license: `zip-read.ts` parses the ZIP central directory and inflates entries with its own RFC 1951 decoder (stored, fixed and dynamic Huffman blocks), checks each entry's size against the directory and verifies its CRC-32. A minimal XML scanner reads the parts; it skips DOCTYPE declarations and never expands custom entities. ZIP64 archives are rejected. Decompression is capped (`maxBytes`, default 512 MiB) as a guard against archive bombs.

## Type reading rules

| Cell | Imported value |
| --- | --- |
| Shared, inline (`inlineStr`) and rich text | `string` (phonetic `rPh` runs are dropped) |
| Number | `number` |
| Number whose style shows a date or time (built-in formats 14-22, 27-36, 45-47, 50-58, or a custom code with y, m, d, h or s outside quotes, escapes and colour brackets) | `Date` in UTC |
| `t="b"` | `boolean` |
| `t="d"` (ISO 8601) | `Date` |
| `t="e"` | the error text, such as `#DIV/0!` |
| Formula | the cached value saved with the file (`readFormulas: 'cachedValue'`, default) or `'=FORMULA'` (`'formulaText'`); shared formulas are re-based to each cell. Formulas are never evaluated, so a formula without a cached value imports as `null`. |
| Empty | `null` |

Date serials use the workbook date system (`date1904`). In the 1900 system serials below 60 count from 1899-12-31 and serials from 61 count from 1899-12-30, which skips the fictitious 1900-02-29 that spreadsheets keep for compatibility. This is the inverse of the F08 writer, so exported dates come back to the millisecond.

## Sheet, header row and range

- `sheet`: name or zero-based index; default is the first visible sheet. Unknown names fail with code `sheet-not-found` and list the sheets.
- `headerRow`: 1-based sheet row with the headers, default the first row of `range`, else 1. `0` or `hasHeader: false` gives `Column A`, `Column B`... Blank header cells are named the same way. Rows above the header (a title block) are skipped.
- `range`: `A3:F40` limits rows and columns; a start cell such as `B3` reads to the end of the data. Without a range the columns span the used cells from the header row down.
- Empty trailing rows are ignored. `sourceLines` are the sheet row numbers, so validation errors point at the row a user sees in the spreadsheet.

## Merged cells

The value of a merged range stays in its top-left cell; the other cells are `null`. `fillMerged: true` copies it into every cell of the range. `merges` lists the ranges (zero-based).

## Errors

`XlsxImportError` with a `code`:

- `encrypted`: a password-protected workbook (an OLE container with an `EncryptionInfo` stream) or an encrypted ZIP entry.
- `unsupported`: legacy binary `.xls`, ZIP64 or a compression method other than stored and deflate.
- `corrupt`: not a ZIP, truncated data, bad Huffman codes, size or checksum mismatch, or no workbook part.
- `too-large`: over `maxBytes`.
- `invalid-option`: text instead of bytes, a bad `range` or `headerRow`.

## Limits

The whole sheet is parsed in memory. Very large sheets need the streaming import of GRID-A20-F25. Styles other than date formats, comments, images and pivot caches are ignored.

The demo workbook `apps/docs/public/samples/grid-a20-f21-sales.xlsx` was assembled from hand-written parts with deflate compression, cached formula values, merged title rows and a hidden sheet.
