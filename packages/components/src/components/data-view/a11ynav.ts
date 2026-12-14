import { dataViewFeatures, registerDataViewFeatures } from './features.js';
import type { WarDataViewA11y } from './a11ynames.js';

type Key = string | number;
type Item = Record<string, unknown>;

interface NavHost extends HTMLElement {
  a11y?: WarDataViewA11y;
  layout: string;
  getItemByKey?(key: Key): unknown;
  visibleKeys(): Key[];
  readonly shadowRoot: ShadowRoot | null;
}

const installed = new WeakSet<object>();

export const isEditable = (el: EventTarget | undefined): boolean =>
  el instanceof HTMLElement &&
  (/^(INPUT|TEXTAREA|SELECT)$/.test(el.tagName) || el.isContentEditable);

/** Keys that navigation may land on (disabled items skipped). */
export function enabledKeys(host: NavHost): Key[] {
  const rule = host.a11y?.isItemDisabled;
  return host.visibleKeys().filter((key) => {
    const item = host.getItemByKey?.(key) as Item | undefined;
    return !!item && !(rule?.(item) ?? item.disabled === true);
  });
}

/** Key of the focused row, or the active item in activedescendant mode. */
export function currentKey(
  host: NavHost,
  event: KeyboardEvent,
): Key | undefined {
  const row = (event.composedPath() as HTMLElement[]).find(
    (el) => el instanceof HTMLElement && el.matches('[data-war-row]'),
  );
  const raw = row?.getAttribute('data-key');
  if (raw !== null && raw !== undefined)
    return host.visibleKeys().find((key) => String(key) === raw);
  const active = dataViewFeatures.getActiveItem?.(host as never);
  const field = (host as unknown as { keyField: string }).keyField;
  return active?.[field] as Key | undefined;
}

/** Ordered handlers; each returns the target key, null (handled, no move) or undefined (ignored). */
type Resolver = (
  host: NavHost,
  event: KeyboardEvent,
  keys: Key[],
  at: number,
) => Key | null | undefined;
const resolvers: Resolver[] = [];
export const addResolver = (resolver: Resolver): number =>
  resolvers.push(resolver);

const listStep: Resolver = (host, event, keys, at) => {
  if (event.ctrlKey || event.metaKey || event.altKey) return undefined;
  const grid = host.layout === 'grid' || host.layout === 'masonry';
  if (grid) return undefined;
  const delta =
    event.key === 'ArrowDown' ? 1 : event.key === 'ArrowUp' ? -1 : 0;
  if (!delta) return undefined;
  const next = at + delta;
  if (next >= 0 && next < keys.length) return keys[next];
  if (host.a11y?.keyboardWrap) return keys[delta > 0 ? 0 : keys.length - 1];
  return null;
};
resolvers.push(listStep);

/** Columns of the rendered layout: rows that share the first row's top. */
export function getColumnCount(host: NavHost): number {
  const rows = [
    ...(host.shadowRoot?.querySelectorAll<HTMLElement>('[data-war-row]') ?? []),
  ];
  if (!rows.length) return 1;
  const top = rows[0]!.getBoundingClientRect().top;
  return Math.max(
    1,
    rows.filter((row) => row.getBoundingClientRect().top === top).length,
  );
}

