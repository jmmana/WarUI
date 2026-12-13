/** Async helpers for WarMultiSelect: response mapping, throttled announcements, request log. */

export interface MultiSelectMappedResponse {
  items: readonly unknown[];
  total?: number;
}

/** Normalizes a server response (array or {items,total}) through an optional transform. */
export function multiSelectMapResponse(
  response: unknown,
  transform?: (response: unknown) => unknown,
): MultiSelectMappedResponse {
  const out = transform ? transform(response) : response;
  if (Array.isArray(out)) return { items: out as unknown[] };
  if (out !== null && typeof out === 'object') {
    const o = out as { items?: unknown; total?: unknown };
    if (Array.isArray(o.items))
      return {
        items: o.items as unknown[],
        ...(typeof o.total === 'number' ? { total: o.total } : {}),
      };
  }
  return { items: [] };
}

/** 'Showing 50 of 1,240' with locale number formatting; empty when the total is unknown. */
export function multiSelectTotalText(
  shown: number,
  total: number | undefined,
  template = 'Showing {shown} of {total}',
  locale = 'en',
): string {
  if (total === undefined) return '';
  const f = new Intl.NumberFormat(locale);
  return template
    .replace('{shown}', f.format(shown))
    .replace('{total}', f.format(total));
}

/** Drops announcements that arrive sooner than `ms` after the previous one, except `urgent` ones. */
export function multiSelectThrottledAnnouncer(
  ms: number,
  now: () => number = () => Date.now(),
): (message: string, urgent?: boolean) => string | undefined {
  let last = Number.NEGATIVE_INFINITY;
  let lastMessage = '';
  return (message, urgent = false) => {
    if (message === lastMessage) return undefined;
    const t = now();
    if (!urgent && t - last < ms) return undefined;
    last = t;
    lastMessage = message;
    return message;
  };
}

export type MultiSelectRequestPhase =
  'start' | 'success' | 'abort' | 'stale' | 'error' | 'cache-hit';

export interface MultiSelectRequestEntry {
  phase: MultiSelectRequestPhase;
  query: string;
  at: number;
}

/** Bounded in-memory log of request lifecycle entries. */
export class MultiSelectRequestLog {
  private items: MultiSelectRequestEntry[] = [];
  constructor(private readonly capacity = 100) {}
  add(entry: MultiSelectRequestEntry): void {
    this.items.push(entry);
    if (this.items.length > this.capacity) this.items.shift();
  }
  get entries(): readonly MultiSelectRequestEntry[] {
    return this.items;
  }
  clear(): void {
    this.items = [];
  }
}
