import { dataViewFeatures, registerDataViewFeatures } from './features.js';
import type { WarDataViewA11y } from './a11ynames.js';

type Key = string | number;
type Item = Record<string, unknown>;

interface FocusHost extends HTMLElement {
  a11y?: WarDataViewA11y;
  selectedKeys: Key[];
  getItemByKey?(key: Key): unknown;
  visibleKeys(): Key[];
  requestUpdate(): void;
  readonly updateComplete: Promise<boolean>;
  readonly shadowRoot: ShadowRoot | null;
}

const actives = new WeakMap<object, Key>();
const installed = new WeakSet<object>();

const fire = (host: FocusHost, key: Key | undefined, previous?: Key): void => {
  host.dispatchEvent(
    new CustomEvent('war-active-item-change', {
      detail: { key, previous },
      bubbles: true,
      composed: true,
    }),
  );
};

const rowOf = (host: FocusHost, key: Key): HTMLElement | null =>
  host.shadowRoot?.querySelector<HTMLElement>(
    `[data-war-row][data-key="${String(key)}"]`,
  ) ?? null;

/** The tab stop: stored active, else initial id, else first selected, else first. */
function activeKey(host: FocusHost): Key | undefined {
  const order = host.visibleKeys();
  const stored = actives.get(host);
  if (stored !== undefined && order.includes(stored)) return stored;
  const initial = host.a11y?.activeItemId;
  if (initial !== undefined && order.includes(initial)) return initial;
  return order.find((key) => host.selectedKeys.includes(key)) ?? order[0];
}

const rowId = (host: FocusHost, key: Key): string =>
  `${host.id || 'war-data-view'}-item-${String(key)}`;

function paint(host: FocusHost): void {
  const root = host.shadowRoot;
  if (!root) return;
  const mode = host.a11y?.focusMode ?? 'roving';
  const container = root.querySelector<HTMLElement>('[data-war-container]');
  const active = activeKey(host);
  const rows = [...root.querySelectorAll<HTMLElement>('[data-war-row]')];
  if (mode === 'activedescendant') {
    container?.setAttribute('tabindex', '0');
    for (const row of rows) {
      const key = row.getAttribute('data-key')!;
      row.setAttribute('tabindex', '-1');
      row.id = rowId(host, key);
    }
    const target = active !== undefined ? rowOf(host, active) : null;
    if (target) container?.setAttribute('aria-activedescendant', target.id);
    else container?.removeAttribute('aria-activedescendant');
    for (const row of rows) row.toggleAttribute('data-active', row === target);
    return;
  }
  container?.removeAttribute('aria-activedescendant');
  if (!rows.length) {
    container?.setAttribute('tabindex', '0');
    return;
  }
  container?.removeAttribute('tabindex');
  const wanted = active !== undefined ? String(active) : undefined;
  let found = false;
  for (const row of rows) {
    const on = row.getAttribute('data-key') === wanted;
    row.setAttribute('tabindex', on ? '0' : '-1');
    found ||= on;
  }
  if (!found) rows[0]!.setAttribute('tabindex', '0');
}

function move(host: FocusHost, key: Key): void {
  const previous = actives.get(host);
  if (previous === key) return;
  actives.set(host, key);
  paint(host);
  fire(host, key, previous);
}

function install(host: FocusHost): void {
  if (installed.has(host)) return;
  installed.add(host);
  host.addEventListener('focusin', (event) => {
    if (host.a11y?.focusMode === 'activedescendant') return;
    const row = (event.composedPath() as HTMLElement[]).find(
      (el) => el instanceof HTMLElement && el.matches('[data-war-row]'),
    );
    const raw = row?.getAttribute('data-key');
    const key = host.visibleKeys().find((k) => String(k) === raw);
    if (key !== undefined) move(host, key);
  });
  host.addEventListener('keydown', (event) => {
    if (host.a11y?.focusMode !== 'activedescendant') return;
    const origin = event.composedPath()[0] as HTMLElement | undefined;
    if (!origin?.matches?.('[data-war-container]')) return;
    const order = host.visibleKeys();
    const at = order.findIndex((k) => k === activeKey(host));
    const next =
      event.key === 'ArrowDown'
        ? at + 1
        : event.key === 'ArrowUp'
          ? at - 1
          : event.key === 'Home'
            ? 0
            : event.key === 'End'
              ? order.length - 1
              : undefined;
    if (next === undefined) return;
    event.preventDefault();
    const key = order[Math.max(0, Math.min(order.length - 1, next))];
    if (key !== undefined) {
      move(host, key);
      rowOf(host, key)?.scrollIntoView?.({ block: 'nearest' });
    }
  });
}

export function syncFocus(host: FocusHost): void {
  install(host);
  paint(host);
}

/** Makes an item current, brings it into view and focuses its row. */
export function focusItem(host: FocusHost, key: Key): boolean {
  if (!host.visibleKeys().includes(key)) {
    console.warn(`WarDataView focusItem: unknown item "${String(key)}".`);
    return false;
  }
  move(host, key);
  // A virtual list draws the row first; scrolling it into view then moves the list there.
  if (!rowOf(host, key)) dataViewFeatures.drawRow?.(host, key);
  host.requestUpdate();
  const go = (): void => {
    const row = rowOf(host, key);
    row?.scrollIntoView?.({ block: 'nearest' });
    if (host.a11y?.focusMode !== 'activedescendant') row?.focus();
  };
  // A far row is focused first, so it stays drawn; the space before it is there a frame later.
  const goFar = (): void => {
    go();
    requestAnimationFrame(() => rowOf(host, key)?.scrollIntoView?.({ block: 'nearest' }));
  };
  if (rowOf(host, key)) go();
  else void host.updateComplete.then(goFar);
  return true;
}

export function getActiveItem(host: FocusHost): Item | undefined {
  const key = activeKey(host);
  return key === undefined
    ? undefined
    : (host.getItemByKey?.(key) as Item | undefined);
}

registerDataViewFeatures({
  syncFocus: syncFocus,
  focusItem: focusItem,
  getActiveItem: getActiveItem,
});
