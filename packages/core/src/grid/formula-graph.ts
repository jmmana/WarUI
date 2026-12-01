import { GridConfigError } from './create-grid.js';
import {
  columnLettersToIndex,
  indexToColumnLetters,
} from './cell-references.js';
import {
  createFormulaEngine,
  formulaAstChildren,
  type FormulaAst,
} from './formula-parser.js';

export type RecalcErrorCode =
  | '#ERROR!'
  | '#NAME?'
  | '#DIV/0!'
  | '#VALUE!'
  | '#REF!'
  | '#CYCLE!'
  | '#NUM!'
  | '#N/A'
  | '#NULL!';

/** Value of a formula cell that failed. */
export interface RecalcError {
  readonly error: RecalcErrorCode;
}

export type RecalcInput = number | string | boolean | null;
export type RecalcValue = RecalcInput | RecalcError;

/** Payload of the `recalculated` event. */
export interface RecalculatedEvent {
  /** Formula cells that were recalculated, in topological order. */
  readonly changedCells: readonly string[];
  /** Number of formula evaluations in this pass. */
  readonly evaluations: number;
  readonly full: boolean;
}

export interface RecalcEngineOptions {
  readonly formulas?: {
    /** Hint for renderers: flash recalculated cells. Defaults to false. */
    readonly debugFlashRecalc?: boolean;
    readonly maxFormulaLength?: number;
    readonly maxAstDepth?: number;
    /** Largest range expanded into graph edges. Defaults to 10000. A larger range gives #REF!. */
    readonly maxRangeCells?: number;
  };
  readonly onRecalculated?: (event: RecalculatedEvent) => void;
}

export interface RecalcEngine {
  /** Sets one cell. A string starting with `=` (and longer than one character) is a formula. */
  setCell(address: string, input: RecalcInput): RecalculatedEvent;
  /** Sets many cells in one recalculation pass, for example a paste. */
  setCells(
    entries:
      | Readonly<Record<string, RecalcInput>>
      | readonly (readonly [string, RecalcInput])[],
  ): RecalculatedEvent;
  getValue(address: string): RecalcValue;
  /** Formula text of a cell, or undefined for constants and empty cells. */
  getFormula(address: string): string | undefined;
  /** Cells that depend on the address. Transitive unless `direct` is true. Row-major order. */
  getDependents(
    address: string,
    options?: { readonly direct?: boolean },
  ): string[];
  /** Cells the address reads. Transitive unless `direct` is true. Row-major order. */
  getPrecedents(
    address: string,
    options?: { readonly direct?: boolean },
  ): string[];
  /** `full` re-evaluates every formula. Otherwise nothing is pending and the result is empty. */
  recalculate(options?: { readonly full?: boolean }): RecalculatedEvent;
  on(
    event: 'recalculated',
    listener: (event: RecalculatedEvent) => void,
  ): () => void;
  getEvaluationCount(): number;
  isFlashEnabled(): boolean;
  setFlashEnabled(enabled: boolean): void;
}

const addressRe = /^([A-Za-z]{1,3})([1-9]\d*)$/;

function normalize(address: unknown, path = 'address'): string {
  const m = typeof address === 'string' ? addressRe.exec(address.trim()) : null;
  if (!m)
    throw new GridConfigError(
      path,
      `invalid cell address ${JSON.stringify(address) ?? 'undefined'}`,
    );
  return `${(m[1] as string).toUpperCase()}${m[2] as string}`;
}

function split(address: string): { col: number; row: number } {
  const m = addressRe.exec(address) as RegExpExecArray;
  return { col: columnLettersToIndex(m[1] as string), row: Number(m[2]) };
}

function compareAddress(a: string, b: string): number {
  const x = split(a);
  const y = split(b);
  return x.row - y.row || x.col - y.col;
}

const err = (error: RecalcErrorCode): RecalcError => ({ error });
const isErr = (value: unknown): value is RecalcError =>
  typeof value === 'object' && value !== null;

