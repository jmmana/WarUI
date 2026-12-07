# GRID-A20-F34 Excel sheet protection and locked cells

Protects the exported sheet: optional password, locked read-only cells, unlocked editable cells, hidden formulas and allowed actions.

## API

`xlsx.protection: { password?, lockReadOnly?, editableColumns?, isEditable?(row, columnId), hideFormulas?, allow? }`.

- The sheet is protected; cells are locked by default. With `lockReadOnly`, cells for which `isEditable` (or `editableColumns`) is true are unlocked; without either, warning `protection-unresolved` is emitted and everything stays locked.
- `allow` lists actions that stay possible: `sort`, `filter`, `formatColumns`, `formatRows`, `formatCells`, `insertRows`, `deleteRows`.
- `hideFormulas` hides formulas written with `totalsAsFormulas`.
- The password is stored as Excel's legacy 16-bit hash: it stops accidental edits, it is not security. Omit it to protect without a password.
