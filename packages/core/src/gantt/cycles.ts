/** Every elementary cycle of a set of dependencies (Johnson's algorithm). */

export interface GanttCycleList<T> {
  /** Each cycle as the dependencies it goes through, in order. */
  cycles: T[][];
  /** True when there are more than `limit` and the list stops. */
  isTruncated: boolean;
}

interface Edge<T> {
  to: string;
  item: T;
}

type Edges<T> = ReadonlyMap<string, readonly Edge<T>[]>;

interface Frame<T> {
  id: string;
  next: number;
  isFound: boolean;
  /** The dependency that led here. */
  item?: T;
}

/** The tasks that can be on a cycle: those left after peeling the open ends. */
function getLooping<T>(edges: Edges<T>): string[] {
  const pending = new Map<string, number>();
  const count = (id: string, by: number) =>
    pending.set(id, (pending.get(id) ?? 0) + by);
  for (const [from, list] of edges) {
    count(from, 0);
    for (const { to } of list) count(to, 1);
  }
  const free = [...pending.keys()].filter((id) => !pending.get(id));
  for (const id of free) {
    pending.delete(id);
    for (const { to } of edges.get(id) ?? []) {
      count(to, -1);
      if (!pending.get(to)) free.push(to);
    }
  }
  return [...pending.keys()];
}

/** Opens a task again, and those that waited for it. */
function setOpen(
  id: string,
  blocked: Set<string>,
  waiting: Map<string, Set<string>>,
): void {
  const queue = [id];
  for (const next of queue) {
    if (!blocked.delete(next)) continue;
    queue.push(...(waiting.get(next) ?? []));
    waiting.delete(next);
  }
}

/** Waits for a way back before the task is tried again. */
function setWaiting(
  id: string,
  list: readonly { to: string }[],
  waiting: Map<string, Set<string>>,
): void {
  for (const { to } of list)
    waiting.set(to, (waiting.get(to) ?? new Set<string>()).add(id));
}

/**
 * The cycles through `start` that only visit the tasks `allowed`; true when the
 * list is full and there is one more.
 */
function findFrom<T>(
  start: string,
  edges: Edges<T>,
  allowed: ReadonlySet<string>,
  { cycles, limit }: { cycles: T[][]; limit: number },
): boolean {
  const blocked = new Set([start]);
  const waiting = new Map<string, Set<string>>();
  const stack: Frame<T>[] = [{ id: start, next: 0, isFound: false }];
  while (stack.length) {
    const frame = stack[stack.length - 1]!;
    const list = edges.get(frame.id) ?? [];
    const edge = list[frame.next++];
    if (!edge) {
      stack.pop();
      if (!frame.isFound) setWaiting(frame.id, list, waiting);
      else {
        setOpen(frame.id, blocked, waiting);
        const parent = stack[stack.length - 1];
        if (parent) parent.isFound = true;
      }
    } else if (!allowed.has(edge.to)) continue;
    else if (edge.to === start) {
      if (cycles.length >= limit) return true;
      cycles.push([...stack.slice(1).map((step) => step.item!), edge.item]);
      frame.isFound = true;
    } else if (!blocked.has(edge.to)) {
      blocked.add(edge.to);
      stack.push({ id: edge.to, next: 0, isFound: false, item: edge.item });
    }
  }
  return false;
}

/** Lists the elementary cycles, `limit` at most; a self link is one. */
export function findCycles<T extends { from: string; to: string }>(
  items: readonly T[],
  limit = 100,
): GanttCycleList<T> {
  const edges = new Map<string, Edge<T>[]>();
  for (const item of items) {
    const from = String(item.from);
    const list = edges.get(from) ?? [];
    edges.set(from, list);
    list.push({ to: String(item.to), item });
  }
  const looping = getLooping(edges);
  const allowed = new Set(looping);
  const found = { cycles: [] as T[][], limit };
  for (const start of looping) {
    if (findFrom(start, edges, allowed, found))
      return { cycles: found.cycles, isTruncated: true };
    // Every cycle through `start` is listed: the next ones leave it out.
    allowed.delete(start);
  }
  return { cycles: found.cycles, isTruncated: false };
}