const gridStep: Resolver = (host, event, keys, at) => {
  if (event.ctrlKey || event.metaKey || event.altKey) return undefined;
  if (host.layout !== 'grid' && host.layout !== 'masonry') return undefined;
  const rtl = getComputedStyle(host).direction === 'rtl';
  const cols = getColumnCount(host);
  const wrap = host.a11y?.keyboardWrap;
  let delta = 0;
  if (event.key === 'ArrowRight') delta = rtl ? -1 : 1;
  else if (event.key === 'ArrowLeft') delta = rtl ? 1 : -1;
  else if (event.key !== 'ArrowDown' && event.key !== 'ArrowUp')
    return undefined;
  if (delta) {
    const next = at + delta;
    if (next < 0 || next >= keys.length)
      return wrap === true ? keys[delta > 0 ? 0 : keys.length - 1] : null;
    const sameRow = Math.floor(next / cols) === Math.floor(at / cols);
    return sameRow || wrap === 'row' || wrap === true ? keys[next] : null;
  }
  if (event.key === 'ArrowUp') {
    const next = at - cols;
    return next >= 0 ? keys[next] : null;
  }
  const next = at + cols;
  if (next < keys.length) return keys[next];
  const lastRow = Math.floor((keys.length - 1) / cols);
  if (Math.floor(at / cols) < lastRow) return keys[keys.length - 1];
  return wrap === true ? keys[at % cols] : null;
};
resolvers.push(gridStep);

const jumpKeys: Resolver = (host, event, keys, at) => {
  const mod = event.ctrlKey || event.metaKey;
  const home =
    event.key === 'Home' || (event.metaKey && event.key === 'ArrowUp');
  const end =
    event.key === 'End' || (event.metaKey && event.key === 'ArrowDown');
  if (!home && !end) return undefined;
  if (event.altKey || event.shiftKey) return undefined;
  const grid = host.layout === 'grid' || host.layout === 'masonry';
  if (mod || !grid) return keys[home ? 0 : keys.length - 1];
  const cols = getColumnCount(host);
  const start = Math.floor(Math.max(at, 0) / cols) * cols;
  return home ? keys[start] : keys[Math.min(keys.length - 1, start + cols - 1)];
};
const pageKeys: Resolver = (host, event, keys, at) => {
  if (event.key !== 'PageDown' && event.key !== 'PageUp') return undefined;
  if (event.ctrlKey || event.metaKey || event.altKey) return undefined;
  const down = event.key === 'PageDown';
  if (host.a11y?.pageKeyBehavior === 'page') {
    const paging = dataViewFeatures as unknown as {
      getPageInfo?: (h: unknown) => {
        page: number;
        pageCount: number;
        pageSize: number;
      };
      goToPagerPage?: (h: unknown, page: number, reason: 'user') => void;
    };
    const info = paging.getPageInfo?.(host);
    if (!info) return null;
    const next = info.page + (down ? 1 : -1);
    if (next < 1 || next > info.pageCount) return null;
    const index = Math.max(0, at) % info.pageSize;
    paging.goToPagerPage?.(host, next, 'user');
    const host2 = host as unknown as { updateComplete: Promise<boolean> };
    void host2.updateComplete.then(() => {
      const fresh = enabledKeys(host);
      const target = fresh[Math.min(index, fresh.length - 1)];
      if (target !== undefined)
        dataViewFeatures.focusItem?.(host as never, target);
    });
    return null;
  }
  const cols =
    host.layout === 'grid' || host.layout === 'masonry'
      ? getColumnCount(host)
      : 1;
  const first = host.shadowRoot?.querySelector<HTMLElement>('[data-war-row]');
  const rowHeight = first?.getBoundingClientRect().height || 1;
  const viewport = host.clientHeight || host.getBoundingClientRect().height;
  const rows = Math.max(1, Math.floor(viewport / rowHeight));
  const from = Math.max(at, 0);
  const column = from % cols;
  const lastRow = Math.floor((keys.length - 1) / cols);
  const row = Math.floor(from / cols);
  const targetRow = Math.max(0, Math.min(lastRow, row + (down ? rows : -rows)));
  if (targetRow === row) return null;
  const target = targetRow * cols + column;
  return keys[Math.min(target, keys.length - 1)];
};
resolvers.push(pageKeys);

interface Buffer {
  text: string;
  timer?: ReturnType<typeof setTimeout>;
}
const buffers = new WeakMap<object, Buffer>();
const collator = new Intl.Collator(undefined, { sensitivity: 'base' });

