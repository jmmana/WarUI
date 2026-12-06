# GRID-A20-F12 Live formulas in XLSX totals

`xlsx.totalsAsFormulas` writes `SUM/AVERAGE/MIN/MAX/COUNT` over the child range, or `SUBTOTAL(9|1|5|4|2, range)` when nested groups interleave subtotal rows. Each formula stores the cached value. Custom aggregates and `exportType: string` columns fall back to static values (`formulaFallback: value | blank`) and raise `formula-fallback` or `formula-type` warnings, listed in the `exportComplete` report. `column.exportFormula(ctx)` overrides the formula. Formulas are written only for XLSX. COUNT counts numeric cells.
