import { registerDataViewFeatures, dataViewFeatures } from './features.js';
import { itemLabel, type ReorderHost } from './reorder.js';

type Key = string | number;
type Item = Record<string, unknown>;

export interface WarDataViewDropZone {
  id: string;
  label?: string;
  /** The element (or a resolver) that receives drops. */
  element: Element | (() => Element | null);
  /** Run the delete flow on drop instead of just emitting. */
  deleteItems?: boolean;
}

declare module './reorder.js' {
  interface WarDataViewReorderOptions {
    externalDropTargets?: WarDataViewDropZone[];
    /** Formats written to native drags and zone payloads. */
    dragDataFormats?: string[];
    /** Serializes items for one format. */
    dragDataFor?: (items: Item[], format: string) => string;
    /** Rows become natively draggable for cross-application drops. */
    nativeDrag?: boolean;
  }
}

const elementOf = (zone: WarDataViewDropZone): Element | null =>
  typeof zone.element === 'function' ? zone.element() : zone.element;

const rowsOf = (host: ReorderHost): Item[] =>
  Array.isArray(host.data) ? (host.data as Item[]) : [];

const itemsOf = (host: ReorderHost, keys: Key[]): Item[] =>
  keys
    .map((k) => rowsOf(host).find((row) => row[host.keyField] === k))
    .filter((item): item is Item => !!item);

/** Payload for one format. */
export function payloadFor(
  host: ReorderHost,
  items: Item[],
  format: string,
): string {
  const custom = host.reorderOptions?.dragDataFor?.(items, format);
  if (custom !== undefined) return custom;
  if (format === 'application/json') return JSON.stringify(items);
  return items.map((item) => itemLabel(item, '')).join('\n');
}

const formatsOf = (host: ReorderHost): string[] =>
  host.reorderOptions?.dragDataFormats ?? ['text/plain'];

const fire = (
  target: EventTarget,
  name: string,
  detail: unknown,
  bubbles = true,
): void => {
  target.dispatchEvent(
    new CustomEvent(name, { detail, bubbles, composed: true }),
  );
};

const state = new WeakMap<object, string | undefined>();

const setState = (el: Element, value?: string): void => {
  if (value) el.setAttribute('data-war-drop', value);
  else el.removeAttribute('data-war-drop');
};

/** Highlights every zone as a candidate when a drag begins. */
export function zonesActivate(host: ReorderHost): void {
  for (const zone of host.reorderOptions?.externalDropTargets ?? []) {
    const el = elementOf(zone);
    if (el) setState(el, 'active');
  }
}

/** Updates the hovered zone and fires enter/leave events. */
export function zoneOver(host: ReorderHost, x: number, y: number): void {
  const zones = host.reorderOptions?.externalDropTargets ?? [];
  const hits = document.elementsFromPoint?.(x, y) ?? [];
  const over = zones.find((zone) => {
    const el = elementOf(zone);
    return !!el && hits.some((hit) => el === hit || el.contains(hit));
  });
  const previous = state.get(host);
  if (previous === over?.id) return;
  const left = zones.find((zone) => zone.id === previous);
  const leftEl = left && elementOf(left);
  if (leftEl) {
    setState(leftEl, 'active');
    fire(leftEl, 'war-zone-dragleave', { zone: left.id });
  }
  const overEl = over && elementOf(over);
  if (overEl) {
    setState(overEl, 'over');
    fire(overEl, 'war-zone-dragenter', { zone: over.id });
  }
  state.set(host, over?.id);
}

/** Resolves the drop on the hovered zone. Returns the zone id. */
export function zoneDrop(host: ReorderHost, keys: Key[]): string | undefined {
  const id = state.get(host);
  const zone = host.reorderOptions?.externalDropTargets?.find(
    (entry) => entry.id === id,
  );
  if (!zone) return undefined;
  deliver(host, zone, keys);
  return zone.id;
}

function deliver(
  host: ReorderHost,
  zone: WarDataViewDropZone,
  keys: Key[],
): void {
  const items = itemsOf(host, keys);
  const data = Object.fromEntries(
    formatsOf(host).map((format) => [format, payloadFor(host, items, format)]),
  );
  host.dispatchEvent(
    new CustomEvent('war-external-drop', {
      detail: { zone: zone.id, keys, items, data },
      bubbles: true,
      composed: true,
    }),
  );
  if (zone.deleteItems) dataViewFeatures.deleteItems?.(host as never, keys);
}

