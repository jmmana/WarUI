import { GridConfigError } from './config-error.js';
import type { GridApi } from './create-grid.js';

export type ReferenceMode = 'visual' | 'columnId';
export type RowAddressing = 'index' | 'rowId';

/** Default largest column count, so letters run up to XFD. */
export const defaultMaxColumns = 16384;

export interface ReferenceOptions {
  readonly formulas?: {
    /** 'visual' (default) letters visible columns in order. 'columnId' letters every column in definition order. */
    readonly referenceMode?: ReferenceMode;
    /** Explicit letter to column id mapping. Takes precedence over the mode. */
    readonly columnLetterMap?: Readonly<Record<string, string>>;
    /** 'index' (default): row n is the nth source row. 'rowId': row n is the row whose id is "n". */
    readonly rowAddressing?: RowAddressing;
    /** Largest column count. Defaults to 16384. */
    readonly maxColumns?: number;
  };
}

export interface ResolvedRange {
  /** Canonical text, for example `A1:C5`. */
  readonly normalized: string;
  readonly columnIds: readonly string[];
  /** Zero-based source row indices. */
  readonly rowIndices: readonly number[];
}

export type ReferenceResolution =
  | {
      readonly ok: true;
      readonly normalized: string;
      readonly ranges: readonly ResolvedRange[];
    }
  | { readonly ok: false; readonly error: '#REF!' | '#ERROR!' };

export interface ReferenceResolver {
  resolveReference(ref: string): ReferenceResolution;
  /** Address such as `C7` of a cell, or undefined when it has none. */
  getCellAddress(rowId: string, columnId: string): string | undefined;
  /** Column letters of a column id, or undefined when it has none. */
  getColumnLetters(columnId: string): string | undefined;
}

/** Zero-based column index of letters (A is 0, AA is 26), or -1 when invalid. */
export function columnLettersToIndex(letters: string): number {
  if (!/^[A-Za-z]+$/.test(letters)) return -1;
  let n = 0;
  for (const ch of letters.toUpperCase()) n = n * 26 + ch.charCodeAt(0) - 64;
  return n - 1;
}

/** Letters of a zero-based column index. */
export function indexToColumnLetters(index: number): string {
  if (!Number.isSafeInteger(index) || index < 0)
    throw new RangeError('Column index must be a non-negative integer');
  let n = index;
  let out = '';
  do {
    out = String.fromCharCode(65 + (n % 26)) + out;
    n = Math.floor(n / 26) - 1;
  } while (n >= 0);
  return out;
}

interface Axis {
  readonly value: number;
  readonly abs: boolean;
}
interface Point {
  readonly col?: Axis;
  readonly row?: Axis;
}

const cellRe = /^(\$?)([A-Za-z]{1,3})(\$?)(\d+)$/;
const colRe = /^(\$?)([A-Za-z]{1,3})$/;
const rowRe = /^(\$?)(\d+)$/;

function parsePoint(text: string): Point | undefined {
  let m = cellRe.exec(text);
  if (m)
    return {
      col: { value: columnLettersToIndex(m[2] as string), abs: m[1] === '$' },
      row: { value: Number(m[4]), abs: m[3] === '$' },
    };
  m = colRe.exec(text);
  if (m)
    return {
      col: { value: columnLettersToIndex(m[2] as string), abs: m[1] === '$' },
    };
  m = rowRe.exec(text);
  if (m) return { row: { value: Number(m[2]), abs: m[1] === '$' } };
  return undefined;
}

const fmtCol = (a: Axis) =>
  `${a.abs ? '$' : ''}${indexToColumnLetters(a.value)}`;
const fmtRow = (a: Axis) => `${a.abs ? '$' : ''}${a.value}`;

