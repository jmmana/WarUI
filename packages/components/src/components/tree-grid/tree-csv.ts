/**
 * Pure helpers of the export and import features of war-tree-grid (A10): CSV,
 * a dependency-free OOXML writer, JSON shaping and the import parsers.
 */

export interface TreeCsvFormat {
  delimiter?: string;
  quoteChar?: string;
  lineEnding?: 'lf' | 'crlf' | '\n' | '\r\n';
  includeBom?: boolean;
  quoteAll?: boolean;
}


/** Text of any value without the [object Object] trap. */
export const treeText = (v: unknown): string =>
  v === null || v === undefined
    ? ''
    : typeof v === 'object'
      ? JSON.stringify(v)
      : (v as number).toString();


export const treeEol = (f: TreeCsvFormat): string =>
  f.lineEnding === 'crlf' || f.lineEnding === '\r\n' ? '\r\n' : '\n';


/** Returns a message when the CSV format is unusable. */
export function treeCsvFormatError(f: TreeCsvFormat): string | undefined {
  const d = f.delimiter ?? ',';
  const q = f.quoteChar ?? '"';
  if ([...d].length !== 1) return 'delimiter must be exactly one character';
  if ([...q].length !== 1) return 'quoteChar must be exactly one character';
  if (d === q) return 'delimiter and quoteChar must differ';
  if (d === '\n' || d === '\r') return 'delimiter cannot be a line break';
  return undefined;
}


/**
 * Serializes a matrix to CSV. Self-contained on purpose: the export worker
 * is built from this function's source, so it must not use module scope.
 */
export function treeCsvSerialize(
  matrix: readonly (readonly unknown[])[],
  format: TreeCsvFormat,
): string {
  const d = format.delimiter ?? ',';
  const q = format.quoteChar ?? '"';
  const eol =
    format.lineEnding === 'crlf' || format.lineEnding === '\r\n'
      ? '\r\n'
      : '\n';
  const all = !!format.quoteAll;
  const field = (v: unknown): string => {
    if (v === null || v === undefined) return all ? q + q : '';
    const s = typeof v === 'string' ? v : treeText(v);
    const needs =
      all ||
      s.includes(d) ||
      s.includes(q) ||
      s.includes('\n') ||
      s.includes('\r');
    return needs ? q + s.split(q).join(q + q) + q : s;
  };
  const out: string[] = [];
  for (const row of matrix) out.push(row.map(field).join(d));
  return (format.includeBom ? '\uFEFF' : '') + out.join(eol);
}


/** Parses RFC 4180 text into rows of fields. */
export function treeCsvParse(
  text: string,
  delimiter = ',',
  quote = '"',
): string[][] {
  const src = text.charCodeAt(0) === 0xfeff ? text.slice(1) : text;
  const rows: string[][] = [];
  let row: string[] = [];
  let cur = '';
  let inQ = false;
  let any = false;
  for (let i = 0; i < src.length; i++) {
    const c = src[i]!;
    if (inQ) {
      if (c === quote) {
        if (src[i + 1] === quote) {
          cur += quote;
          i++;
        } else inQ = false;
      } else cur += c;
      continue;
    }
    if (c === quote) {
      inQ = true;
      any = true;
    } else if (c === delimiter) {
      row.push(cur);
      cur = '';
      any = true;
    } else if (c === '\n' || c === '\r') {
      if (c === '\r' && src[i + 1] === '\n') i++;
      if (any || cur !== '' || row.length) {
        row.push(cur);
        rows.push(row);
      }
      row = [];
      cur = '';
      any = false;
    } else {
      cur += c;
      any = true;
    }
  }
  if (any || cur !== '' || row.length) {
    row.push(cur);
    rows.push(row);
  }
  return rows;
}


export function treeDetectDelimiter(text: string): string {
  const head = text
    .replace(/^\uFEFF/, '')
    .split(/\r?\n/)
    .slice(0, 5);
  let best = ',';
  let top = -1;
  for (const d of [',', ';', '\t', '|']) {
    const counts = head
      .filter((l) => l)
      .map((l) => treeCsvParse(l, d)[0]?.length ?? 0);
    if (!counts.length || counts[0]! < 2) continue;
    const score = counts[0]! * (counts.every((n) => n === counts[0]) ? 100 : 1);
    if (score > top) {
      top = score;
      best = d;
    }
  }
  return best;
}


const TRIGGERS = ['=', '+', '-', '@', '\t', '\r', '＝', '＋', '－', '＠'];

/** True for strings a spreadsheet could read as a formula. */
export function treeLooksLikeFormula(s: string): boolean {
  const t = s.replace(/^[ \u00A0]+/, '');
  return !!t && TRIGGERS.includes(t[0]!);
}
