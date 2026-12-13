const toNum = (c: string) =>
  [...c].reduce((a, ch) => a * 26 + ch.charCodeAt(0) - 64, 0);
const toCol = (n: number) => {
  let s = '';
  for (let x = n; x > 0; x = Math.floor((x - 1) / 26))
    s = String.fromCharCode(65 + ((x - 1) % 26)) + s;
  return s;
};

/** Shifts relative references by a row and column offset; absolute ones stay. */
export function translateFormula(
  formula: string,
  rowOffset: number,
  colOffset: number,
): string {
  return formula.replace(
    /(\$?)([A-Z]{1,3})(\$?)(\d+)/g,
    (_m, dc: string, col: string, dr: string, row: string) => {
      const c = dc ? col : toCol(Math.max(1, toNum(col) + colOffset));
      const r = dr ? row : String(Math.max(1, Number(row) + rowOffset));
      return `${dc}${c}${dr}${r}`;
    },
  );
}

/** Fills a formula down a range, translating references per row. */
export function fillFormulaDown(formula: string, count: number): string[] {
  return Array.from({ length: count }, (_, i) =>
    translateFormula(formula, i + 1, 0),
  );
}

/** Pastes by mode: formulas translated, values only, or both representations. */
export function pasteFormula(
  formula: string,
  value: unknown,
  mode: 'formulas' | 'values' | 'both',
  rowOffset: number,
  colOffset: number,
) {
  const f = translateFormula(formula, rowOffset, colOffset);
  return mode === 'values'
    ? { value }
    : mode === 'formulas'
      ? { formula: f }
      : { formula: f, value };
}
