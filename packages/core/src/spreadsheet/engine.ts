/**
 * Calculation: a dependency graph over the formulas of a workbook with
 * incremental recalculation. Cycles give #CIRC!; nothing recurses on the chain,
 * so long chains cannot overflow the stack.
 */
import { SheetError } from '../grid/sheet-errors.js';
import type { Scalar, SheetArg } from '../grid/sheet-functions.js';
import { keyColumn, keyRow } from './address.js';
import { DependencyIndex, formulaId, type Precedent } from './dependencies.js';
import {
  circularError,
  compileFormula,
  evaluateCompiled,
  type CompiledFormula,
} from './evaluate.js';
import { createSpreadsheetRegistry } from './functions.js';
import { createRangeReader, getPrecedents } from './precedents.js';
import type { BookState, SheetState } from './model.js';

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

/** The formulas of a workbook as nodes of a dependency graph. */
class FormulaGraph implements CalculationEngine {
  readonly #registry = createSpreadsheetRegistry();
  readonly #nodes = new Map<number, FormulaNode>();
  readonly #volatile = new Set<number>();
  readonly #index = new DependencyIndex();
  readonly #read = createRangeReader((sheet, key) => this.value(sheet, key));

  constructor(
    readonly book: () => BookState,
    readonly now: () => Date,
  ) {}

  /** Bound, so that it can be handed to the exporters as a function. */
  readonly value = (sheet: SheetState, key: number): Scalar => {
    const node = this.#nodes.get(formulaId(sheet.id, key));
    return node ? node.value : (sheet.cells.get(key)?.v ?? null);
  };

  rebuild(): void {
    this.#nodes.clear();
    this.#volatile.clear();
    this.#index.clear();
    for (const sheet of this.book().sheets)
      for (const [key, cell] of sheet.cells)
        if (cell.f !== undefined) this.#set(sheet, key);
    this.#run(this.#nodes.keys());
  }

  update(changes: readonly { sheet: SheetState; key: number }[]): number {
    const start = new Set<number>(this.#volatile);
    for (const { sheet, key } of changes) {
      const id = this.#set(sheet, key);
      if (id !== undefined) start.add(id);
      for (const dependent of this.#index.dependents(
        sheet.id,
        keyRow(key),
        keyColumn(key),
      ))
        start.add(dependent);
    }
    return this.#run(start);
  }

  /** Reads the formula of one cell again; returns its node id when it has one. */
  #set(sheet: SheetState, key: number): number | undefined {
    const id = formulaId(sheet.id, key);
    const old = this.#nodes.get(id);
    if (old) this.#index.remove(old);
    this.#nodes.delete(id);
    this.#volatile.delete(id);
    const formula = sheet.cells.get(key)?.f;
    if (formula === undefined) return undefined;
    const compiled = compileFormula(formula, this.#registry);
    const precedents = getPrecedents(this.book(), sheet, compiled);
    const node = { id, sheet, key, compiled, precedents, value: null };
    this.#nodes.set(id, node);
    this.#index.add(node);
    if (compiled.volatile) this.#volatile.add(id);
    return id;
  }

  /** Evaluates the start cells and all that depends on them, precedents first. */
  #run(start: Iterable<number>): number {
    this.#read.clear();
    const { order, cyclic } = this.#index.order(start, this.#nodes);
    const context = { now: this.now() };
    for (const node of cyclic) node.value = circularError;
    for (const node of order)
      node.value = evaluateCompiled(node.compiled, {
        registry: this.#registry,
        context,
        reference: (i) => this.#read.read(node.precedents[i]),
      });
    this.#read.clear();
    return order.length + cyclic.length;
  }
}

/** Creates the engine that calculates the formulas of a workbook. */
export function createCalculationEngine(
  book: () => BookState,
  now: () => Date = () => new Date(),
): CalculationEngine {
  return new FormulaGraph(book, now);
}