export function zonesClear(host: ReorderHost): void {
  for (const zone of host.reorderOptions?.externalDropTargets ?? []) {
    const el = elementOf(zone);
    if (el) setState(el);
  }
  state.delete(host);
}

const menus = new WeakSet<object>();

/** Installs the keyboard equivalent and native drag-out. */
export function renderZoneMenu(host: ReorderHost): void {
  if (menus.has(host)) return;
  applyAddEventListenerForRenderZoneMenu(host);
  host.addEventListener('dragstart', (event) => {
    if (!host.reorderOptions?.nativeDrag || !event.dataTransfer) return;
    const row = (event.composedPath() as HTMLElement[]).find(
      (el) =>
        el instanceof HTMLElement && el.matches('[data-war-row][data-key]'),
    );
    const raw = row?.getAttribute('data-key');
    const key = rowsOf(host).find((i) => String(i[host.keyField]) === raw)?.[
      host.keyField
    ] as Key | undefined;
    if (key === undefined) return;
    const keys = dataViewFeatures.dragKeys?.(host as never, key) ?? [key];
    const items = itemsOf(host, keys);
    for (const format of formatsOf(host))
      event.dataTransfer.setData(format, payloadFor(host, items, format));
    event.dataTransfer.effectAllowed = 'copyMove';
  });
  host.addEventListener('dragend', (event) => {
    if (!host.reorderOptions?.nativeDrag) return;
    host.dispatchEvent(
      new CustomEvent('war-drag-end', {
        detail: {
          dropped: event.dataTransfer?.dropEffect !== 'none',
          dropEffect: event.dataTransfer?.dropEffect ?? 'none',
          target: undefined,
        },
        bubbles: true,
        composed: true,
      }),
    );
  });
}

/** Applies add event listener for render zone menu for renderZoneMenu. */
function applyAddEventListenerForRenderZoneMenu(host: ReorderHost) {
  menus.add(host);
  host.addEventListener('keydown', (event) => {
    const zones = host.reorderOptions?.externalDropTargets;
    if (!zones?.length) return;
    if (!(
      event.key === 'ContextMenu' ||
      (event.shiftKey && event.key === 'F10')
    ))
      return;
    const row = (event.composedPath() as HTMLElement[]).find(
      (el) => el instanceof HTMLElement && el.matches('[data-war-row][data-key]')
    );
    const raw = row?.getAttribute('data-key');
    const key = rowsOf(host).find((i) => String(i[host.keyField]) === raw)?.[host.keyField] as Key | undefined;
    if (key === undefined || !host.shadowRoot) return;
    event.preventDefault();
    openMenu(host, key, row!);
  });
  host.addEventListener('contextmenu', (event) => {
    const zones = host.reorderOptions?.externalDropTargets;
    if (!zones?.length) return;
    const row = (event.composedPath() as HTMLElement[]).find(
      (el) => el instanceof HTMLElement && el.matches('[data-war-row][data-key]')
    );
    const raw = row?.getAttribute('data-key');
    const key = rowsOf(host).find((i) => String(i[host.keyField]) === raw)?.[host.keyField] as Key | undefined;
    if (key === undefined) return;
    event.preventDefault();
    openMenu(host, key, row!);
  });
}

function openMenu(host: ReorderHost, key: Key, row: HTMLElement): void {
  const root = host.shadowRoot!;
  root.querySelector('[part="zone-menu"]')?.remove();
  const menu = document.createElement('div');
  menu.setAttribute('part', 'zone-menu');
  menu.setAttribute('role', 'menu');
  menu.setAttribute('aria-label', 'Move to');
  const close = (): void => {
    menu.remove();
    row.focus();
  };
  for (const zone of host.reorderOptions?.externalDropTargets ?? []) {
    const button = document.createElement('button');
    button.type = 'button';
    button.setAttribute('role', 'menuitem');
    button.textContent = `Move to ${zone.label ?? zone.id}`;
    button.addEventListener('click', () => {
      const keys = dataViewFeatures.dragKeys?.(host as never, key) ?? [key];
      deliver(host, zone, keys);
      close();
    });
    menu.append(button);
  }
  menu.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') {
      event.stopPropagation();
      close();
    }
  });
  root.append(menu);
  (menu.firstElementChild as HTMLElement | null)?.focus();
}

registerDataViewFeatures({
  renderZoneMenu: renderZoneMenu,
  zoneDrop: zoneDrop,
  zoneOver: zoneOver,
  zonesActivate: zonesActivate,
  zonesClear: zonesClear,
});
