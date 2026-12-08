# GRID-A20-F10 Grouped header export

`exportOptions.headerGroups` is a tree `{ label, children: (columnId | group)[] }`. `headerGroupMode`: `merge` (XLSX merged cells; CSV falls back to `repeat`), `repeat` (group label above every child), `flatten` (one row, labels joined by `flattenSeparator`, default ` / `, not escaped), `omit` (leaf headers only).

Matrix: one row per group level plus the leaf row. Ungrouped columns span all rows in `merge` mode. Groups with no exported children disappear and partial groups span only included children.
