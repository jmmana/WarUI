import { firstVisibleIndex } from './scroll-index.js';
import { registerDataViewFeatures } from './features.js';
import type { PagingHost, WarDataViewCursorResult, WarDataViewPagingOptions } from './paging.js';

type Item = Record<string, unknown>;
type Direction = 'before' | 'after';

interface BidiState {
  items: Item[];
  seen: Set<unknown>;
  cursors: Record<Direction, string | null>;
  more: Record<Direction, boolean>;
  flight: Record<Direction, boolean>;
  started: boolean;
  unseen: number;
  pending?: { key: unknown; offset: number };
}

const states = new WeakMap<object, BidiState>();
export const bidiOf = (host: object): BidiState => {
  let state = states.get(host);
  if (!state)
    states.set(
      host,
      (state = {
        items: [],
        seen: new Set(),
        cursors: { before: null, after: null },
        more: { before: true, after: true },
        flight: { before: false, after: false },
        started: false,
        unseen: 0,
      }),
    );
  return state;
};

interface BidiHost extends PagingHost {
  scrollTop: number;
  clientHeight: number;
  scrollHeight: number;
  keyField?: string;
  visibleKeys(): (string | number)[];
  getItemOffset(index: number): number;
  updateComplete: Promise<unknown>;
}

export const hasMoreBefore = (host: object): boolean =>
  bidiOf(host).more.before;
export const hasMoreAfter = (host: object): boolean => bidiOf(host).more.after;
export const unseenCount = (host: object): number => bidiOf(host).unseen;

/** True when the viewport is within `threshold` px of the content end. */
export const nearEnd = (host: BidiHost, threshold = 80): boolean =>
  host.scrollHeight - host.scrollTop - host.clientHeight <= threshold;

/**
 * Loads one direction. Before and after may run together, never two of the
 * same direction. Prepends keep the first visible row where it was.
 */
export async function loadDirection(
  host: BidiHost,
  direction: Direction,
): Promise<void> {
  const options = host.paging;
  const state = bidiOf(host);
  if (!options?.loadCursor || state.flight[direction] || !state.more[direction])
    return;
  state.flight[direction] = true;
  const wasNearEnd = nearEnd(host);
  try {
    const result: WarDataViewCursorResult = await options.loadCursor(
      {
        cursor: state.cursors[direction],
        direction: direction === 'before' ? 'backward' : 'forward',
        towards: direction,
        limit: options.limit ?? 30,
      },
      new AbortController().signal,
    );
    const key = host.keyField;
    const fresh = result.items.filter((item) => {
      if (!key) return true;
      if (state.seen.has(item[key])) return false;
      state.seen.add(item[key]);
      return true;
    });
    const next =
      direction === 'before' ? (result.prevCursor ?? null) : result.nextCursor;
    if (next === null || next === state.cursors[direction])
      state.more[direction] = false;
    state.cursors[direction] = next;
    await emitReachStartOfLoadDirectionEarly(direction, host, state, fresh, options, wasNearEnd);
  } catch (error) {
    host.emit('load-error', { error, direction });
  } finally {
    state.flight[direction] = false;
  }
}

/** Emits reach start of load direction early for loadDirection. */
async function emitReachStartOfLoadDirectionEarly(direction: string, host: BidiHost, state: BidiState, fresh: Record<string, unknown>[], options: WarDataViewPagingOptions, wasNearEnd: boolean) {
  if (direction === 'before') {
    const keys = host.visibleKeys();
    const index = keys.length ? firstVisibleIndex(host) : 0;
    state.pending = {
      key: keys[index],
      offset: keys.length ? host.getItemOffset(index) - host.scrollTop : 0,
    };
    state.items = [...fresh, ...state.items];
    if (!state.more.before) {
      options.onReachStart?.();
      host.emit('reach-start', {});
    }
  } else {
    state.items = [...state.items, ...fresh];
    if (options.followOutput && !wasNearEnd && fresh.length)
      state.unseen += fresh.length;
  }
  host.data = state.items;
  await host.updateComplete;
  applyPrependAnchor(host);
  if (direction === 'after' && options.followOutput && wasNearEnd)
    host.scrollTop = host.scrollHeight;
  host.requestUpdate();
}

/** After a prepend, moves scrollTop so the anchor row keeps its position. */
export function applyPrependAnchor(host: BidiHost): void {
  const state = bidiOf(host);
  const pending = state.pending;
  if (!pending) return;
  state.pending = undefined;
  const at = host.visibleKeys().indexOf(pending.key as string | number);
  if (at >= 0) host.scrollTop = host.getItemOffset(at) - pending.offset;
}

/** Clears the unseen counter when the user returns to the bottom. */
export function acknowledgeNew(host: object): void {
  bidiOf(host).unseen = 0;
}

/** First load around startAt; later loads follow the scroll position. */
export function syncBidi(host: BidiHost): void {
  const options = host.paging;
  if (options?.mode !== 'infinite' || options.direction !== 'both') return;
  const state = bidiOf(host);
  if (!state.started) {
    state.started = true;
    state.cursors.before = options.startAt ?? null;
    state.cursors.after = options.startAt ?? null;
    void loadDirection(host, 'after');
    void loadDirection(host, 'before');
    host.addEventListener(
      'scroll',
      () => {
        const threshold = options.threshold ?? 80;
        if (host.scrollTop <= threshold) void loadDirection(host, 'before');
        if (nearEnd(host, threshold)) {
          void loadDirection(host, 'after');
          if (nearEnd(host, 4)) acknowledgeNew(host);
        }
      },
      { passive: true },
    );
  }
}

registerDataViewFeatures({
  syncBidi,
  hasMoreBefore,
  hasMoreAfter,
  unseenCount,
  acknowledgeNew,
});
