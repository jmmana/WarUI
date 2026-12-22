/** Which formulas read which cells, and the order to calculate them in. */
import {
  cellKey,
  keyColumn,
  keyRow,
  rectContains,
  type CellRect,
} from './address.js';
import type { FormulaNode } from './engine.js';
import type { SheetState } from './model.js';

export interface Precedent {
  readonly sheet: SheetState;
  readonly rect: CellRect;
  readonly range: boolean;
}

/** One number for a formula cell: sheet identity and cell key. */
export const formulaId = (sheetId: number, key: number): number =>
  sheetId * 2 ** 34 + key;

/** Ranges up to this many cells are indexed cell by cell. */
const smallRange = 32;
/** Rows per bucket of the large-range index. */
const bucketRows = 512;
/** Ranges over more buckets than this, as whole columns do, share one list. */
const tallBuckets = 16;

interface Entry {
  readonly rect: CellRect;
  readonly id: number;
}

export class DependencyIndex {
  #cells = new Map<number, Set<number>>();
  #buckets = new Map<string, Set<Entry>>();
  #entries = new Map<number, [string, Entry][]>();

  clear(): void {
    this.#cells.clear();
    this.#buckets.clear();
    this.#entries.clear();
  }

  add(node: FormulaNode): void {
    for (const p of node.precedents) {
      if (!p) continue;
      if (isSmall(p.rect)) this.#addCells(node.id, p);
      else this.#addRange(node.id, p);
    }
  }

  remove(node: FormulaNode): void {
    for (const p of node.precedents) {
      if (p && isSmall(p.rect))
        forEachKey(p, (id) => this.#cells.get(id)?.delete(node.id));
    }
    for (const [bucket, entry] of this.#entries.get(node.id) ?? [])
      this.#buckets.get(bucket)?.delete(entry);
    this.#entries.delete(node.id);
  }

  #addCells(id: number, precedent: Precedent): void {
    forEachKey(precedent, (cell) => {
      let set = this.#cells.get(cell);
      if (!set) this.#cells.set(cell, (set = new Set()));
      set.add(id);
    });
  }

  #addRange(id: number, { sheet, rect }: Precedent): void {
    const entry = { rect, id };
    let list = this.#entries.get(id);
    if (!list) this.#entries.set(id, (list = []));
    const first = Math.floor(rect.top / bucketRows);
    const last = Math.floor(rect.bottom / bucketRows);
    const names =
      last - first > tallBuckets
        ? [`${sheet.id}:tall`]
        : Array.from(
            { length: last - first + 1 },
            (_, i) => `${sheet.id}:${first + i}`,
          );
    for (const name of names) {
      let bucket = this.#buckets.get(name);
      if (!bucket) this.#buckets.set(name, (bucket = new Set()));
      bucket.add(entry);
      list.push([name, entry]);
    }
  }

  /** Formulas that read the cell directly. */
  *dependents(sheetId: number, row: number, column: number): Iterable<number> {
    yield* this.#cells.get(formulaId(sheetId, cellKey(row, column))) ?? [];
    for (const part of [Math.floor(row / bucketRows), 'tall'])
      for (const { rect, id } of this.#buckets.get(`${sheetId}:${part}`) ?? [])
        if (rectContains(rect, row, column)) yield id;
  }

  /** The formulas reached from `start`, precedents first; `cyclic` cannot be ordered. */
  order(
    start: Iterable<number>,
    nodes: ReadonlyMap<number, FormulaNode>,
  ): { order: FormulaNode[]; cyclic: FormulaNode[] } {
    const edges = new Map<number, number[]>();
    const waiting = new Map<number, number>();
    const queue = [...new Set(start)];
    for (const id of queue) waiting.set(id, 0);
    for (let i = 0; i < queue.length; i++) {
      const node = nodes.get(queue[i]!);
      if (!node) continue;
      const out: number[] = [];
      const row = keyRow(node.key);
      for (const next of this.dependents(
        node.sheet.id,
        row,
        keyColumn(node.key),
      )) {
        if (!waiting.has(next)) queue.push(next);
        waiting.set(next, (waiting.get(next) ?? 0) + 1);
        out.push(next);
      }
      edges.set(node.id, out);
    }
    return sortByEdges(queue, edges, waiting, nodes);
  }
}

function sortByEdges(
  queue: readonly number[],
  edges: ReadonlyMap<number, readonly number[]>,
  waiting: Map<number, number>,
  nodes: ReadonlyMap<number, FormulaNode>,
): { order: FormulaNode[]; cyclic: FormulaNode[] } {
  const ready = queue.filter((id) => waiting.get(id) === 0);
  for (let i = 0; i < ready.length; i++)
    for (const next of edges.get(ready[i]!) ?? []) {
      const left = waiting.get(next)! - 1;
      waiting.set(next, left);
      if (left === 0) ready.push(next);
    }
  const found = (ids: readonly number[]) =>
    ids.map((id) => nodes.get(id)).filter((n): n is FormulaNode => !!n);
  return {
    order: found(ready),
    cyclic: found(queue.filter((id) => waiting.get(id)! > 0)),
  };
}

const isSmall = (r: CellRect): boolean =>
  (r.bottom - r.top + 1) * (r.right - r.left + 1) <= smallRange;

function forEachKey(p: Precedent, run: (id: number) => void): void {
  for (let r = p.rect.top; r <= p.rect.bottom; r++)
    for (let c = p.rect.left; c <= p.rect.right; c++)
      run(formulaId(p.sheet.id, cellKey(r, c)));
}
