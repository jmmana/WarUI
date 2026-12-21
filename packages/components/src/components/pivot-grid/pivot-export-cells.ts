/** Escapes text for XML, dropping control characters. */
export const formatEscapedXml = (s: string): string =>
  s
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/g, '');

/** Column letters of a zero-based column index. */
export const getColumnName = (i: number): string => {
  let n = i + 1;
  let s = '';
  while (n > 0) {
    const m = (n - 1) % 26;
    s = String.fromCharCode(65 + m) + s;
    n = Math.floor((n - 1) / 26);
  }
  return s;
};

/** A1-style reference of a zero-based row and column. */
export const getCellReference = (r: number, c: number): string => `${getColumnName(c)}${r + 1}`;

/** Days since 1899-12-30, the spreadsheet date serial. */
export function computeDateSerial(d: Date): number {
  return d.getTime() / 86400000 + 25569;
}

export const ISO_DATE = /^(\d{4})-(\d{2})-(\d{2})$/;

/** Joins cell references into a formula argument list. */
export function formatReferenceList(refs: string[]): string {
  return refs.join(',');
}
