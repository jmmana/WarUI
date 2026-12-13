import { dataViewFeatures, registerDataViewFeatures } from './features.js';
import {
  isSorted,
  itemLabel,
  moveItem,
  type ReorderHost,
  type WarDataViewDrop,
} from './reorder.js';

type Key = string | number;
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
const grabs = new WeakMap<object, Grab>();
const defaultKeys: Required<WarDataViewReorderKeys> = {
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

const rowsOf = (host: ReorderHost): Item[] =>
  Array.isArray(host.data) ? (host.data as Item[]) : [];
const indexOf = (host: ReorderHost, key: Key): number =>
  rowsOf(host).findIndex((row) => row[host.keyField] === key);
const rowEl = (host: ReorderHost, key: Key): HTMLElement | null =>
  host.shadowRoot?.querySelector<HTMLElement>(
    `[data-war-row][data-key="${String(key)}"]`,
  ) ?? null;

export const isGrabbed = (host: object, key: Key): boolean =>
  grabs.get(host)?.key === key;

function live(host: ReorderHost, text: string): void {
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

function say(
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

function refocus(host: ReorderHost, key: Key, grabbed: boolean): void {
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

function columns(host: ReorderHost): number {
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

function release(host: ReorderHost, mode: 'drop' | 'cancel'): void {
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
  const drop: WarDataViewDrop = {
    key: grab.key,
    item: rowsOf(host)[at]!,
    targetKey: rowsOf(host)[at + (at > grab.origin ? -1 : 1)]?.[
      host.keyField
    ] as Key,
    position: at > grab.origin ? 'after' : 'before',
    fromIndex: grab.origin,
    toIndex: at,
  };
  const ok =
    at === grab.origin ||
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

/** Capture-phase host keydown for keyboard reordering. True when consumed. */
export function reorderKeydown(
  host: ReorderHost,
  event: KeyboardEvent,
): boolean {
  const options = host.reorderOptions;
  if (!host.reorderable || options?.keyboardReorder === false) return false;
  if (event.isComposing || isSorted(host)) return false;
  const keys = { ...defaultKeys, ...options?.reorderKeys };
  const origin = event.composedPath()[0] as HTMLElement | undefined;
  if (origin && /^(INPUT|TEXTAREA|SELECT)$/.test(origin.tagName)) return false;
  const row = (event.composedPath() as HTMLElement[]).find(
    (el) => el instanceof HTMLElement && el.matches('[data-war-row][data-key]'),
  );
  const grab = grabs.get(host);
  const rawKey = row?.getAttribute('data-key');
  const key =
    grab?.key ??
    rowsOf(host).find((item) => String(item[host.keyField]) === rawKey)?.[
      host.keyField
    ];
  if (key === undefined) return false;
  const step = (delta: number): void => {
    if (grab?.keys) {
      const moved = dataViewFeatures.moveBlock?.(
        host as never,
        grab.keys,
        delta,
      );
      live(
        host,
        moved
          ? `Position ${indexOf(host, key as Key) + 1} of ${rowsOf(host).length}`
          : delta < 0
            ? 'Already at the start'
            : 'Already at the end',
      );
      if (moved) refocus(host, key as Key, true);
      return;
    }
    const rows = rowsOf(host);
    const dir = delta < 0 ? -1 : 1;
    let to = indexOf(host, key as Key) + delta;
    let refusal: string | undefined;
    while (to >= 0 && to < rows.length) {
      const verdict = dataViewFeatures.evalDrop?.(
        host as never,
        [key as Key],
        rows[to]![host.keyField] as Key,
        dir > 0 ? 'after' : 'before',
        true,
      );
      if (!verdict || verdict.allowed) break;
      refusal = verdict.reason ?? 'not allowed';
      to += dir;
    }
    if (to < 0 || to >= rows.length) {
      live(
        host,
        refusal
          ? `Cannot move: ${refusal}`
          : delta < 0
            ? 'Already at the start'
            : 'Already at the end',
      );
      return;
    }
    const first = grab ?? {
      key: key as Key,
      origin: indexOf(host, key as Key),
    };
    if (!grab) grabs.set(host, first);
    if (moveItem(host, key as Key, to, true)) {
      say(host, 'move', key as Key);
      refocus(host, key as Key, !!grabs.get(host));
    }
  };
  const move = (name: string): number | undefined => {
    const cols = columns(host);
    return name === keys.up
      ? -cols
      : name === keys.down
        ? cols
        : name === keys.left
          ? -1
          : name === keys.right
            ? 1
            : undefined;
  };
  const handled = (): true => {
    event.preventDefault();
    event.stopPropagation();
    return true;
  };
  const ctrl = event.ctrlKey || event.metaKey;
  if (grab) {
    if (event.key === keys.cancel) {
      release(host, 'cancel');
      return handled();
    }
    if (event.key === keys.drop) {
      release(host, 'drop');
      return handled();
    }
    const delta = move(event.key);
    if (delta !== undefined) {
      step(delta);
      return handled();
    }
    return false;
  }
  if (ctrl && !event.shiftKey && !event.altKey) {
    const delta = move(event.key);
    if (delta !== undefined) {
      const from = indexOf(host, key as Key);
      const to = from + delta;
      if (to < 0 || to >= rowsOf(host).length) {
        live(host, delta < 0 ? 'Already at the start' : 'Already at the end');
      } else {
        moveItem(host, key as Key, to);
        say(host, 'drop', key as Key);
        refocus(host, key as Key, false);
      }
      return handled();
    }
  }
  if (
    (options?.keyScheme ?? 'space-arrows') === 'space-arrows' &&
    event.key === keys.pickup &&
    !ctrl
  ) {
    if (dataViewFeatures.isLocked?.(host as never, key as Key)) {
      live(host, 'This item cannot be moved');
      return handled();
    }
    const carried = (
      dataViewFeatures.dragKeys as ((h: unknown, k: Key) => Key[]) | undefined
    )?.(host, key as Key) ?? [key as Key];
    grabs.set(host, {
      key: key as Key,
      origin: indexOf(host, key as Key),
      ...(carried.length > 1
        ? { keys: carried, before: [...rowsOf(host)] }
        : {}),
    });
    if (carried.length > 1) {
      live(
        host,
        `${carried.length} items picked up. Use arrow keys to move, Space to drop, Escape to cancel.`,
      );
      refocus(host, key as Key, true);
      return handled();
    }
    say(host, 'pickup', key as Key);
    refocus(host, key as Key, true);
    return handled();
  }
  return false;
}

/** Loses focus while grabbed: cancel and restore. */
export function reorderFocusOut(host: ReorderHost, event: FocusEvent): void {
  const grab = grabs.get(host);
  if (!grab) return;
  const next = event.relatedTarget as Node | null;
  if (next && host.shadowRoot?.contains(next)) return;
  release(host, 'cancel');
}

registerDataViewFeatures({
  reorderKeydown: reorderKeydown,
  reorderFocusOut: reorderFocusOut,
  isGrabbed: isGrabbed,
});
