import { GridConfigError, type GridApi } from './create-grid.js';

/** Options of the opt-in formula module. */
export interface FormulaOptions {
  /** Defaults to false. While false no formula is evaluated. */
  readonly enabled?: boolean;
  /** Text a formula value starts with. Defaults to '='. */
  readonly prefix?: string;
}

export interface FormulaColumnDef {
  readonly id: string;
  /** Defaults to true. When false the column stores plain text. */
  readonly allowFormulas?: boolean;
  /** A column with editable false never holds formulas. */
  readonly editable?: boolean;
}

export interface FormulaCommitted {
  readonly rowId: string;
  readonly columnId: string;
  readonly value: string;
  readonly result: number | undefined;
  readonly error: boolean;
}

export interface FormulaModuleOptions {
  readonly formulas?: FormulaOptions;
  readonly columns?: readonly FormulaColumnDef[];
  readonly onFormulaCommitted?: (event: FormulaCommitted) => void;
}

export interface FormulaModule {
  isEnabled(): boolean;
  setEnabled(enabled: boolean): void;
  getPrefix(): string;
  setPrefix(prefix: string): void;
  setAllowFormulas(columnId: string, allow: boolean): void;
  /** True when the cell currently holds an evaluated formula. */
  isFormulaCell(rowId: string, columnId: string): boolean;
  /** Computed text for a formula cell, otherwise the raw value as text. */
  getDisplayValue(rowId: string, columnId: string): string;
  /** 'formula' for formula cells (aria-description), otherwise empty. */
  getCellDescription(rowId: string, columnId: string): string;
  /** Stores a value in a cell. Fires formulaCommitted once for a formula. */
  commit(rowId: string, columnId: string, value: string): void;
  /** Notified when enabled, prefix, column flags or data change. */
  onChange(listener: () => void): () => void;
  dispose(): void;
}

type Tok =
  | { k: 'n'; v: number }
  | { k: 'r'; c: number; r: number }
  | { k: 'o'; v: string };

function columnIndex(letters: string): number {
  let n = 0;
  for (const ch of letters.toUpperCase()) n = n * 26 + ch.charCodeAt(0) - 64;
  return n - 1;
}

/** Evaluates + - * / and parentheses over numbers and references such as B2. */
export function evaluateExpression(
  source: string,
  resolve: (column: number, row: number) => number,
): number {
  const re = /\s*(?:(\d+(?:\.\d+)?)|([A-Za-z]+)(\d+)|([-+*/()]))/y;
  const toks: Tok[] = [];
  let pos = 0;
  while (pos < source.length) {
    re.lastIndex = pos;
    const m = re.exec(source);
    if (!m) {
      if (source.slice(pos).trim() === '') break;
      throw new Error('#ERROR');
    }
    if (m[1] !== undefined) toks.push({ k: 'n', v: Number(m[1]) });
    else if (m[2] !== undefined)
      toks.push({ k: 'r', c: columnIndex(m[2]), r: Number(m[3]) });
    else toks.push({ k: 'o', v: m[4] ?? '' });
    pos = re.lastIndex;
  }
  let at = 0;
  const isOp = (v: string) => {
    const t = toks[at];
    return t?.k === 'o' && t.v === v;
  };
  const primary = (): number => {
    const t = toks[at++];
    if (!t) throw new Error('#ERROR');
    if (t.k === 'n') return t.v;
    if (t.k === 'r') {
      if (t.r < 1) throw new Error('#REF');
      return resolve(t.c, t.r);
    }
    if (t.v === '(') {
      const v = expr();
      if (!isOp(')')) throw new Error('#ERROR');
      at++;
      return v;
    }
    throw new Error('#ERROR');
  };
  const unary = (): number => {
    if (isOp('-')) {
      at++;
      return -unary();
    }
    if (isOp('+')) {
      at++;
      return unary();
    }
    return primary();
  };
  const term = (): number => {
    let v = unary();
    while (isOp('*') || isOp('/')) {
      const mul = isOp('*');
      at++;
      const r = unary();
      v = mul ? v * r : v / r;
    }
    return v;
  };
  const expr = (): number => {
    let v = term();
    while (isOp('+') || isOp('-')) {
      const add = isOp('+');
      at++;
      const r = term();
      v = add ? v + r : v - r;
    }
    return v;
  };
  const result = expr();
  if (at < toks.length) throw new Error('#ERROR');
  if (!Number.isFinite(result)) throw new Error('#DIV/0');
  return result;
}

const errorText = '#ERROR';

/**
 * Opt-in formula support. Nothing in the core grid imports this module, so
 * bundlers drop it from grids that never use it. A value is a formula only
 * when the module is enabled, the column allows it, the column is editable
 * and the text starts with the prefix (no leading whitespace) and has content.
 */
