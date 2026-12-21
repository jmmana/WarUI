/** Joins member keys into one string. `[]` is the grand total. */
export const getMemberPathKey = (path: readonly string[]): string =>
  path.map((k) => `\u0000${k}`).join('');

/** Joins a row path and a column path into one cell key. */
export const getCellKey = (
  row: readonly string[],
  col: readonly string[],
): string => `${getMemberPathKey(row)}\u0001${getMemberPathKey(col)}`;


export const BLANK_KEY = '\u0000blank';


/** Returns the current time in milliseconds, with sub-millisecond precision when available. */
export const getNow = (): number =>
  typeof performance !== 'undefined' ? performance.now() : Date.now();
