---
'@warlockcode/warui-core': patch
---

Security: `<war-grid>` formulas are now opt-in per column (`formulas.columns` or
the column flag `allowFormulas`). `formulas` alone no longer evaluates any
column, so user text starting with `=` is never calculated by default.
