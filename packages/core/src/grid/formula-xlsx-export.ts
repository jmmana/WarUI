export interface WarGridXlsxFormulaCell {
  readonly address: string;
  readonly formula: string;
  readonly value: unknown;
}

/** Converts a formula to standard XLSX syntax: no leading =, comma separators, structured refs to A1 ranges. */
export function toXlsxFormula(
  formula: string,
  columnLetters: Record<string, string>,
  lastRow: number,
): string {
  return formula
    .replace(/^=/, '')
    .replace(/\[#?(?:Totals\.)?@?([^\]]+)\]/g, (_m, field: string) => {
      const col = columnLetters[field];
      return col ? `${col}2:${col}${lastRow}` : '#REF!';
    })
    .replace(/;/g, ',');
}

/** Builds export cells with cached values and warnings for unsupported functions. */
export function exportFormulaCells(
  cells: readonly WarGridXlsxFormulaCell[],
  supported: ReadonlySet<string>,
  columnLetters: Record<string, string> = {},
  lastRow = 2,
) {
  const warnings: { address: string; message: string }[] = [];
  const out = cells.map((c) => {
    const fns = [...c.formula.matchAll(/([A-Z][A-Z0-9.]*)\(/g)].map(
      (m) => m[1] ?? '',
    );
    const bad = fns.filter((f) => !supported.has(f));
    if (bad.length)
      warnings.push({
        address: c.address,
        message: `Unsupported: ${bad.join(', ')}`,
      });
    return {
      address: c.address,
      f: toXlsxFormula(c.formula, columnLetters, lastRow),
      v: c.value,
    };
  });
  return { cells: out, warnings };
}