export function createFormulaModule<TRow extends object>(
  api: GridApi<TRow>,
  options: FormulaModuleOptions = {},
): FormulaModule {
  let enabled = options.formulas?.enabled === true;
  let prefix = options.formulas?.prefix ?? '=';
  const checkPrefix = (value: unknown) => {
    if (typeof value !== 'string' || !value)
      throw new GridConfigError(
        'formulas.prefix',
        'expected a non-empty string',
      );
  };
  checkPrefix(prefix);
  const known = new Set(api.getColumns().map((c) => c.id));
  const allowed = new Map<string, boolean>();
  const editable = new Map<string, boolean>();
  (options.columns ?? []).forEach((def, i) => {
    if (!known.has(def.id))
      throw new GridConfigError(
        `columns[${i}].id`,
        `unknown column "${def.id}"`,
      );
    if (def.allowFormulas !== undefined) allowed.set(def.id, def.allowFormulas);
    if (def.editable !== undefined) editable.set(def.id, def.editable);
  });
  const listeners = new Set<() => void>();
  const notify = () => {
    for (const l of [...listeners]) {
      try {
        l();
      } catch (error) {
        console.error(error);
      }
    }
  };
  const isFormulaText = (raw: unknown, columnId: string): raw is string =>
    enabled &&
    allowed.get(columnId) !== false &&
    editable.get(columnId) !== false &&
    typeof raw === 'string' &&
    raw.length > prefix.length &&
    raw.startsWith(prefix);

  function cellNumber(r: number, c: number, stack: Set<string>): number {
    const rows = api.getState().rows;
    const cols = api.getColumns();
    const row = rows[r];
    const col = cols[c];
    if (!row || !col) throw new Error('#REF');
    const raw = api.getCellValue(row, col.id);
    if (isFormulaText(raw, col.id)) {
      const key = `${r}:${c}`;
      if (stack.has(key)) throw new Error('#CYCLE');
      stack.add(key);
      try {
        return evaluateExpression(raw.slice(prefix.length), (cc, rr) =>
          cellNumber(rr - 1, cc, stack),
        );
      } finally {
        stack.delete(key);
      }
    }
    if (typeof raw === 'number' && Number.isFinite(raw)) return raw;
    if (typeof raw === 'string' && raw.trim() && Number.isFinite(Number(raw)))
      return Number(raw);
    throw new Error('#VALUE');
  }

  const rawOf = (rowId: string, columnId: string): unknown => {
    const node = api.getRowNode(rowId);
    return node ? api.getCellValue(node.data, columnId) : undefined;
  };
  const compute = (rowId: string, columnId: string): number | undefined => {
    const node = api.getRowNode(rowId);
    const c = api.getColumns().findIndex((col) => col.id === columnId);
    if (!node || c < 0) return undefined;
    try {
      return cellNumber(node.index, c, new Set());
    } catch {
      return undefined;
    }
  };
  const isFormulaCell = (rowId: string, columnId: string): boolean =>
    isFormulaText(rawOf(rowId, columnId), columnId);

  const mod: FormulaModule = {
    isEnabled: () => enabled,
    setEnabled(value) {
      enabled = value;
      notify();
    },
    getPrefix: () => prefix,
    setPrefix(value) {
      checkPrefix(value);
      prefix = value;
      notify();
    },
    setAllowFormulas(columnId, allow) {
      if (!known.has(columnId))
        throw new GridConfigError('columnId', `unknown column "${columnId}"`);
      allowed.set(columnId, allow);
      notify();
    },
    isFormulaCell,
    getDisplayValue(rowId, columnId) {
      const raw = rawOf(rowId, columnId);
      if (isFormulaText(raw, columnId)) {
        const result = compute(rowId, columnId);
        return result === undefined ? errorText : String(result);
      }
      if (raw === null || raw === undefined) return '';
      if (typeof raw === 'string') return raw;
      if (
        typeof raw === 'number' ||
        typeof raw === 'boolean' ||
        typeof raw === 'bigint'
      )
        return String(raw);
      return JSON.stringify(raw) ?? '';
    },
    getCellDescription: (rowId, columnId) =>
      isFormulaCell(rowId, columnId) ? 'formula' : '',
    commit(rowId, columnId, value) {
      const node = api.getRowNode(rowId);
      const column = api.getColumns().find((c) => c.id === columnId);
      if (!node || !column)
        throw new GridConfigError(
          'commit',
          'expected an existing row and column',
        );
      if (column.field === undefined || column.field.includes('.'))
        throw new GridConfigError(
          'commit',
          'expected a column bound to a top-level field',
        );
      const field = column.field;
      const rows = api.getState().rows.slice();
      rows[node.index] = { ...node.data, [field]: value };
      api.setRows(rows);
      api.flush();
      const formula = isFormulaCell(rowId, columnId);
      if (formula) {
        const result = compute(rowId, columnId);
        try {
          options.onFormulaCommitted?.({
            rowId,
            columnId,
            value,
            result,
            error: result === undefined,
          });
        } catch (error) {
          console.error(error);
        }
      }
      notify();
    },
    onChange(listener) {
      listeners.add(listener);
      return () => {
        listeners.delete(listener);
      };
    },
    dispose() {
      listeners.clear();
    },
  };
  api.onDispose(() => mod.dispose());
  return mod;
}
