import { announce, message } from './a11yannounce-messages.js';
import { registerDataViewFeatures } from './features.js';

type Key = string | number;

export type FocusRestoreStrategy =
  'next' | 'previous' | 'nearest' | 'first' | 'none';

interface RestoreHost extends HTMLElement {
  a11y?: {
    focusRestoreStrategy?: FocusRestoreStrategy;
    warnings?: boolean;
    label?: string;
  };
  visibleKeys(): Key[];
  focusItem?(key: Key): boolean;
  readonly shadowRoot: ShadowRoot | null;
}

interface State {
  hadFocus: boolean;
  active?: Key;
  order: Key[];
  warned: boolean;
}

const states = new WeakMap<object, State>();
const installed = new WeakSet<object>();

const stateOf = (host: object): State => {
  let state = states.get(host);
  if (!state)
    states.set(host, (state = { hadFocus: false, order: [], warned: false }));
  return state;
};

/** Picks the key that receives focus once `removed` left `order`. */
export function pickRestoreKey(
  strategy: FocusRestoreStrategy,
  order: readonly Key[],
  removedAt: number,
  now: readonly Key[],
): Key | undefined {
  if (strategy === 'none' || !now.length) return undefined;
  if (strategy === 'first') return now[0];
  const alive = (key: Key): boolean => now.includes(key);
  const after = order.slice(removedAt + 1).find(alive);
  const before = order.slice(0, removedAt).reverse().find(alive);
  if (strategy === 'next') return after ?? before;
  if (strategy === 'previous') return before ?? after;
  return after ?? before ?? now[0];
}

function fire(host: RestoreHost, key: Key | undefined, reason: string): void {
  host.dispatchEvent(
    new CustomEvent('war-focus-restored', {
      detail: { key, reason },
      bubbles: true,
      composed: true,
    }),
  );
}

/** Watches, once for each view, where the focus is and whether it left the list. */
function syncListeners(host: RestoreHost): void {
  if (installed.has(host)) return;
  installed.add(host);
  const state = stateOf(host);
  host.addEventListener('focusin', (event) => {
    const row = (event.composedPath() as HTMLElement[]).find(
      (el) => el instanceof HTMLElement && el.matches?.('[data-war-row]'),
    );
    state.hadFocus = true;
    const raw = row?.getAttribute('data-key');
    if (raw != null)
      state.active =
        host.visibleKeys().find((k) => String(k) === raw) ?? state.active;
  });
  host.addEventListener('focusout', (event) => {
    // The event's own target is the view here; the row that lost the focus is first on its path.
    const target = event.composedPath()[0] as HTMLElement | undefined;
    const to = event.relatedTarget as Node | null;
    if (to && !host.shadowRoot?.contains(to) && !host.contains(to))
      state.hadFocus = false;
    else if (!to)
      queueMicrotask(() => {
        // Removal keeps the node disconnected; a plain blur leaves it attached.
        if (target?.isConnected && !host.shadowRoot?.activeElement)
          state.hadFocus = false;
      });
  });
}

/** Focuses the empty region; `retry` asks for one more look when it is not drawn yet. */
function handleEmptyResult(host: RestoreHost, root: ShadowRoot, retry: () => void): void {
  const empty = root.querySelector<HTMLElement>('[part="empty"]');
  // The empty region comes with a later draw: keep the old rows until then.
  if (!empty) return retry();
  empty.setAttribute('tabindex', '-1');
  if (!empty.getAttribute('aria-label') && host.a11y?.label)
    empty.setAttribute('aria-label', host.a11y.label);
  empty.focus();
  fire(host, undefined, 'empty');
}

/** After a change of rows, puts the focus back where the user was. */
export function syncRestore(host: RestoreHost): void {
  syncListeners(host);
  const state = stateOf(host);
  const now = host.visibleKeys();
  if (
    host.a11y?.warnings !== false &&
    !state.warned &&
    new Set(now).size !== now.length
  ) {
    state.warned = true;
    console.warn(
      'WarDataView: duplicate item keys; focus restoration falls back to index.',
    );
  }
  const previous = state.order;
  state.order = now;
  const root = host.shadowRoot;
  const changed =
    previous.length !== now.length || previous.some((k, i) => k !== now[i]);
  if (!changed) return;
  if (!state.hadFocus || !root || root.activeElement) return;
  if (!now.length) {
    handleEmptyResult(host, root, () => (state.order = previous));
    return;
  }
  const active = state.active;
  if (active !== undefined && now.includes(active)) {
    host.focusItem?.(active);
    fire(host, active, 'preserved');
    return;
  }
  const at = active === undefined ? 0 : Math.max(0, previous.indexOf(active));
  const strategy = host.a11y?.focusRestoreStrategy ?? 'nearest';
  const target = pickRestoreKey(
    strategy,
    previous.length ? previous : now,
    at,
    now,
  );
  if (target === undefined) return;
  host.focusItem?.(target);
  fire(host, target, 'removed');
  announce(host as never, message(host as never, 'itemRemoved', 'Item removed'));
}

registerDataViewFeatures({ syncRestore: syncRestore });
