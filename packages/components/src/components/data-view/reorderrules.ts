import { registerDataViewFeatures } from './features.js';
import type { ReorderHost } from './reorder.js';

type Key = string | number;
type Item = Record<string, unknown>;
type Position = 'before' | 'after' | 'inside';

export interface WarDataViewDropRequest {
  items: Item[];
  target: Item;
  position: Position;
}
export type WarDataViewDropVerdict =
  boolean | { allowed: boolean; reason?: string };

declare module './reorder.js' {
  interface WarDataViewReorderOptions {
    /** False locks an item against dragging. */
    canDrag?: (item: Item) => boolean;
    /** Decides where items may land; evaluated when the position changes. */
    canDrop?: (request: WarDataViewDropRequest) => WarDataViewDropVerdict;
  }
}

interface Verdict {
  allowed: boolean;
  reason?: string;
}

const last = new WeakMap<object, { signature: string; verdict: Verdict }>();

const rowsOf = (host: ReorderHost): Item[] =>
  Array.isArray(host.data) ? (host.data as Item[]) : [];
const find = (host: ReorderHost, key: Key): Item | undefined =>
  rowsOf(host).find((row) => row[host.keyField] === key);

/** True when canDrag vetoes the item; a throwing rule locks it too. */
export function isLocked(host: ReorderHost, key: Key): boolean {
  const rule = host.reorderOptions?.canDrag;
  const item = find(host, key);
  if (!rule || !item) return false;
  try {
    return rule(item) === false;
  } catch {
    return true;
  }
}

/** Runs canDrop; cached per target position unless `fresh`. */
export function evalDrop(
  host: ReorderHost,
  keys: Key[],
  targetKey: Key,
  position: Position,
  fresh = false,
): Verdict {
  const rule = host.reorderOptions?.canDrop;
  if (!rule) return { allowed: true };
  const signature = `${keys.join(',')}|${String(targetKey)}|${position}`;
  const cached = last.get(host);
  if (!fresh && cached?.signature === signature) return cached.verdict;
  let verdict: Verdict;
  try {
    const target = find(host, targetKey);
    const items = keys
      .map((key) => find(host, key))
      .filter((item): item is Item => !!item);
    if (!target) verdict = { allowed: false };
    else {
      const result = rule({ items, target, position });
      verdict =
        typeof result === 'boolean'
          ? { allowed: result }
          : { allowed: result.allowed, reason: result.reason };
    }
  } catch {
    verdict = { allowed: false, reason: 'The drop rule failed' };
  }
  last.set(host, { signature, verdict });
  return verdict;
}

registerDataViewFeatures({ isLocked: isLocked, evalDrop: evalDrop });
