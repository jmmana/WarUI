/** Draws grouped rows as a window (`virtualize`): only what is near the viewport is in the DOM. */
import { html, nothing, type TemplateResult } from 'lit';
import { repeat } from 'lit/directives/repeat.js';
import type { WarDataView } from './war-data-view.js';
import type { WarDataViewGroupContext } from './types.js';
import type { WarDataViewGroupInfo } from './grouping.js';
import { buildRowModel, heightOf, offsetOfRow, stateOf, type VirtualHost, type WarDataViewVirtualRow } from './groupvirtual-offsets.js';
import { ariaForRow, measureRow, notifyVisibleRange, setFocusedRow, setStickyOffset, windowRows } from './groupvirtual-window.js';

type Header = (group: WarDataViewGroupContext, index: number) => unknown;

const observers = new WeakMap<WarDataView, ResizeObserver>();

/** Redraws once per frame, however many scrolls or size changes arrive. */
const frames = new WeakSet<WarDataView>();
function updateOnFrame(host: WarDataView): void {
  if (frames.has(host)) return;
  frames.add(host);
  requestAnimationFrame(() => {
    frames.delete(host);
    host.requestUpdate();
  });
}

/** Caches measured heights; growth above the viewport moves the scroll with it. */
function measure(host: WarDataView, entries: ResizeObserverEntry[]): void {
  const top = host.getBoundingClientRect().top;
  const heights = stateOf(host).heights;
  let shift = 0;
  let isChanged = false;
  for (const { target } of entries) {
    const el = target as HTMLElement;
    const id = el.dataset['virtual']!;
    const size = el.offsetHeight;
    const known = heights.get(id);
    if (!size || size === known) continue;
    isChanged = true;
    shift += measureRow(host, id, size, el.getBoundingClientRect().bottom <= top, known ?? size);
  }
  if (shift) host.scrollTop += shift;
  if (isChanged) updateOnFrame(host);
}

function getObserver(host: WarDataView): ResizeObserver {
  let observer = observers.get(host);
  if (observer) return observer;
  observers.set(host, (observer = new ResizeObserver((entries) => measure(host, entries))));
  host.addEventListener('scroll', () => updateOnFrame(host), { passive: true });
  return observer;
}

/** After the draw: full-dataset ARIA on the rows, and their sizes observed. */
function applyRowAria(host: WarDataView, rows: WarDataViewVirtualRow[]): void {
  const root = host.shadowRoot;
  const box = root?.querySelector<HTMLElement>('[part="virtual-groups"]');
  if (!root || !box) return;
  stateOf(host).base = box.getBoundingClientRect().top - host.getBoundingClientRect().top + host.scrollTop;
  root.querySelector('[role="grid"]')?.setAttribute('aria-rowcount', String(rows.length));
  const observer = getObserver(host);
  observer.disconnect();
  for (const wrapper of box.querySelectorAll<HTMLElement>('[data-virtual]')) {
    const attributes = ariaForRow(rows, Number(wrapper.dataset['index']));
    const row = wrapper.querySelector('[data-war-row]') ?? wrapper;
    for (const [name, value] of Object.entries(attributes)) row.setAttribute(name, value);
    observer.observe(wrapper);
  }
}

/** The header of the group the window starts inside, kept so it can stay pinned. */
function getPinnedIndex(rows: WarDataViewVirtualRow[], start: number): number {
  const key = rows[start]?.groupKey;
  if (rows[start]?.kind === 'header') return -1;
  for (let i = start - 1; i >= 0; i--)
    if (rows[i]!.kind === 'header' && rows[i]!.groupKey === key) return i;
  return -1;
}

/** Draws the grouped rows near the viewport. */
export function renderVirtualGroups(host: WarDataView, header: Header): TemplateResult {
  const contexts = host.localGroups;
  const rows = buildRowModel(host as unknown as VirtualHost, {}, contexts as unknown as WarDataViewGroupInfo[]);
  const state = stateOf(host);
  const viewport = Math.min(host.clientHeight || 600, globalThis.innerHeight || 600);
  const view = windowRows(host as unknown as VirtualHost, rows, Math.max(0, host.scrollTop - state.base), viewport);
  notifyVisibleRange(host as unknown as VirtualHost, view);
  const pinned = host.stickyGroupHeaders ? getPinnedIndex(rows, view.start) : -1;
  const pinnedSize = pinned < 0 ? 0 : heightOf(host as unknown as VirtualHost, rows[pinned]!);
  setStickyOffset(host, pinned < 0 ? 0 : pinnedSize);
  const groups = new Map(contexts.map((group, at) => [group.key, { group, at }]));
  const shown = view.rows.map((row, i) => ({ row, index: view.start + i }));
  if (pinned >= 0) shown.unshift({ row: rows[pinned]!, index: pinned });
  const draw = ({ row, index }: (typeof shown)[number]): TemplateResult => {
    const found = groups.get(row.groupKey)!;
    const item = row.kind === 'item' ? host.getItemByKey(row.itemKey!) : undefined;
    const stuck = index === pinned;
    return html`<div
        role=${row.kind === 'header' ? 'row' : 'presentation'}
        data-virtual=${row.id}
        data-index=${index}
        data-group=${row.groupKey}
        style="display: flow-root;${stuck ? ' position: sticky; inset-block-start: 0; z-index: 2' : ''}"
        @focusin=${() => setFocusedRow(host, row.id)}
      >
        ${item ? host.rowTemplate(row.itemKey!, item, row.posinset - 1) : html`<div role="gridcell">${header(found.group, found.at)}</div>`}
      </div>
      ${stuck ? html`<div style="block-size: ${Math.max(0, offsetOfRow(host as unknown as VirtualHost, rows, view.start) - pinnedSize)}px"></div>` : nothing}`;
  };
  void host.updateComplete.then(() => applyRowAria(host, rows));
  return html`<div
    part="virtual-groups"
    role="presentation"
    style="overflow-anchor: none; padding-block: ${pinned < 0 ? view.before : 0}px ${view.after}px"
  >
    ${repeat(shown, ({ row }) => row.id, draw)}
  </div>`;
}
