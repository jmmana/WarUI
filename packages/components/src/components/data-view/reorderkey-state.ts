import { type ReorderHost, itemLabel, moveItem, type WarDataViewDrop } from './reorder.js';
import { dataViewFeatures } from './features.js';

export type Key = string | number;

type Item = Record<string, unknown>;


export interface WarDataViewReorderKeys {
  pickup?: string;
  drop?: string;
  cancel?: string;
  up?: string;
  down?: string;
  left?: string;
  right?: string;
}


export interface WarDataViewReorderAnnouncement {
  item: Item;
  label: string;
  position: number;
  total: number;
}


declare module './reorder.js' {
  interface WarDataViewReorderOptions {
    /** Enables picking up and moving items with the keyboard. */
    keyboardReorder?: boolean;
    /** 'space-arrows' picks up with Space; 'ctrl-arrows' moves with Ctrl+Arrow only. */
    keyScheme?: 'space-arrows' | 'ctrl-arrows';
    reorderKeys?: WarDataViewReorderKeys;
    reorderAnnouncements?: {
      pickup?: (context: WarDataViewReorderAnnouncement) => string;
      move?: (context: WarDataViewReorderAnnouncement) => string;
      drop?: (context: WarDataViewReorderAnnouncement) => string;
      cancel?: (context: WarDataViewReorderAnnouncement) => string;
    };
  }
}


interface Grab {
  key: Key;
  origin: number;
  keys?: Key[];
  before?: Item[];
}

export const grabs = new WeakMap<object, Grab>();

export const defaultKeys: Required<WarDataViewReorderKeys> = {
  pickup: ' ',
  drop: ' ',
  cancel: 'Escape',
  up: 'ArrowUp',
  down: 'ArrowDown',
  left: 'ArrowLeft',
  right: 'ArrowRight',
};


const fire = (
  host: ReorderHost,
  name: string,
  detail: unknown,
  cancelable = false,
): boolean =>
  host.dispatchEvent(
    new CustomEvent(`war-${name}`, {
      detail,
      cancelable,
      bubbles: true,
      composed: true,
    }),
  );


export const rowsOf = (host: ReorderHost): Item[] =>
  Array.isArray(host.data) ? (host.data as Item[]) : [];

export const indexOf = (host: ReorderHost, key: Key): number =>
  rowsOf(host).findIndex((row) => row[host.keyField] === key);

const rowEl = (host: ReorderHost, key: Key): HTMLElement | null =>
  host.shadowRoot?.querySelector<HTMLElement>(
    `[data-war-row][data-key="${String(key)}"]`,
  ) ?? null;


export const isGrabbed = (host: object, key: Key): boolean =>
  grabs.get(host)?.key === key;


export function live(host: ReorderHost, text: string): void {
  host.announcement = text;
  const root = host.shadowRoot;
  if (!root) return;
  let region = root.querySelector<HTMLElement>('[part="reorder-live"]');
  if (!region) {
    region = document.createElement('div');
    region.setAttribute('part', 'reorder-live');
    region.setAttribute('role', 'status');
    region.setAttribute('aria-live', 'assertive');
    region.setAttribute('aria-atomic', 'true');
    root.append(region);
  }
  region.textContent = text;
}


export function say(
  host: ReorderHost,
  kind: 'pickup' | 'move' | 'drop' | 'cancel',
  key: Key,
): void {
  const items = rowsOf(host);
  const at = indexOf(host, key);
  const item = items[at] ?? {};
  const context: WarDataViewReorderAnnouncement = {
    item,
    label: itemLabel(item, key),
    position: at + 1,
    total: items.length,
  };
  const custom = host.reorderOptions?.reorderAnnouncements?.[kind]?.(context);
  const text =
    custom ??
    {
      pickup: `${context.label} picked up, position ${context.position} of ${context.total}. Use arrow keys to move, Space to drop, Escape to cancel.`,
      move: `Position ${context.position} of ${context.total}`,
      drop: `${context.label} dropped at position ${context.position} of ${context.total}`,
      cancel: `Reorder cancelled, ${context.label} returned to position ${context.position}`,
    }[kind];
  live(host, text);
}


