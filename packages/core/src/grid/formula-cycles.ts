import { columnLettersToIndex } from './cell-references.js';
import {
  createRecalcEngine,
  type RecalcEngine,
  type RecalcEngineOptions,
  type RecalcInput,
  type RecalculatedEvent,
} from './formula-graph.js';

/** Payload of the `cycleDetected` event. */
export interface CycleDetected {
  /** Ordered path along precedents, ending at its start, e.g. A1, C1, B1, A1. */
  readonly path: readonly string[];
  /** Every cell of the strongly connected component, row-major. */
  readonly cells: readonly string[];
}

export interface CycleEngineOptions extends RecalcEngineOptions {
  readonly formulas?: NonNullable<RecalcEngineOptions['formulas']> & {
    /** Text shown for cells in or downstream of a cycle. Defaults to #CYCLE!. */
    readonly cycleErrorValue?: string;
  };
}

export interface CycleEngine extends Omit<
  RecalcEngine,
  'on' | 'setCell' | 'setCells' | 'recalculate'
> {
  setCell(address: string, input: RecalcInput): RecalculatedEvent;
  setCells(
    entries:
      | Readonly<Record<string, RecalcInput>>
      | readonly (readonly [string, RecalcInput])[],
  ): RecalculatedEvent;
  recalculate(options?: { readonly full?: boolean }): RecalculatedEvent;
  on(
    event: 'recalculated',
    listener: (event: RecalculatedEvent) => void,
  ): () => void;
  on(
    event: 'cycleDetected',
    listener: (event: CycleDetected) => void,
  ): () => void;
  /** Static (graph-based) cycles among the formula cells, one path per component. */
  findCycles(): string[][];
  /** Display text of a cell, using cycleErrorValue for cycle errors. */
  getDisplay(address: string): string;
  /** `war-cell-error-cycle` for a cell in or downstream of a cycle, else empty. */
  getCellClass(address: string): string;
  /** aria-invalid and an accessible description naming the cycle path. */
  getCellAria(address: string): {
    readonly invalid: boolean;
    readonly description: string;
  };
}

export const formatCyclePath = (path: readonly string[]): string =>
  path.join(' \u2192 ');

/**
 * Iterative Tarjan SCC. Returns one path per cyclic component (more than one
 * node, or a self-reference). The path follows precedents and returns to its
 * start. No recursion, so 100,000 nodes cannot overflow the stack.
 */
export function findCyclesInGraph(
  nodes: readonly string[],
  precedents: (node: string) => Iterable<string>,
): string[][] {
  const order = new Map(nodes.map((n, i) => [n, i]));
  const index = new Map<string, number>();
  const low = new Map<string, number>();
  const onStack = new Set<string>();
  const stack: string[] = [];
  const components: string[][] = [];
  let counter = 0;
  for (const root of nodes) {
    if (index.has(root)) continue;
    const frames: { node: string; it: Iterator<string> }[] = [];
    const enter = (n: string) => {
      index.set(n, counter);
      low.set(n, counter);
      counter++;
      stack.push(n);
      onStack.add(n);
      frames.push({ node: n, it: precedents(n)[Symbol.iterator]() });
    };
    enter(root);
    while (frames.length) {
      const frame = frames[frames.length - 1] as (typeof frames)[number];
      const next = frame.it.next();
      if (!next.done) {
        const w = next.value;
        if (!order.has(w)) continue;
        if (!index.has(w)) enter(w);
        else if (onStack.has(w))
          low.set(
            frame.node,
            Math.min(low.get(frame.node) as number, index.get(w) as number),
          );
        continue;
      }
      frames.pop();
      const v = frame.node;
      const parent = frames[frames.length - 1];
      if (parent)
        low.set(
          parent.node,
          Math.min(low.get(parent.node) as number, low.get(v) as number),
        );
      if (low.get(v) === index.get(v)) {
        const comp: string[] = [];
        for (;;) {
          const w = stack.pop() as string;
          onStack.delete(w);
          comp.push(w);
          if (w === v) break;
        }
        components.push(comp);
      }
    }
  }
  const paths: string[][] = [];
  for (const comp of components) {
    const set = new Set(comp);
    const start = comp.reduce((a, b) =>
      (order.get(b) as number) < (order.get(a) as number) ? b : a,
    );
    if (comp.length === 1) {
      let self = false;
      for (const p of precedents(start)) if (p === start) self = true;
      if (!self) continue;
    }
    const parent = new Map<string, string>();
    const seen = new Set<string>([start]);
    const queue = [start];
    let found: string[] | undefined;
    for (let i = 0; i < queue.length && !found; i++) {
      const u = queue[i] as string;
      for (const p of precedents(u)) {
        if (!set.has(p)) continue;
        if (p === start) {
          const chain = [u];
          let c = u;
          while (c !== start) {
            c = parent.get(c) as string;
            chain.push(c);
          }
          found = [...chain.reverse(), start];
          break;
        }
        if (!seen.has(p)) {
          seen.add(p);
          parent.set(p, u);
          queue.push(p);
        }
      }
    }
    if (found) paths.push(found);
  }
  return paths.sort(
    (a, b) =>
      (order.get(a[0] as string) as number) -
      (order.get(b[0] as string) as number),
  );
}

