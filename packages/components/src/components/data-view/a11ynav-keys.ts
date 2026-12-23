import type { WarDataViewA11y } from './a11ynames.js';
import { dataViewFeatures } from './features.js';
import { getSelectionOptions } from './selection-options.js';

export type Key = string | number;

export type Item = Record<string, unknown>;


export interface NavHost extends HTMLElement {
  a11y?: WarDataViewA11y;
  layout: string;
  getItemByKey?(key: Key): unknown;
  visibleKeys(): Key[];
  readonly shadowRoot: ShadowRoot | null;
}


export const installed = new WeakSet<object>();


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
export type Resolver = (
  host: NavHost,
  event: KeyboardEvent,
  keys: Key[],
  at: number,
) => Key | null | undefined;

export const resolvers: Resolver[] = [];

export const addResolver = (resolver: Resolver): number =>
  resolvers.push(resolver);


/** Shift+arrows extend a selection of several: the row's own handler takes them. */
function isExtending(host: NavHost, event: KeyboardEvent): boolean {
  const mode = (host as { selectionMode?: string }).selectionMode;
  return (
    event.shiftKey &&
    !!dataViewFeatures.selectionKeydown &&
    !!getSelectionOptions(host as never) &&
    mode !== 'single' &&
    mode !== 'none'
  );
}

const getListStep: Resolver = (host, event, keys, at) => {
  if (event.ctrlKey || event.metaKey || event.altKey) return undefined;
  if (isExtending(host, event)) return undefined;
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

resolvers.push(getListStep);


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


const getGridStep: Resolver = (host, event, keys, at) => {
  if (event.ctrlKey || event.metaKey || event.altKey) return undefined;
  if (host.layout !== 'grid' && host.layout !== 'masonry') return undefined;
  if (isExtending(host, event)) return undefined;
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

resolvers.push(getGridStep);


export const jumpKeys: Resolver = (host, event, keys, at) => {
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

export const buffers = new WeakMap<object, Buffer>();

const collator = new Intl.Collator(undefined, { sensitivity: 'base' });


const labelFor = (host: NavHost, item: Item): string => {
  const field = host.a11y?.typeAheadField;
  const value = field ? item[field] : (item.name ?? item.title ?? item.label);
  return typeof value === 'string' || typeof value === 'number'
    ? String(value)
    : '';
};


export const matches = (host: NavHost, buffer: string, item: Item): boolean => {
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
