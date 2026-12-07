# GRID-A20-F41 Infer column types on import

Before rows are loaded the grid analyses a sample of each imported column and proposes a type and its settings. The user reviews the proposal, changes any column, and validation then uses the final types.

## Specification

- Numbers, dates (with their format), booleans and text are detected from the first `sampleSize` rows (default 200).
- A header row is detected when `hasHeader` is undefined and the input is raw rows (the first row is a header when it holds distinct labels, none of them a number or date). An `ImportTable` keeps its own headers.
- A column is typed when at least 90% of its non-empty values fit; otherwise it is `string` and `mismatches` / `mismatchRatio` report how many values do not fit the closest typed candidate.
- Leading zeros (`00123`, ZIP codes) and digit strings longer than 15 digits stay text. Empty columns are `string` with low confidence. `1`/`0` are boolean only when the whole column holds just those two values.
- Boolean words: true/false, yes/no, y/n, si/sí/no, ja/nein, oui/non (case-insensitive).
- Numbers use the decimal and grouping separators of the first locale that fits (`locales`, default `['en-US']`): `1.234,56` is a number with `de-DE` or `es-ES`, text with `en-US`.
- Dates: `YYYY-MM-DD`, `DD/MM/YYYY`, `MM/DD/YYYY`, `DD.MM.YYYY`, `DD-MM-YYYY`, `MM-DD-YYYY`, `YYYY/MM/DD`, `YYYY-MM-DDTHH:mm[:ss]`. When day-first and month-first both fit, the first locale decides and the proposal is flagged `ambiguous` with lower confidence.

## API

- `inferColumnTypes(table | rows, { sampleSize?, locales?, hasHeader? })` returns `{ hasHeader, sampleSize, columns }`. Each column: `index, header, type, format?, decimalSeparator?, groupingSeparator?, locale?, confidence (0..1), confidenceLabel ('high'|'medium'|'low'), sampleCount, mismatches, mismatchRatio, ambiguous, note?`.
- `grid.inferColumnTypes(data, options)` does the same and emits `typesInferred` (`{ ...inference, source: 'grid' }`).
- `validateImport(columns, { inferTypes })`: `true` or `{ sampleSize, locales, overrides, typesInferred }`. Columns without an `importType` get the proposal; `overrides[columnId] = { type, format?, decimalSeparator?, groupingSeparator? }` are the user's changes and win over the proposal and over an explicit `importType`. The result has `getInferredTypes()`.
- `ValidatedImportColumn` gains `dateFormat`, `decimalSeparator`, `groupingSeparator`, `locale`, `booleanFormat`; `validateImport` honours them even without inference (values that do not fit are reported as `Expected number.` etc.). `applyInferredTypes` and `inferredColumnSettings` are exported for custom dialogs.

## Accessibility

The demo review table is a `role="grid"` (the demo view); every column has a labelled select ("Type of Joined"); confidence is text (`high (95%)`), never colour alone.

## Limitations

Currency and percent symbols are not stripped (use a custom `validate` or an override to text); two-digit years, month names and time zones other than `Z`/offsets are not recognised; the proposal is deterministic and statistical, so always show it for review.
