/** Measured heights by key with an average-based estimate for the rest. */
export class WarDataListHeightCache {
  private heights = new Map<string | number, number>();
  constructor(public estimate = 48) {}
  set(key: string | number, height: number): boolean {
    if (!(height >= 0)) return false;
    const previous = this.heights.get(key);
    if (previous !== undefined && Math.abs(previous - height) < 0.5)
      return false;
    this.heights.set(key, height);
    return true;
  }
  get(key: string | number): number {
    return this.heights.get(key) ?? this.average();
  }
  has(key: string | number): boolean {
    return this.heights.has(key);
  }
  average(): number {
    if (!this.heights.size) return this.estimate;
    let sum = 0;
    for (const h of this.heights.values()) sum += h;
    return sum / this.heights.size;
  }
  invalidate(key?: string | number): void {
    if (key === undefined) this.heights.clear();
    else this.heights.delete(key);
  }
  get size(): number {
    return this.heights.size;
  }
}


export function shallowEqual(a: unknown, b: unknown): boolean {
  if (Object.is(a, b)) return true;
  if (!a || !b || typeof a !== 'object' || typeof b !== 'object') return false;
  const left = a as Record<string, unknown>;
  const right = b as Record<string, unknown>;
  const keys = Object.keys(left);
  if (keys.length !== Object.keys(right).length) return false;
  return keys.every((key) => Object.is(left[key], right[key]));
}


export type WarDataListDeltaOp<T> =
  | { op: 'upsert'; item: T }
  | { op: 'remove'; key: string | number }
  | { op: 'move'; key: string | number; to: number };


/** Merges operations on the same key so a burst applies once: last write wins, add then remove cancels. */
export function coalesceOps<T>(
  ops: readonly WarDataListDeltaOp<T>[],
  getKey: (item: T) => string | number,
  existing: ReadonlySet<string | number>,
): WarDataListDeltaOp<T>[] {
  const last = new Map<string | number, WarDataListDeltaOp<T>>();
  const order: (string | number)[] = [];
  for (const op of ops) {
    const key = op.op === 'upsert' ? getKey(op.item) : op.key;
    if (!last.has(key)) order.push(key);
    const previous = last.get(key);
    if (op.op === 'remove' && previous?.op === 'upsert' && !existing.has(key)) {
      last.delete(key);
      order.splice(order.indexOf(key), 1);
      continue;
    }
    if (op.op === 'move' && previous?.op === 'upsert') continue;
    last.set(key, op);
  }
  return order.filter((k) => last.has(k)).map((k) => last.get(k)!);
}


/** Applies delta operations producing a new array while reusing untouched items. */
export function applyDelta<T>(
  items: readonly T[],
  ops: readonly WarDataListDeltaOp<T>[],
  getKey: (item: T) => string | number,
): { items: T[]; added: number; updated: number; removed: number } {
  const next = [...items];
  const index = new Map<string | number, number>(
    next.map((item, i) => [getKey(item), i]),
  );
  let added = 0;
  let updated = 0;
  let removed = 0;
  const removals = new Set<string | number>();
  for (const op of ops) {
    if (op.op === 'upsert') {
      const key = getKey(op.item);
      const at = index.get(key);
      if (at === undefined) {
        index.set(key, next.length);
        next.push(op.item);
        added++;
      } else if (!shallowEqual(next[at], op.item)) {
        next[at] = op.item;
        updated++;
      }
    } else if (op.op === 'remove') {
      if (index.has(op.key)) {
        removals.add(op.key);
        removed++;
      }
    } else {
      const at = index.get(op.key);
      if (at !== undefined) {
        const [item] = next.splice(at, 1);
        next.splice(Math.min(op.to, next.length), 0, item!);
        next.forEach((it, i) => index.set(getKey(it), i));
      }
    }
  }
  return {
    items: removals.size
      ? next.filter((it) => !removals.has(getKey(it)))
      : next,
    added,
    updated,
    removed,
  };
}


// ----------------------------------------------------------------- recycling

export class WarDataListPool<T> {
  private free: T[] = [];
  created = 0;
  constructor(
    private make: () => T,
    public maxFree = 50,
    private reset?: (item: T) => void,
  ) {}
  acquire(): T {
    const item = this.free.pop();
    if (item !== undefined) return item;
    this.created++;
    return this.make();
  }
  release(item: T): void {
    this.reset?.(item);
    if (this.free.length < this.maxFree) this.free.push(item);
  }
  get available(): number {
    return this.free.length;
  }
  clear(): void {
    this.free = [];
  }
}


/** Number of rendered rows to keep so the DOM stays within a node budget. */
export function rowsWithinBudget(
  nodeBudget: number,
  nodesPerRow: number,
): number {
  return Math.max(1, Math.floor(nodeBudget / Math.max(1, nodesPerRow)));
}


// ------------------------------------------------------------ scroll / device

export class WarDataListScrollVelocity {
  private lastTop = 0;
  private lastTime = 0;
  velocity = 0;
  sample(top: number, now: number): number {
    const dt = now - this.lastTime;
    if (this.lastTime && dt > 0)
      this.velocity = Math.abs(top - this.lastTop) / dt;
    this.lastTop = top;
    this.lastTime = now;
    return this.velocity;
  }
}


/** True while the user scrolls fast enough that rich content should wait. */
export function shouldDefer(velocityPxPerMs: number, threshold = 2): boolean {
  return velocityPxPerMs >= threshold;
}
