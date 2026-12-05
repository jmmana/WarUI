# Alternative bindings (A03-F28, F29, F31, F32, F33)

- `createMatrixSource({ data, arrayLayout, columnKeys })` reads row arrays or column arrays in place; `validateMatrix` returns explicit errors (`ragged`, `column-count`, `duplicate-column-key`, `not-array`). `bindMatrix(grid, source)` loads rows; call `refresh()` after edits.
- `enhanceTable(table, { attributeMap })` imports headers and body text (always as text), warns on spans and duplicate ids, and `restore()` puts the original table back in place.
- `createSheet(data, columnCount)` / `sheetCoordinates(rows, cols)` give A1 labels and `addressToCell()` with `out-of-bounds` and `invalid` errors.
- `createPrimitiveSource({ primitiveSource, valueColumn, getItemKey, itemType })` keys entries independently of value; errors list mismatches per entry.
- `createSparseCells({ rowCount, columnCount, emptyValue })` stores only written cells; `clearCell` releases an entry; `resize` drops cells outside.

These modules are standalone; they are not wired into `createGrid`.