/** Creates a resolver that maps A1-style references onto a grid. */
export function createReferenceResolver<TRow extends object>(
  api: GridApi<TRow>,
  options: ReferenceOptions = {},
): ReferenceResolver {
  const f = options.formulas ?? {};
  const mode = f.referenceMode ?? 'visual';
  if (mode !== 'visual' && mode !== 'columnId')
    throw new GridConfigError(
      'formulas.referenceMode',
      'expected "visual" or "columnId"',
    );
  const addressing = f.rowAddressing ?? 'index';
  if (addressing !== 'index' && addressing !== 'rowId')
    throw new GridConfigError(
      'formulas.rowAddressing',
      'expected "index" or "rowId"',
    );
  const maxColumns = f.maxColumns ?? defaultMaxColumns;
  if (!Number.isSafeInteger(maxColumns) || maxColumns < 1)
    throw new GridConfigError(
      'formulas.maxColumns',
      'expected a positive integer',
    );
  const known = new Set(api.getColumns().map((c) => c.id));
  const byIndex = new Map<number, string>();
  if (f.columnLetterMap) {
    for (const [letters, id] of Object.entries(f.columnLetterMap)) {
      const index = columnLettersToIndex(letters);
      if (index < 0 || index >= maxColumns)
        throw new GridConfigError(
          'formulas.columnLetterMap',
          `invalid column letters "${letters}"`,
        );
      if (!known.has(id))
        throw new GridConfigError(
          'formulas.columnLetterMap',
          `unknown column "${id}"`,
        );
      byIndex.set(index, id);
    }
  } else {
    api
      .getColumns()
      .filter((c) => mode === 'columnId' || !c.hidden)
      .slice(0, maxColumns)
      .forEach((c, i) => byIndex.set(i, c.id));
  }
  const allColumns = () => [...byIndex.keys()].sort((a, b) => a - b);
  const rowCount = () => api.getState().rows.length;
  const rowIndex = (n: number): number | undefined => {
    if (!Number.isSafeInteger(n) || n < 1) return undefined;
    if (addressing === 'index') return n <= rowCount() ? n - 1 : undefined;
    return api.getRowNode(String(n))?.index;
  };
  const allRows = () => Array.from({ length: rowCount() }, (_, i) => i);

  const range = (text: string): ResolvedRange | '#REF!' | '#ERROR!' => {
    const parts = text.split(':');
    if (parts.length > 2) return '#ERROR!';
    const a = parsePoint(parts[0] as string);
    const b = parts.length === 2 ? parsePoint(parts[1] as string) : a;
    if (!a || !b) return '#ERROR!';
    const kind = (p: Point) =>
      p.col && p.row ? 'cell' : p.col ? 'col' : 'row';
    if (kind(a) !== kind(b)) return '#ERROR!';
    if (parts.length === 1 && kind(a) !== 'cell') return '#ERROR!';
    const k = kind(a);
    let colLo: Axis | undefined;
    let colHi: Axis | undefined;
    let rowLo: Axis | undefined;
    let rowHi: Axis | undefined;
    if (a.col && b.col) {
      [colLo, colHi] =
        a.col.value <= b.col.value ? [a.col, b.col] : [b.col, a.col];
    }
    if (a.row && b.row) {
      [rowLo, rowHi] =
        a.row.value <= b.row.value ? [a.row, b.row] : [b.row, a.row];
    }
    let columnIds: string[];
    if (colLo && colHi) {
      if (colHi.value >= maxColumns) return '#REF!';
      if (!byIndex.has(colLo.value) || !byIndex.has(colHi.value))
        return '#REF!';
      columnIds = [];
      for (let i = colLo.value; i <= colHi.value; i++) {
        const id = byIndex.get(i);
        if (id !== undefined) columnIds.push(id);
      }
    } else columnIds = allColumns().map((i) => byIndex.get(i) as string);
    let rowIndices: number[];
    if (rowLo && rowHi) {
      if (
        rowIndex(rowLo.value) === undefined ||
        rowIndex(rowHi.value) === undefined
      )
        return '#REF!';
      rowIndices = [];
      for (let n = rowLo.value; n <= rowHi.value; n++) {
        const i = rowIndex(n);
        if (i !== undefined) rowIndices.push(i);
      }
    } else rowIndices = allRows();
    let normalized: string;
    if (k === 'cell' && colLo && colHi && rowLo && rowHi) {
      const one = `${fmtCol(colLo)}${fmtRow(rowLo)}`;
      normalized =
        parts.length === 1 ? one : `${one}:${fmtCol(colHi)}${fmtRow(rowHi)}`;
    } else if (colLo && colHi) normalized = `${fmtCol(colLo)}:${fmtCol(colHi)}`;
    else if (rowLo && rowHi) normalized = `${fmtRow(rowLo)}:${fmtRow(rowHi)}`;
    else return '#ERROR!';
    return { normalized, columnIds, rowIndices };
  };

  return {
    resolveReference(ref) {
      if (typeof ref !== 'string' || !ref.trim())
        return { ok: false, error: '#ERROR!' };
      const ranges: ResolvedRange[] = [];
      for (const part of ref.split(',')) {
        const result = range(part.trim());
        if (typeof result === 'string') return { ok: false, error: result };
        ranges.push(result);
      }
      return {
        ok: true,
        normalized: ranges.map((r) => r.normalized).join(','),
        ranges,
      };
    },
    getColumnLetters(columnId) {
      for (const [index, id] of byIndex)
        if (id === columnId) return indexToColumnLetters(index);
      return undefined;
    },
    getCellAddress(rowId, columnId) {
      const index = api.getRowIndex(rowId);
      if (index < 0) return undefined;
      const letters = this.getColumnLetters(columnId);
      if (letters === undefined) return undefined;
      const n = addressing === 'index' ? index + 1 : Number(rowId);
      return Number.isSafeInteger(n) && n >= 1 ? `${letters}${n}` : undefined;
    },
  };
}