const labelFor = (host: NavHost, item: Item): string => {
  const field = host.a11y?.typeAheadField;
  const value = field ? item[field] : (item.name ?? item.title ?? item.label);
  return typeof value === 'string' || typeof value === 'number'
    ? String(value)
    : '';
};

const matches = (host: NavHost, buffer: string, item: Item): boolean => {
  const custom = host.a11y?.typeAheadMatcher;
  if (custom) return custom(buffer, item);
  const label = labelFor(host, item);
  const fold = host.a11y?.typeAheadFold !== false;
  if (host.a11y?.typeAheadMode === 'contains') {
    const norm = (s: string): string =>
      fold
        ? s
            .normalize('NFD')
            .replace(/[\u0300-\u036f]/g, '')
            .toLowerCase()
        : s;
    return norm(label).includes(norm(buffer));
  }
  const head = label.slice(0, buffer.length);
  return fold
    ? collator.compare(head, buffer) === 0 && head.length === buffer.length
    : head === buffer;
};

/** Appends text to the buffer and returns the matching key, if any. */
export function typeAheadFeed(
  host: NavHost,
  text: string,
  from?: Key,
): Key | undefined {
  const state = buffers.get(host) ?? { text: '' };
  buffers.set(host, state);
  clearTimeout(state.timer);
  state.timer = setTimeout(
    () => buffers.delete(host),
    host.a11y?.typeAheadTimeout ?? 500,
  );
  state.text += text;
  const keys = enabledKeys(host);
  const cycle = [...state.text].every((c) => c === state.text[0]);
  const needle = cycle ? state.text[0]! : state.text;
  const start = from === undefined ? -1 : keys.indexOf(from);
  for (let step = 1; step <= keys.length; step++) {
    const key = keys[(start + step + keys.length) % keys.length]!;
    // A growing buffer first re-checks the current item.
    const item = host.getItemByKey?.(key) as Item;
    if (matches(host, needle, item)) {
      host.dispatchEvent(
        new CustomEvent('war-type-ahead-match', {
          detail: { buffer: state.text, key },
          bubbles: true,
          composed: true,
        }),
      );
      return key;
    }
  }
  return undefined;
}

const typeAhead: Resolver = (host, event, keys, at) => {
  if (host.a11y?.typeAhead === false) return undefined;
  if (event.ctrlKey || event.metaKey || event.altKey || event.isComposing)
    return undefined;
  if (event.key.length !== 1) return undefined;
  const state = buffers.get(host);
  if (event.key === ' ' && !state?.text) return undefined;
  if (
    event.key === '?' &&
    !state?.text &&
    host.a11y?.shortcutHelp !== false &&
    host.a11y?.keyBindings?.help !== false
  )
    return undefined;
  const current = at >= 0 ? keys[at] : undefined;
  const next = (state?.text ?? '') + event.key;
  const growing = next.length > 1 && ![...next].every((c) => c === next[0]);
  // A growing buffer re-checks the current item; a new or repeated one moves on.
  const found = typeAheadFeed(
    host,
    event.key,
    growing ? keys[at - 1] : current,
  );
  return found ?? null;
};
resolvers.push(typeAhead);

// Jump keys run before the arrow resolvers so Cmd+Arrow aliases win.
resolvers.unshift(jumpKeys);

