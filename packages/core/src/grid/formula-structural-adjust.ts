export interface WarGridFormulaStructuralChange {
  readonly axis: 'row' | 'column';
  readonly at: number;
  readonly count: number;
  readonly kind: 'insert' | 'remove';
}

const colToNum = (c: string) =>
  [...c].reduce((a, ch) => a * 26 + ch.charCodeAt(0) - 64, 0);
const numToCol = (n: number) => {
  let s = '';
  for (let x = n; x > 0; x = Math.floor((x - 1) / 26))
    s = String.fromCharCode(65 + ((x - 1) % 26)) + s;
  return s;
};

/** Adjusts A1 references in a formula after rows or columns are inserted or removed; removed targets become #REF!. */
export function adjustFormulaReferences(
  formula: string,
  change: WarGridFormulaStructuralChange,
): string {
  return formula.replace(
    /(\$?)([A-Z]{1,3})(\$?)(\d+)/g,
    (_m, d1: string, col: string, d2: string, row: string) => {
      let c = colToNum(col);
      let r = Number(row);
      const pos = change.axis === 'row' ? r : c;
      if (change.kind === 'insert') {
        if (pos >= change.at) {
          if (change.axis === 'row') r += change.count;
          else c += change.count;
        }
      } else if (pos >= change.at + change.count) {
        if (change.axis === 'row') r -= change.count;
        else c -= change.count;
      } else if (pos >= change.at) return '#REF!';
      return `${d1}${numToCol(c)}${d2}${r}`;
    },
  );
}
