export type WarDataListAriaRole = 'list' | 'listbox' | 'grid' | 'feed';


export function itemRoleFor(role: WarDataListAriaRole): string {
  switch (role) {
    case 'listbox':
      return 'option';
    case 'grid':
      return 'row';
    case 'feed':
      return 'article';
    default:
      return 'listitem';
  }
}


export function itemPosition(
  index: number,
  total: number | undefined,
  unknownTotal = false,
): { posinset: number; setsize: number } {
  return {
    posinset: index + 1,
    setsize: unknownTotal || total === undefined || total < 0 ? -1 : total,
  };
}


export type WarDataListNavKey =
  | 'ArrowUp'
  | 'ArrowDown'
  | 'ArrowLeft'
  | 'ArrowRight'
  | 'Home'
  | 'End'
  | 'PageUp'
  | 'PageDown';


export interface WarDataListNavOptions {
  count: number;
  orientation?: 'vertical' | 'horizontal';
  dir?: 'ltr' | 'rtl';
  wrap?: boolean;
  pageStep?: number;
}


/** Next focus index for a navigation key; returns the current index when nothing moves. */
export function navigate(
  current: number,
  key: string,
  options: WarDataListNavOptions,
): number {
  const { count } = options;
  if (count <= 0) return -1;
  const orientation = options.orientation ?? 'vertical';
  const rtl = options.dir === 'rtl';
  const prev =
    orientation === 'vertical' ? 'ArrowUp' : rtl ? 'ArrowRight' : 'ArrowLeft';
  const next =
    orientation === 'vertical' ? 'ArrowDown' : rtl ? 'ArrowLeft' : 'ArrowRight';
  const page = Math.max(1, options.pageStep ?? 10);
  const start = current < 0 ? 0 : current;
  const clamp = (value: number) => Math.min(count - 1, Math.max(0, value));
  const wrap = (value: number) =>
    options.wrap ? (value + count) % count : clamp(value);
  switch (key) {
    case prev:
      return current < 0 ? 0 : wrap(current - 1);
    case next:
      return current < 0 ? 0 : wrap(current + 1);
    case 'Home':
      return 0;
    case 'End':
      return count - 1;
    case 'PageUp':
      return clamp(start - page);
    case 'PageDown':
      return clamp(start + page);
    default:
      return current;
  }
}


/** Rows that fit the viewport, used when pageSize is 'viewport'. */
export function viewportPageStep(
  viewportHeight: number,
  itemHeight: number,
): number {
  return Math.max(1, Math.floor(viewportHeight / Math.max(1, itemHeight)) - 1);
}


export class WarDataListTypeAhead {
  private buffer = '';
  private last = 0;
  timeout: number;
  constructor(timeout = 700) {
    this.timeout = timeout;
  }
  push(char: string, now = Date.now()): string {
    if (now - this.last > this.timeout) this.buffer = '';
    this.last = now;
    this.buffer += char.toLocaleLowerCase();
    return this.buffer;
  }
  reset(): void {
    this.buffer = '';
  }
  /** Index of the next item whose text starts with the buffer, searching from `from` and wrapping. */
  match(
    texts: readonly string[],
    from: number,
    matcher?: (text: string, query: string) => boolean,
  ): number {
    const query = this.buffer;
    if (!query || !texts.length) return -1;
    const test =
      matcher ??
      ((text: string, q: string) => text.toLocaleLowerCase().startsWith(q));
    const repeated =
      query.length > 1 && [...query].every((c) => c === query[0]);
    const needle = repeated ? query[0]! : query;
    const begin = needle.length === 1 ? from + 1 : from;
    for (let step = 0; step < texts.length; step++) {
      const index = (begin + step + texts.length) % texts.length;
      if (test(texts[index]!, needle)) return index;
    }
    return -1;
  }
}


/** Where focus goes when the focused item disappears. */
export function focusFallbackIndex(
  previousKeys: readonly (string | number)[],
  removedKey: string | number,
  nextKeys: readonly (string | number)[],
  strategy: 'previous' | 'next' | 'first' | 'container',
): number {
  if (!nextKeys.length || strategy === 'container') return -1;
  if (strategy === 'first') return 0;
  const was = previousKeys.indexOf(removedKey);
  if (was < 0) return 0;
  const step = strategy === 'previous' ? -1 : 1;
  for (let i = was + step; i >= 0 && i < previousKeys.length; i += step) {
    const found = nextKeys.indexOf(previousKeys[i]!);
    if (found >= 0) return found;
  }
  const other = strategy === 'previous' ? 1 : -1;
  for (let i = was + other; i >= 0 && i < previousKeys.length; i += other) {
    const found = nextKeys.indexOf(previousKeys[i]!);
    if (found >= 0) return found;
  }
  return 0;
}