function install(host: NavHost): void {
  if (installed.has(host)) return;
  installed.add(host);
  const blockDisabled = (event: Event): void => {
    const row = (event.composedPath() as HTMLElement[]).find(
      (el) => el instanceof HTMLElement && el.matches('[data-war-row]'),
    );
    if (row?.getAttribute('aria-disabled') !== 'true') return;
    if (event instanceof KeyboardEvent && event.key !== ' ') return;
    event.preventDefault();
    event.stopPropagation();
  };
  host.addEventListener('click', blockDisabled, { capture: true });
  host.addEventListener('keydown', blockDisabled, { capture: true });
  host.addEventListener('compositionend', (event) => {
    if (host.a11y?.typeAhead === false || !event.data) return;
    const target = event.composedPath()[0] as HTMLElement | undefined;
    if (target && isEditable(target)) return;
    const found = typeAheadFeed(host, event.data);
    if (found !== undefined) dataViewFeatures.focusItem?.(host as never, found);
  });
  host.addEventListener(
    'keydown',
    (event) => {
      if (host.a11y?.navigation === false || event.isComposing) return;
      if (event.defaultPrevented || isEditable(event.composedPath()[0])) return;
      const key = currentKey(host, event);
      const keys = enabledKeys(host);
      if (!keys.length) return;
      const all = host.visibleKeys();
      let at = key === undefined ? -1 : keys.indexOf(key);
      if (at < 0 && key !== undefined) {
        // Current item is disabled: step from its position among all items.
        const pos = all.indexOf(key);
        at = keys.findIndex((k) => all.indexOf(k) > pos) - 1;
        if (at < -1) at = keys.length - 1;
      }
      for (const resolve of resolvers) {
        const target = resolve(host, event, keys, at);
        if (target === undefined) continue;
        event.preventDefault();
        event.stopPropagation();
        if (target !== null && target !== key)
          dataViewFeatures.focusItem?.(host as never, target);
        return;
      }
    },
    { capture: true },
  );
}

const warnedFollow = new WeakSet<object>();

/** Disabled rows, non-color selection marker and the follows-focus warning. */
function syncSelectionA11y(host: NavHost): void {
  const root = host.shadowRoot;
  if (!root) return;
  const h = host as unknown as {
    selectionMode?: string;
    selectionOptions?: { selectionFollowsFocus?: boolean };
  };
  if (
    h.selectionOptions?.selectionFollowsFocus &&
    h.selectionMode === 'multiple' &&
    !warnedFollow.has(host)
  ) {
    warnedFollow.add(host);
    console.warn(
      'WarDataView: selectionFollowsFocus is ignored in multiple selection mode.',
    );
  }
  for (const row of root.querySelectorAll<HTMLElement>('[data-war-row]')) {
    const item = host.getItemByKey?.(
      host
        .visibleKeys()
        .find((k) => String(k) === row.getAttribute('data-key'))!,
    ) as Item | undefined;
    const disabled =
      !!item && (host.a11y?.isItemDisabled?.(item) ?? item.disabled === true);
    if (disabled) row.setAttribute('aria-disabled', 'true');
    else row.removeAttribute('aria-disabled');
    const selected = row.getAttribute('aria-selected') === 'true';
    row.toggleAttribute('data-selected', selected);
    const marker = row.querySelector('[part="selected-indicator"]');
    if (selected && !marker) {
      const el = document.createElement('span');
      el.setAttribute('part', 'selected-indicator');
      el.setAttribute('aria-hidden', 'true');
      el.textContent = '✓';
      row.append(el);
    } else if (!selected && marker) marker.remove();
  }
}

export function syncNav(host: NavHost): void {
  install(host);
  syncSelectionA11y(host);
  if (host.layout === 'grid' || host.layout === 'masonry') {
    const cols = getColumnCount(host);
    const rows =
      host.shadowRoot?.querySelectorAll<HTMLElement>('[data-war-row]');
    const keys = host.visibleKeys();
    rows?.forEach((row) => {
      const at = keys.findIndex(
        (k) => String(k) === row.getAttribute('data-key'),
      );
      if (at < 0) return;
      row.setAttribute('aria-rowindex', String(Math.floor(at / cols) + 1));
      row.setAttribute('aria-colindex', String((at % cols) + 1));
    });
  }
  const container = host.shadowRoot?.querySelector<HTMLElement>(
    '[data-war-container]',
  );
  if (container?.getAttribute('role') === 'listbox')
    container.setAttribute('aria-orientation', 'vertical');
  else container?.removeAttribute('aria-orientation');
}

registerDataViewFeatures({ syncNav: syncNav, getColumnCount: getColumnCount });
