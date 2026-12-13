import { registerDataViewFeatures } from './features.js';
import type { WarDataViewSelectionOptions } from './selection.js';

type Key = string | number;

export interface WarDataViewSelectionRejection {
  keys: Key[];
  reason: string;
}

declare module './selection.js' {
  interface WarDataViewSelectionOptions {
    maxSelection?: number;
    limitBehavior?: 'block' | 'replace-oldest';
    /** true, or a reason string that vetoes the whole change. */
    validateSelection?: (keys: Key[], added: Key[]) => boolean | string;
    onSelectionRejected?: (rejection: WarDataViewSelectionRejection) => void;
  }
}

interface LimitHost extends HTMLElement {
  selectionOptions?: WarDataViewSelectionOptions;
  emit(name: string, detail: unknown): void;
}

export const limitMessage = (max: number): string => `Limit of ${max} reached`;

const reject = (host: LimitHost, keys: Key[], reason: string): void => {
  const rejection = { keys, reason };
  host.selectionOptions?.onSelectionRejected?.(rejection);
  host.emit('selection-rejected', rejection);
};

/** Applies maxSelection and validateSelection to a requested change. */
export function limitSelection(
  host: LimitHost,
  keys: Key[],
  before: Key[],
): Key[] {
  const options = host.selectionOptions;
  if (!options) return keys;
  const added = keys.filter((key) => !before.includes(key));
  if (!added.length) return keys;
  let next = keys;
  const max = options.maxSelection;
  if (max !== undefined && keys.length > max) {
    if (options.limitBehavior === 'replace-oldest') {
      next = [...keys.filter((key) => before.includes(key)), ...added].slice(
        -Math.max(0, max),
      );
    } else {
      const room = Math.max(
        0,
        max - before.filter((key) => keys.includes(key)).length,
      );
      const allowed = added.slice(0, room);
      const blocked = added.slice(room);
      reject(host, blocked, limitMessage(max));
      next = keys.filter(
        (key) => before.includes(key) || allowed.includes(key),
      );
    }
  }
  if (options.validateSelection) {
    const gained = next.filter((key) => !before.includes(key));
    let verdict: boolean | string;
    try {
      verdict = options.validateSelection(next, gained);
    } catch {
      verdict = 'Selection could not be validated';
    }
    if (verdict !== true) {
      reject(
        host,
        gained,
        typeof verdict === 'string' ? verdict : 'Not allowed',
      );
      return keys.filter((key) => before.includes(key));
    }
  }
  return next;
}

/** True when a further item cannot be added (block behaviour). */
export function atLimit(host: LimitHost & { selectedKeys: Key[] }): boolean {
  const options = host.selectionOptions;
  return (
    options?.maxSelection !== undefined &&
    options.limitBehavior !== 'replace-oldest' &&
    host.selectedKeys.length >= options.maxSelection
  );
}

registerDataViewFeatures({
  limitSelection: limitSelection as never,
  atLimit: atLimit as never,
});
