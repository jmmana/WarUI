import { html, nothing } from 'lit';
import type { AnchorHost } from './anchor-host.js';
import type { WarAnchorEntry, WarAnchorItem } from './anchor-model.js';

/** What the lazy `list` feature adds to one row. */
export interface AnchorRowExtras {
  fold?: unknown;
  icon?: unknown;
  tail?: unknown;
  after?: unknown;
}

/** What the lazy `list` feature adds to the list. */
export interface AnchorListExtras {
  start: number;
  top: unknown;
  end: unknown;
  scroll: (event: Event) => void;
  row: (entry: WarAnchorEntry) => AnchorRowExtras;
}

/** Rows in the DOM of a `virtual` list. */
export const WINDOW = 30;

/** Follows a row link: records it, lets pages cancel it and scrolls to the section. */
function handleFollow(
  host: AnchorHost,
  event: MouseEvent,
  item: WarAnchorItem,
  href: string,
): void {
  if (item.disabled) {
    event.preventDefault();
    return;
  }
  host.applyInteraction('click', item.id);
  if (!host.emitValue('navigate', { id: item.id, href }, true)) {
    event.preventDefault();
    return;
  }
  // New tabs, other pages and modified clicks stay with the browser.
  if (
    item.external ||
    !href.startsWith('#') ||
    event.ctrlKey ||
    event.metaKey ||
    event.shiftKey ||
    host.routerMode === 'none'
  )
    return;
  event.preventDefault();
  if (host.updateHash)
    host.view?.history[
      host.historyMode === 'push' ? 'pushState' : 'replaceState'
    ](host.view.history.state, '', href);
  void host.goTo(item.id);
}

/** One row with its link; the extras arrive later in the same nodes. */
function renderRow(
  host: AnchorHost,
  entry: WarAnchorEntry,
  extras?: AnchorRowExtras,
) {
  const { item } = entry;
  const href = item.href ?? `#${item.id}`;
  const safe = /^\s*(javascript|data|vbscript):/i.test(href) ? '#' : href;
  const active = host.values.includes(item.id) || host.value === item.id;
  return html`<li style=${`--_level:${entry.level}`}>
    ${extras?.fold}
    <a
      part="link"
      data-id=${item.id}
      href=${item.disabled ? nothing : safe}
      tabindex=${item.disabled ? '0' : nothing}
      role=${item.disabled ? 'link' : nothing}
      target=${item.external ? '_blank' : nothing}
      rel=${item.external ? 'noopener noreferrer' : nothing}
      aria-current=${active ? 'location' : nothing}
      aria-disabled=${item.disabled ? 'true' : nothing}
      aria-posinset=${entry.position}
      aria-setsize=${entry.size}
      ?data-read=${host.read.has(item.id)}
      @click=${(event: MouseEvent) => handleFollow(host, event, item, href)}
    >
      ${extras?.icon}
      <bdi>${item.label}</bdi>
      ${extras?.tail}
    </a>
    ${extras?.after}
  </li>`;
}

/** The list of links; the first rows only when it is `virtual`. */
export function renderList(
  host: AnchorHost,
  entries: WarAnchorEntry[],
  extras?: AnchorListExtras,
) {
  const start = extras?.start ?? 0;
  const shown = host.virtual ? entries.slice(start, start + WINDOW) : entries;
  return html`<ul
    part="list"
    style=${host.virtual ? 'max-block-size:var(--war-anchor-max-height,15rem)' : nothing}
    @scroll=${extras?.scroll}
  >
    ${extras?.top}
    ${shown.map((entry) => renderRow(host, entry, extras?.row(entry)))}
    ${extras?.end}
  </ul>`;
}
