/** Joins member keys into one string. `[]` is the grand total. */
export const pivotPathKey = (path: readonly string[]): string =>
  path.map((k) => `\u0000${k}`).join('');

export const pivotCellKey = (
  row: readonly string[],
  col: readonly string[],
): string => `${pivotPathKey(row)}\u0001${pivotPathKey(col)}`;


export const BLANK_KEY = '\u0000blank';


export const now = (): number =>
  typeof performance !== 'undefined' ? performance.now() : Date.now();