export function refocus(host: ReorderHost, key: Key, grabbed: boolean): void {
  void (
    host as unknown as { updateComplete: Promise<boolean> }
  ).updateComplete.then(() => {
    const row = rowEl(host, key);
    if (!row) return;
    if (grabbed) {
      row.setAttribute('aria-grabbed', 'true');
      row.setAttribute('data-grabbed', '');
    } else {
      row.removeAttribute('aria-grabbed');
      row.removeAttribute('data-grabbed');
    }
    row.focus();
  });
}


export function columns(host: ReorderHost): number {
  if (host.layout !== 'grid') return 1;
  const rows = [
    ...(host.shadowRoot?.querySelectorAll<HTMLElement>(
      '[data-war-row][data-key]',
    ) ?? []),
  ];
  const first = rows[0]?.getBoundingClientRect().top;
  const count = rows.filter(
    (r) => r.getBoundingClientRect().top === first,
  ).length;
  return Math.max(1, count);
}


export function release(host: ReorderHost, mode: 'drop' | 'cancel'): void {
  const grab = grabs.get(host);
  if (!grab) return;
  grabs.delete(host);
  const at = indexOf(host, grab.key);
  if (grab.keys && grab.before) {
    const before = grab.before;
    const after = [...rowsOf(host)];
    if (mode === 'cancel') host.data = before;
    else if (after.some((row, i) => row !== before[i])) {
      const items = grab.keys
        .map((k) => after.find((row) => row[host.keyField] === k))
        .filter((item): item is Item => !!item);
      fire(host, 'item-reorder', {
        item: items[0],
        key: grab.keys[0],
        items,
        keys: grab.keys,
        fromIndex: before.indexOf(items[0]!),
        toIndex: after.indexOf(items[0]!),
      });
      applyRelease(host, items, before, after);
    }
    live(
      host,
      mode === 'cancel'
        ? 'Reorder cancelled'
        : `${grab.keys.length} items dropped`,
    );
    refocus(host, grab.key, false);
    if (mode === 'cancel') fire(host, 'drag-cancel', { key: grab.key });
    fire(host, 'drag-end', { key: grab.key, dropped: mode === 'drop' });
    return;
  }
  if (mode === 'cancel') {
    moveItem(host, grab.key, grab.origin, true);
    say(host, 'cancel', grab.key);
    refocus(host, grab.key, false);
    fire(host, 'drag-cancel', { key: grab.key });
    fire(host, 'drag-end', { key: grab.key, dropped: false });
    return;
  }
  computeDrop(grab, host, at);
}

/** Applies release for release. */
function applyRelease(host: ReorderHost, items: Item[], before: Item[], after: Item[]) {
  dataViewFeatures.recordHistory?.(host as never, {
    label: `move ${items.length} items`,
    undo: () => {
      host.data = before;
    },
    redo: () => {
      host.data = after;
    },
  });
}

/** Computes drop for release. */
function computeDrop(grab: Grab, host: ReorderHost, at: number) {
  const drop: WarDataViewDrop = {
    key: grab.key,
    item: rowsOf(host)[at]!,
    targetKey: rowsOf(host)[at + (at > grab.origin ? -1 : 1)]?.[host.keyField] as Key,
    position: at > grab.origin ? 'after' : 'before',
    fromIndex: grab.origin,
    toIndex: at,
  };
  const ok = at === grab.origin ||
    (host.reorderOptions?.beforeItemDrop?.(drop) !== false &&
      fire(host, 'before-item-drop', drop, true));
  if (!ok) {
    moveItem(host, grab.key, grab.origin, true);
    say(host, 'cancel', grab.key);
  } else {
    if (at !== grab.origin) {
      // moveItem already applied the move; replay it as one recorded event.
      moveItem(host, grab.key, grab.origin, true);
      moveItem(host, grab.key, at);
    }
    say(host, 'drop', grab.key);
  }
  refocus(host, grab.key, false);
  fire(host, 'drag-end', { key: grab.key, dropped: ok });
}
