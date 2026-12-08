## Select and combo editor (GRID-A14-F09)

`createSelectEditor(api, { columns, onCellValueChanged, onInvalidated,
onAnnounce })` edits a cell by picking from a list. A column has
`editor: 'select' | 'combo'` and `editorParams`: `options`, `optionsFn(row)`,
`valueField` (default `value`), `labelField` (default `label`), `allowFreeText`
(combo only, default true) and `filterable` (default true). Primitive options
use themselves as value and label.

The stored value is the option's `valueField`; `getDisplay(rowId, columnId)`
returns the `labelField` text. A stored value that is not in the options is
shown raw with `flagged: true`. Duplicate labels stay separate options, told
apart by value.

`open` highlights the current value. `setQuery` filters, `move(1 | -1)` moves
the highlight, `commit()` selects the highlighted option or, in combo mode,
commits unmatched text as typed (`freeText: true`). Strict mode returns
`{ ok: false, code: 'no-match' }`, keeps the editor open and announces it.
`handleKey` handles ArrowDown/ArrowUp, Enter and Escape.

`optionsFn` runs for the edited row only. After a commit, other select cells of
the row whose value is no longer valid are reported through `onInvalidated`;
the value is not changed. `getInvalidColumns(rowId)` lists them. Use
`getWindow(first, count)` to render long lists (1,000+) virtually.

Render `role=combobox` with `getAria` (`aria-expanded`, `aria-controls`,
`aria-activedescendant`) and a `role=listbox` of `getOptionAria` options.
