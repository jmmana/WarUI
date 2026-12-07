## Boolean column type (GRID-A07-F07)

`createBooleanColumn({ type: 'boolean', booleanDisplay, trueLabel, falseLabel,
nullLabel, coerce, editable, allowNull, isRowEditable, onCellValueChange })`
renders booleans as a check icon (`icon`, default), a `checkbox` or plain
`text` labels. Cells are centered. Defaults: `Yes`, `No`, `Unknown`.

`null` and `undefined` are a distinct third state: `aria-checked="mixed"` in
checkbox mode and `nullLabel` as visible or hidden text. Only real booleans are
accepted unless `coerce: true`, which also reads `'true'`, `'false'`, `1`, `0`
and their string forms. Anything else renders as invalid (`invalidLabel`,
`aria-invalid`). So the string `'false'` is never silently truthy.

With `editable: true`, `toggle(rowId, value)` returns the next value and fires
`onCellValueChange({ rowId, columnId, oldValue, newValue })` once per
activation; the caller stores the value. The cycle is true, false, true. With
`allowNull` it is true, false, null, true. `handleKey` toggles on Space.
`isRowEditable(rowId)` keeps single rows read-only inside an editable column.

`renderCell(element, value, { rowId, name })` writes the cell. Checkbox mode sets
`role="checkbox"`, `aria-checked`, `aria-label` ("Verified: Unknown"),
`aria-readonly` for read-only cells and `tabindex`. Icon mode hides the glyph
and adds visually hidden text.