function toNumber(value: RecalcValue): number | RecalcError {
  if (isErr(value)) return value;
  if (value === null) return 0;
  if (typeof value === 'number') return value;
  if (typeof value === 'boolean') return value ? 1 : 0;
  const text = value.trim();
  const n = Number(text);
  return text === '' || Number.isNaN(n) ? err('#VALUE!') : n;
}

function toText(value: Exclude<RecalcValue, RecalcError>): string {
  if (value === null) return '';
  if (typeof value === 'boolean') return value ? 'TRUE' : 'FALSE';
  return String(value);
}

function truthy(value: Exclude<RecalcValue, RecalcError>): boolean {
  if (typeof value === 'string') return value !== '';
  return Boolean(value);
}

interface Cell {
  raw: RecalcInput;
  formula?: { text: string; ast?: FormulaAst; error?: RecalcErrorCode };
  value: RecalcValue;
}

/**
 * Dependency graph with incremental recalculation. Every formula records the
 * cells it reads (ranges are expanded into one edge per cell, up to
 * maxRangeCells). A change recalculates only the transitive dependents, in
 * topological order, with at most one evaluation per cell and pass.
 */
export function createRecalcEngine(
  options: RecalcEngineOptions = {},
): RecalcEngine {
  const f = options.formulas ?? {};
  const maxRange = f.maxRangeCells ?? 10000;
  if (!Number.isSafeInteger(maxRange) || maxRange < 1)
    throw new GridConfigError(
      'formulas.maxRangeCells',
      'expected a positive integer',
    );
  const parser = createFormulaEngine({
    formulas: {
      ...(f.maxFormulaLength !== undefined && {
        maxFormulaLength: f.maxFormulaLength,
      }),
      ...(f.maxAstDepth !== undefined && { maxAstDepth: f.maxAstDepth }),
    },
  });
  let flash = f.debugFlashRecalc === true;
  let evaluations = 0;
  const cells = new Map<string, Cell>();
  const precedents = new Map<string, Set<string>>();
  const dependents = new Map<string, Set<string>>();
  const listeners = new Set<(event: RecalculatedEvent) => void>();
  if (options.onRecalculated) listeners.add(options.onRecalculated);

  const read = (address: string): RecalcValue =>
    cells.get(address)?.value ?? null;

  function expand(from: string, to: string): string[] | undefined {
    const a = split(from);
    const b = split(to);
    const r0 = Math.min(a.row, b.row);
    const r1 = Math.max(a.row, b.row);
    const c0 = Math.min(a.col, b.col);
    const c1 = Math.max(a.col, b.col);
    if ((r1 - r0 + 1) * (c1 - c0 + 1) > maxRange) return undefined;
    const out: string[] = [];
    for (let r = r0; r <= r1; r++)
      for (let c = c0; c <= c1; c++) out.push(`${indexToColumnLetters(c)}${r}`);
    return out;
  }

  type Compiled =
    { ast: FormulaAst; deps: Set<string> } | { error: RecalcErrorCode };
  function compile(text: string): Compiled {
    const checked = parser.validate(text);
    if (!checked.valid) return { error: checked.error?.code ?? '#ERROR!' };
    const parsed = parser.parse(text);
    if (!parsed.ok) return { error: parsed.error.code };
    const deps = new Set<string>();
    const stack: FormulaAst[] = [parsed.ast];
    for (;;) {
      const node = stack.pop();
      if (!node) break;
      if (node.type === 'ref') deps.add(node.ref);
      else if (node.type === 'range') {
        const list = expand(node.from, node.to);
        if (!list) return { error: '#REF!' };
        for (const item of list) deps.add(item);
      }
      for (const child of formulaAstChildren(node)) stack.push(child);
    }
    return { ast: parsed.ast, deps };
  }

  function unlink(address: string): void {
    const old = precedents.get(address);
    if (!old) return;
    for (const p of old) {
      const set = dependents.get(p);
      set?.delete(address);
      if (set && set.size === 0) dependents.delete(p);
    }
    precedents.delete(address);
  }
  function link(address: string, deps: Set<string>): void {
    precedents.set(address, deps);
    for (const p of deps) {
      let set = dependents.get(p);
      if (!set) {
        set = new Set();
        dependents.set(p, set);
      }
      set.add(address);
    }
  }

  function closure(
    seeds: Iterable<string>,
    graph: Map<string, Set<string>>,
  ): Set<string> {
    const seen = new Set<string>();
    const queue = [...seeds];
    for (let i = 0; i < queue.length; i++) {
      for (const next of graph.get(queue[i] as string) ?? []) {
        if (seen.has(next)) continue;
        seen.add(next);
        queue.push(next);
      }
    }
    return seen;
  }

  function collect(
    args: readonly FormulaAst[],
  ): { nums: number[]; all: RecalcValue[] } | RecalcError {
    const nums: number[] = [];
    const all: RecalcValue[] = [];
    for (const arg of args) {
      if (arg.type === 'range') {
        const list = expand(arg.from, arg.to);
        if (!list) return err('#REF!');
        for (const address of list) {
          const v = read(address);
          if (isErr(v)) return v;
          all.push(v);
          if (typeof v === 'number') nums.push(v);
        }
      } else {
        const v = evaluate(arg);
        if (isErr(v)) return v;
        all.push(v);
        const n = toNumber(v);
        if (!isErr(n)) nums.push(n);
      }
    }
    return { nums, all };
  }

  function call(node: Extract<FormulaAst, { type: 'call' }>): RecalcValue {
    const args = node.args;
    const one = (): RecalcValue | undefined => {
      const first = args[0];
      return args.length === 1 && first ? evaluate(first) : undefined;
    };
    switch (node.name) {
      case 'IF': {
        const [c, a, b] = args;
        if (!c || !a || args.length > 3) return err('#VALUE!');
        const cond = evaluate(c);
        if (isErr(cond)) return cond;
        const pick = truthy(cond) ? a : b;
        return pick ? evaluate(pick) : false;
      }
      case 'AND':
      case 'OR': {
        if (!args.length) return err('#VALUE!');
        let result = node.name === 'AND';
        for (const arg of args) {
          const v = evaluate(arg);
          if (isErr(v)) return v;
          result =
            node.name === 'AND' ? result && truthy(v) : result || truthy(v);
        }
        return result;
      }
      case 'NOT': {
        const v = one();
        if (v === undefined) return err('#VALUE!');
        return isErr(v) ? v : !truthy(v);
      }
      case 'ABS': {
        const v = one();
        if (v === undefined) return err('#VALUE!');
        const n = toNumber(v);
        return isErr(n) ? n : Math.abs(n);
      }
      case 'LEN': {
        const v = one();
        if (v === undefined) return err('#VALUE!');
        return isErr(v) ? v : toText(v).length;
      }
      case 'ROUND': {
        const [x, d] = args;
        if (!x || args.length > 2) return err('#VALUE!');
        const n = toNumber(evaluate(x));
        if (isErr(n)) return n;
        const digits = d ? toNumber(evaluate(d)) : 0;
        if (isErr(digits)) return digits;
        const scale = 10 ** Math.trunc(digits);
        return Math.round(n * scale) / scale;
      }
      case 'IFERROR': {
        const [x, fallback] = args;
        if (!x || !fallback || args.length !== 2) return err('#VALUE!');
        const v = evaluate(x);
        return isErr(v) ? evaluate(fallback) : v;
      }
      case 'ISERROR': {
        const v = one();
        if (v === undefined) return err('#VALUE!');
        return isErr(v);
      }
      case 'NA':
        return args.length ? err('#VALUE!') : err('#N/A');
      case 'INTERSECT': {
        const [a, b] = args;
        if (args.length !== 2 || a?.type !== 'range' || b?.type !== 'range')
          return err('#VALUE!');
        const a0 = split(a.from);
        const a1 = split(a.to);
        const b0 = split(b.from);
        const b1 = split(b.to);
        const c0 = Math.max(Math.min(a0.col, a1.col), Math.min(b0.col, b1.col));
        const c1 = Math.min(Math.max(a0.col, a1.col), Math.max(b0.col, b1.col));
        const r0 = Math.max(Math.min(a0.row, a1.row), Math.min(b0.row, b1.row));
        const r1 = Math.min(Math.max(a0.row, a1.row), Math.max(b0.row, b1.row));
        if (c0 > c1 || r0 > r1) return err('#NULL!');
        if (c0 !== c1 || r0 !== r1) return err('#VALUE!');
        return read(`${indexToColumnLetters(c0)}${r0}`);
      }
      case 'SUM':
      case 'AVERAGE':
      case 'MIN':
      case 'MAX':
      case 'COUNT':
      case 'CONCAT': {
        const got = collect(args);
        if ('error' in got) return got;
        const { nums, all } = got;
        if (node.name === 'CONCAT')
          return all
            .map((v) => toText(v as Exclude<RecalcValue, RecalcError>))
            .join('');
        if (node.name === 'COUNT') return nums.length;
        if (node.name === 'SUM') return nums.reduce((s, n) => s + n, 0);
        if (node.name === 'AVERAGE')
          return nums.length
            ? nums.reduce((s, n) => s + n, 0) / nums.length
            : err('#DIV/0!');
        if (!nums.length) return 0;
        return node.name === 'MIN' ? Math.min(...nums) : Math.max(...nums);
      }
      default:
        return err('#NAME?');
    }
  }

  function evaluate(ast: FormulaAst): RecalcValue {
    switch (ast.type) {
      case 'number':
      case 'string':
      case 'boolean':
        return ast.value;
      case 'ref':
        return read(ast.ref);
      case 'range':
        return err('#VALUE!');
      case 'name':
        return err('#NAME?');
      case 'unary': {
        const n = toNumber(evaluate(ast.operand));
        return isErr(n) ? n : ast.op === '-' ? -n : n;
      }
      case 'percent': {
        const n = toNumber(evaluate(ast.operand));
        return isErr(n) ? n : n / 100;
      }
      case 'call':
        return call(ast);
      case 'binary': {
        const l = evaluate(ast.left);
        if (isErr(l)) return l;
        const r = evaluate(ast.right);
        if (isErr(r)) return r;
        if (ast.op === '&') return toText(l) + toText(r);
        if (
          ast.op === '=' ||
          ast.op === '<>' ||
          ast.op === '<' ||
          ast.op === '>' ||
          ast.op === '<=' ||
          ast.op === '>='
        ) {
          let c: number;
          if (typeof l === 'number' && typeof r === 'number')
            c = l < r ? -1 : l > r ? 1 : 0;
          else {
            const a = toText(l);
            const b = toText(r);
            c = a < b ? -1 : a > b ? 1 : 0;
          }
          switch (ast.op) {
            case '=':
              return c === 0;
            case '<>':
              return c !== 0;
            case '<':
              return c < 0;
            case '>':
              return c > 0;
            case '<=':
              return c <= 0;
            default:
              return c >= 0;
          }
        }
        const a = toNumber(l);
        if (isErr(a)) return a;
        const b = toNumber(r);
        if (isErr(b)) return b;
        let out: number;
        if (ast.op === '+') out = a + b;
        else if (ast.op === '-') out = a - b;
        else if (ast.op === '*') out = a * b;
        else if (ast.op === '/') {
          if (b === 0) return err('#DIV/0!');
          out = a / b;
        } else out = a ** b;
        return Number.isFinite(out) ? out : err('#NUM!');
      }
    }
  }

  function emit(event: RecalculatedEvent): void {
    for (const listener of [...listeners]) {
      try {
        listener(event);
      } catch (error) {
        console.error(error);
      }
    }
  }

  function recalc(affected: Set<string>, full: boolean): RecalculatedEvent {
    const before = evaluations;
    const indegree = new Map<string, number>();
    for (const a of affected) {
      let n = 0;
      for (const p of precedents.get(a) ?? []) if (affected.has(p)) n++;
      indegree.set(a, n);
    }
    const queue = [...affected]
      .filter((a) => indegree.get(a) === 0)
      .sort(compareAddress);
    const done = new Set<string>();
    for (let i = 0; i < queue.length; i++) {
      const address = queue[i] as string;
      done.add(address);
      const cell = cells.get(address);
      const formula = cell?.formula;
      if (cell && formula) {
        if (formula.ast) {
          evaluations++;
          cell.value = evaluate(formula.ast);
        } else cell.value = err(formula.error ?? '#ERROR!');
      }
      for (const d of dependents.get(address) ?? []) {
        if (!affected.has(d)) continue;
        const left = (indegree.get(d) ?? 0) - 1;
        indegree.set(d, left);
        if (left === 0) queue.push(d);
      }
    }
    const stuck = [...affected]
      .filter((a) => !done.has(a))
      .sort(compareAddress);
    for (const address of stuck) {
      const cell = cells.get(address);
      if (cell) cell.value = err('#CYCLE!');
    }
    const event: RecalculatedEvent = {
      changedCells: Object.freeze([...queue, ...stuck]),
      evaluations: evaluations - before,
      full,
    };
    if (event.changedCells.length) emit(event);
    return event;
  }

  function apply(
    entries: readonly (readonly [string, RecalcInput])[],
  ): RecalculatedEvent {
    const checked = entries.map(([address, input]) => {
      const normalized = normalize(address);
      const ok =
        input === null ||
        typeof input === 'string' ||
        typeof input === 'boolean' ||
        (typeof input === 'number' && Number.isFinite(input));
      if (!ok)
        throw new GridConfigError(
          `cells.${normalized}`,
          'expected a finite number, string, boolean or null',
        );
      return [normalized, input] as const;
    });
    const seeds = new Set<string>();
    for (const [address, input] of checked) {
      unlink(address);
      seeds.add(address);
      if (typeof input === 'string' && input.length > 1 && input[0] === '=') {
        const c = compile(input);
        if ('error' in c)
          cells.set(address, {
            raw: input,
            formula: { text: input, error: c.error },
            value: err(c.error),
          });
        else {
          cells.set(address, {
            raw: input,
            formula: { text: input, ast: c.ast },
            value: null,
          });
          link(address, c.deps);
        }
      } else if (input === null) cells.delete(address);
      else cells.set(address, { raw: input, value: input });
    }
    const affected = new Set<string>();
    for (const s of seeds) if (cells.get(s)?.formula) affected.add(s);
    for (const d of closure(seeds, dependents)) affected.add(d);
    return recalc(affected, false);
  }

  const sorted = (set: Set<string>) => [...set].sort(compareAddress);

  return {
    setCell: (address, input) => apply([[address, input]]),
    setCells(entries) {
      const list: (readonly [string, RecalcInput])[] = Array.isArray(entries)
        ? (entries as readonly (readonly [string, RecalcInput])[]).slice()
        : Object.entries(entries as Record<string, RecalcInput>);
      return apply(list);
    },
    getValue: (address) => read(normalize(address)),
    getFormula: (address) => cells.get(normalize(address))?.formula?.text,
    getDependents(address, o = {}) {
      const a = normalize(address);
      return sorted(
        o.direct ? new Set(dependents.get(a) ?? []) : closure([a], dependents),
      );
    },
    getPrecedents(address, o = {}) {
      const a = normalize(address);
      return sorted(
        o.direct ? new Set(precedents.get(a) ?? []) : closure([a], precedents),
      );
    },
    recalculate(o = {}) {
      if (!o.full) return { changedCells: [], evaluations: 0, full: false };
      const all = new Set<string>();
      for (const [address, cell] of cells) if (cell.formula) all.add(address);
      return recalc(all, true);
    },
    on(_event, listener) {
      listeners.add(listener);
      return () => {
        listeners.delete(listener);
      };
    },
    getEvaluationCount: () => evaluations,
    isFlashEnabled: () => flash,
    setFlashEnabled(enabled) {
      flash = enabled;
    },
  };
}
