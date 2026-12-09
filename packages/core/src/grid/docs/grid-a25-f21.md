# RTL-safe theming (GRID-A25-F21)

The grid stylesheet uses logical properties only (`inline-start`,
`inline-end`), and a test fails if a physical `left` or `right` rule is added.
Set `dir="rtl"` on the grid or any ancestor: columns, pinned columns, resizing
and arrow keys mirror. `--war-grid-cell-padding-inline` sets the cell padding.
