/**
 * Calculation: a dependency graph over the formulas of a workbook with
 * incremental recalculation. Cycles give #CIRC!; nothing recurses on the chain,
 * so long chains cannot overflow the stack.
 */
import { SheetError } from '../grid/sheet-errors.js';
import type { Scalar, SheetArg } from '../grid/sheet-functions.js';
import { cellKey, keyColumn, keyRow } from './address.js';
import { DependencyIndex, formulaId, type Precedent } from './dependencies.js';
import {
  circularError,
  compileFormula,
  evaluateCompiled,
  type CompiledFormula,
} from './evaluate.js';
import { createSpreadsheetRegistry } from './functions.js';
import type { BookState, SheetState } from './model.js';
import { referenceRect } from './references.js';

export interface FormulaNode {
  readonly id: number;
  readonly sheet: SheetState;
  readonly key: number;
  readonly compiled: CompiledFormula;
  /** One entry per reference; undefined when the sheet does not exist. */
  readonly precedents: readonly (Precedent | undefined)[];
  value: Scalar;
}

export interface CalculationEngine {
  /** Reads every formula again and calculates them all. */
  rebuild(): void;
  /** Recalculates what depends on the changed cells; returns the evaluations done. */
  update(changes: readonly { sheet: SheetState; key: number }[]): number;
  /** The computed value of a cell, or its typed value. */
  value(sheet: SheetState, key: number): Scalar;
}

export function createCalculationEngine(
  book: () => BookState,
  now: () => Date = () => new Date(),
): CalculationEngine {
  const registry = createSpreadsheetRegistry();
  const nodes = new Map<number, FormulaNode>();
  const volatile = new Set<number>();
  const index = new DependencyIndex();
  const ranges = new Map<string, SheetArg>();

  const value = (sheet: SheetState, key: number): Scalar => {
    const node = nodes.get(formulaId(sheet.id, key));
    return node ? node.value : (sheet.cells.get(key)?.v ?? null);
  };

  function read(precedent: Precedent | undefined): SheetArg {
    if (!precedent) return new SheetError('#REF!');
    const { sheet, rect, range } = precedent;
    if (!range) return value(sheet, cellKey(rect.top, rect.left));
    const bottom = Math.min(rect.bottom, sheet.meta.rows - 1);
    const right = Math.min(rect.right, sheet.meta.columns - 1);
    const id = `${sheet.id}:${rect.top}:${rect.left}:${bottom}:${right}`;
    const cached = ranges.get(id);
    if (cached !== undefined) return cached;
    const values: Scalar[] = [];
    for (let r = rect.top; r <= bottom; r++)
      for (let c = rect.left; c <= right; c++)
        values.push(value(sheet, cellKey(r, c)));
    const out = {
      rows: Math.max(0, bottom - rect.top + 1),
      cols: Math.max(0, right - rect.left + 1),
      values,
    };
    ranges.set(id, out);
    return out;
  }

  function precedentsOf(
    sheet: SheetState,
    compiled: CompiledFormula,
  ): (Precedent | undefined)[] {
    return compiled.refs.map((ref) => {
      const name = ref.sheet?.toLowerCase();
      const target =
        name === undefined
          ? sheet
          : book().sheets.find((s) => s.name.toLowerCase() === name);
      const rect = referenceRect(ref);
      return target && rect
        ? { sheet: target, rect, range: ref.to !== undefined }
        : undefined;
    });
  }

  function set(sheet: SheetState, key: number): number | undefined {
    const id = formulaId(sheet.id, key);
    const old = nodes.get(id);
    if (old) index.remove(old);
    nodes.delete(id);
    volatile.delete(id);
    const formula = sheet.cells.get(key)?.f;
    if (formula === undefined) return undefined;
    const compiled = compileFormula(formula, registry);
    const precedents = precedentsOf(sheet, compiled);
    const node = { id, sheet, key, compiled, precedents, value: null };
    nodes.set(id, node);
    index.add(node);
    if (compiled.volatile) volatile.add(id);
    return id;
  }

  function evaluate(node: FormulaNode, context: { now: Date }): void {
    node.value = evaluateCompiled(node.compiled, {
      registry,
      context,
      reference: (i) => read(node.precedents[i]),
    });
  }

  /** Evaluates the start cells and all that depends on them, precedents first. */
  function run(start: Iterable<number>): number {
    ranges.clear();
    const { order, cyclic } = index.order(start, nodes);
    const context = { now: now() };
    for (const node of cyclic) node.value = circularError;
    for (const node of order) evaluate(node, context);
    ranges.clear();
    return order.length + cyclic.length;
  }

  return {
    value,
    rebuild() {
      nodes.clear();
      volatile.clear();
      index.clear();
      for (const sheet of book().sheets)
        for (const [key, cell] of sheet.cells)
          if (cell.f !== undefined) set(sheet, key);
      run(nodes.keys());
    },
    update(changes) {
      const start = new Set<number>(volatile);
      for (const { sheet, key } of changes) {
        const id = set(sheet, key);
        if (id !== undefined) start.add(id);
        for (const dependent of index.dependents(
          sheet.id,
          keyRow(key),
          keyColumn(key),
        ))
          start.add(dependent);
      }
      return run(start);
    },
  };
}
