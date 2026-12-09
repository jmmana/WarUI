# GRID-A20-F20 JSON import

`importJson(columns, { format: 'json', text | file, rowsPath, flattenNested, maxDepth, hasHeader, autoMap, mapping })` and `validateImport(columns, { format: 'json', text })` share the CSV mapping and validation steps. `parseJsonImport` returns the parser-neutral `ImportTable`.

Accepted shapes: array of objects (headers are the union of keys in first-seen order, missing values are `null`), array of arrays (first row is the header unless `hasHeader:false`), and the F07 schema export `{ schema, rows }` (rows as objects or arrays). `rowsPath` (`data.items`) selects the array. A root object without `rowsPath` fails and names its array keys.

`flattenNested` turns objects into dot-path columns (`address.city`) down to `maxDepth` (default 8); deeper objects and all arrays become JSON text cells.

Schema-wrapped input sets `ImportTable.columnIds`, which maps by column id with no user action (explicit `mapping` overrides). Schema type `date` turns ISO text or epoch numbers back into `Date`; export then import yields identical rows (arrays are returned as JSON text).

Typed cells (number, boolean, `Date`, `null`) pass through coercion: a number stays a number for `importType:'number'`, epoch numbers coerce to dates, `null` is empty for `required` and is kept as `null`.

Invalid JSON throws `JsonImportSyntaxError` with `line`, `column`, `offset` and `reason`, computed by an engine-independent scanner (never `JSON.parse` messages). Shape problems throw `JsonImportShapeError`. `sourceLines` are 1-based positions in the rows array.