const addressRe = /^([A-Za-z]{1,3})([1-9]\d*)$/;
const norm = (a: string): string => a.trim().toUpperCase();
function rowMajor(a: string, b: string): number {
  const x = addressRe.exec(a) as RegExpExecArray;
  const y = addressRe.exec(b) as RegExpExecArray;
  return (
    Number(x[2]) - Number(y[2]) ||
    columnLettersToIndex(x[1] as string) - columnLettersToIndex(y[1] as string)
  );
}

/** Recalculation engine with static cycle reporting. */
export function createCycleEngine(
  options: CycleEngineOptions = {},
): CycleEngine {
  const errorText = options.formulas?.cycleErrorValue ?? '#CYCLE!';
  const base = createRecalcEngine(options);
  const tracked = new Set<string>();
  const listeners = new Set<(event: CycleDetected) => void>();
  let reported = new Set<string>();
  let current: string[][] = [];

  const compute = (): string[][] => {
    const nodes = [...tracked]
      .filter((a) => base.getFormula(a) !== undefined)
      .sort(rowMajor);
    return findCyclesInGraph(nodes, (n) =>
      base.getPrecedents(n, { direct: true }),
    );
  };
  const check = () => {
    current = compute();
    const next = new Set<string>();
    for (const path of current) {
      const sig = path.join('>');
      next.add(sig);
      if (reported.has(sig)) continue;
      const event: CycleDetected = {
        path: Object.freeze([...path]),
        cells: Object.freeze([...new Set(path)].sort(rowMajor)),
      };
      for (const l of [...listeners]) {
        try {
          l(event);
        } catch (error) {
          console.error(error);
        }
      }
    }
    reported = next;
  };
  const isCycleError = (address: string): boolean => {
    const v = base.getValue(address);
    return typeof v === 'object' && v !== null && v.error === '#CYCLE!';
  };
  const pathOf = (address: string): string[] | undefined =>
    current.find((p) => p.includes(address));

  return {
    ...base,
    setCell(address, input) {
      tracked.add(norm(address));
      const event = base.setCell(address, input);
      check();
      return event;
    },
    setCells(entries) {
      const list: readonly (readonly [string, RecalcInput])[] = Array.isArray(
        entries,
      )
        ? (entries as readonly (readonly [string, RecalcInput])[])
        : Object.entries(entries as Record<string, RecalcInput>);
      for (const [a] of list) tracked.add(norm(a));
      const event = base.setCells(entries);
      check();
      return event;
    },
    recalculate(o) {
      const event = base.recalculate(o);
      check();
      return event;
    },
    on(event: string, listener: (e: never) => void): () => void {
      if (event === 'cycleDetected') {
        const l = listener as (e: CycleDetected) => void;
        listeners.add(l);
        return () => {
          listeners.delete(l);
        };
      }
      return base.on('recalculated', listener as never);
    },
    findCycles: () => compute(),
    getDisplay(address) {
      const a = norm(address);
      if (isCycleError(a)) return errorText;
      const v = base.getValue(a);
      if (typeof v === 'object' && v !== null) return v.error;
      return v === null ? '' : String(v);
    },
    getCellClass: (address) =>
      isCycleError(norm(address)) ? 'war-cell-error-cycle' : '',
    getCellAria(address) {
      const a = norm(address);
      if (!isCycleError(a)) return { invalid: false, description: '' };
      const path = pathOf(a);
      return {
        invalid: true,
        description: path
          ? `Circular reference: ${formatCyclePath(path)}`
          : 'Depends on a circular reference',
      };
    },
  };
}
