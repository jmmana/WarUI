/**
 * `formulas` of `<war-grid>` (GRID-A13). Loaded on demand by the element, so
 * grids without formulas never download the parser. Formulas are parsed into a
 * syntax tree and walked: no `eval`, no `Function`.
 */
import type { CellEditingOptions } from './cell-editing.js';
import { indexToColumnLetters } from './cell-references.js';
import { createCycleEngine } from './formula-cycles.js';
import type { RecalcInput } from './formula-graph.js';
import type { ColumnDef } from './create-grid.js';

export interface WarGridFormulaOptions {
  /**
   * Column ids that accept formulas, besides the columns with
   * `allowFormulas`. No column is calculated unless it is named here or flagged.
   */
  readonly columns?: readonly string[];
  /** Longest formula text, 2000 by default. */
  readonly maxFormulaLength?: number;
  /** Deepest nesting, 32 by default. */
  readonly maxAstDepth?: number;
  /** Largest range, 10000 cells by default; a larger one gives `#REF!`. */
  readonly maxRangeCells?: number;
}

type Row = Record<string, unknown>;

const isFormula = (value: unknown): value is string =>
  typeof value === 'string' && value.length > 1 && value.startsWith('=');

const numeric = (text: string) =>
  text.trim() !== '' && Number.isFinite(Number(text));

function input(value: unknown, calculates: boolean): RecalcInput {
  if (typeof value === 'number')
    return Number.isFinite(value) ? value : String(value);
  if (typeof value === 'boolean') return value;
  if (typeof value !== 'string' || value === '') return null;
  if (isFormula(value)) return calculates ? value : ` ${value}`;
  return numeric(value) ? Number(value) : value;
}

export function createElementFormulas<
  TColumn extends ColumnDef<Row> & { readonly allowFormulas?: boolean },
>(
  options: WarGridFormulaOptions,
  definitions: readonly TColumn[],
  rows: () => readonly Row[],
) {
  const allowed = new Set(
    definitions
      .filter(
        (column) =>
          typeof column.field === 'string' &&
          !column.field.includes('.') &&
          !column.valueGetter &&
          (column.allowFormulas ??
            options.columns?.includes(column.id) === true),
      )
      .map((column) => column.id),
  );
  const read = (row: Row, column: TColumn): unknown =>
    column.valueGetter
      ? column.valueGetter(row)
      : row[column.field ?? column.id];

  let seen: readonly Row[] | undefined;
  let results = new WeakMap<Row, Map<string, unknown>>();

  // `A1` is the first column of `columns` in the first row of `rowData`:
  // sorting, filtering and hiding do not move references.
  const calculate = (all: readonly Row[]) => {
    seen = all;
    results = new WeakMap();
    const cells: [string, RecalcInput][] = [];
    const formulas: [Row, string, string][] = [];
    all.forEach((row, index) => {
      definitions.forEach((column, position) => {
        const raw = read(row, column);
        const address = `${indexToColumnLetters(position)}${index + 1}`;
        const calculates = allowed.has(column.id);
        const value = input(raw, calculates);
        if (value !== null) cells.push([address, value]);
        if (calculates && isFormula(raw))
          formulas.push([row, column.id, address]);
      });
    });
    if (formulas.length === 0) return;
    const engine = createCycleEngine({ formulas: options });
    engine.setCells(cells);
    for (const [row, id, address] of formulas) {
      const value = engine.getValue(address);
      const own = results.get(row) ?? new Map<string, unknown>();
      results.set(
        row,
        own.set(
          id,
          typeof value === 'object' && value !== null ? value.error : value,
        ),
      );
    }
  };

  const columns = definitions.map((column): TColumn => {
    if (!allowed.has(column.id)) return column;
    return {
      ...column,
      // Other rows decide the result, so it is never cached by row.
      cacheValue: false,
      valueGetter: (row: Row) => {
        const all = rows();
        if (all !== seen) calculate(all);
        const own = results.get(row);
        return own?.has(column.id) ? own.get(column.id) : read(row, column);
      },
    };
  });

  const field = new Map(
    definitions.map((column) => [column.id, column.field ?? column.id]),
  );
  const editing: NonNullable<CellEditingOptions<Row>['source']> = {
    raw: (row, columnId) =>
      allowed.has(columnId) ? row[field.get(columnId)!] : undefined,
    parse: (columnId, text, previous) => {
      if (!allowed.has(columnId)) return undefined;
      if (isFormula(text)) return text;
      return isFormula(previous) && numeric(text) ? Number(text) : undefined;
    },
  };

  const positions = new Map(definitions.map((column, i) => [column.id, i]));
  return {
    columns,
    editing,
    accepts: (id: string) => allowed.has(id),
    /** Position of a column in the formula sheet: `A` is 0. */
    position: (id: string) => positions.get(id) ?? 0,
  };
}

export type ElementFormulas = ReturnType<typeof createElementFormulas>;
