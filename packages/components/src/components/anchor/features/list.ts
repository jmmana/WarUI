import { html, nothing } from 'lit';
import { VIRTUAL_ROW } from '../anchor-constants.js';
import type { AnchorHost } from '../anchor-host.js';
import type { WarAnchorEntry, WarAnchorItem } from '../anchor-model.js';

/** Renders one row of the list. */
function getRow(host: AnchorHost, entry: WarAnchorEntry, color: string) {
  const { item } = entry;
  const fold = host.collapsible && !!item.children?.length;
  const closed = host.folded.includes(item.id);
  return html`<li style=${`--_level:${entry.level}`}>
    ${fold ? renderFoldToggle(host, item, closed) : nothing}
    ${renderRowLink(host, entry, color)}
    ${renderRowExtras(host, item)}
  </li>`;
}

/** Expand or collapse button of a row with children. */
function renderFoldToggle(host: AnchorHost, item: WarAnchorItem, closed: boolean) {
  return html`<button
    type="button"
    part="toggle"
    aria-expanded=${String(!closed)}
    aria-label=${host.getText('expand', { label: item.label })}
    @click=${() => {
      host.folded = closed
        ? host.folded.filter((id) => id !== item.id)
        : [...host.folded, item.id];
    }}
  >
    ${closed ? '▸' : '▾'}
  </button>`;
}

/** Link of a row with its icon, label, badge and meta. */
function renderRowLink(host: AnchorHost, entry: WarAnchorEntry, color: string) {
  const { item } = entry;
  const href = item.href ?? `#${item.id}`;
  const safe = /^\s*(javascript|data|vbscript):/i.test(href) ? '#' : href;
  const active = host.values.includes(item.id) || host.value === item.id;
  const meta = getMeta(host, item);
  return html`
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
      ${
        item.icon
          ? html`<span aria-hidden="true" style=${color}>${item.icon}</span>`
          : nothing
      }
      <bdi>${item.label}</bdi>
      ${item.badge ? html`<span part="badge">${item.badge}</span>` : nothing}
      ${meta ? html`<span part="meta">${meta}</span>` : nothing}
      ${
        item.description
          ? html`<span part="description">${item.description}</span>`
          : nothing
      }
      ${item.external ? html`<span aria-hidden="true">↗</span>` : nothing}
    </a>
  `;
}

/** Copy button, tooltip and section progress of a row. */
function renderRowExtras(host: AnchorHost, item: WarAnchorItem) {
  return html`
    ${
      host.copyLink && !item.external
        ? html`<button
            type="button"
            part="copy"
            aria-label=${host.getText('copy', { label: item.label })}
            @click=${() => void host.copy(item.id)}
          >
            ⧉
          </button>`
        : nothing
    }
    ${
      item.tooltip
        ? html`<span part="tooltip" role="tooltip">${item.tooltip}</span>`
        : nothing
    }
    ${
      host.sectionProgress && host.value === item.id
        ? html`<span
            part="section-progress"
            style=${`inline-size:calc((100% - var(--war-space-md, 1rem)) * ${host.sectionRatio})`}
          ></span>`
        : nothing
    }
  `;
}

/** Palette color of each entry, by top-level group. */
function getColorEntries(host: AnchorHost, entries: WarAnchorEntry[]) {
  const colorOf = new Map<string, string>();
  let group = -1;
  for (const entry of entries) {
    if (entry.level === 1) group++;
    if (host.palette?.length)
      colorOf.set(
        entry.item.id,
        `color:${host.palette[group % host.palette.length]}`,
      );
  }
  return colorOf;
}

/** The list, windowed when `virtual` is set. */
export function render(host: AnchorHost, entries: WarAnchorEntry[]) {
  const colorOf = getColorEntries(host, entries);
  const total = entries.length;
  // Only the rows in view of a very long list are in the DOM.
  const start = host.virtual
    ? Math.max(0, Math.floor(host.listScroll / VIRTUAL_ROW) - 5)
    : 0;
  const shown = host.virtual ? entries.slice(start, start + 30) : entries;
  return html`<ul
            part="list"
            style=${host.virtual ? 'max-block-size:var(--war-anchor-max-height,15rem)' : nothing}
            @scroll=${(event: Event) => {
              if (host.virtual)
                host.listScroll = (event.target as HTMLElement).scrollTop;
            }}
          >
            ${
              start
                ? html`<li
                    role="presentation"
                    style=${`min-block-size:${start * VIRTUAL_ROW}px`}
                  ></li>`
                : nothing
            }
            ${shown.map((entry) =>
              getRow(host, entry, colorOf.get(entry.item.id) ?? ''),
            )}
            ${
              host.virtual && start + shown.length < total
                ? html`<li
                    role="presentation"
                    style=${`min-block-size:${(total - start - shown.length) * VIRTUAL_ROW}px`}
                  ></li>`
                : nothing
            }
          </ul>`;
}

/** Formats the count, amount and date of an item with the locale of the anchor. */
function getMeta(host: AnchorHost, item: WarAnchorItem) {
  const locale = host.locale;
  const digits = host.numberingSystem
    ? { numberingSystem: host.numberingSystem }
    : {};
  const number = (value: number, options: Intl.NumberFormatOptions = {}) =>
    new Intl.NumberFormat(locale, {
      ...host.numberFormat,
      ...options,
      ...digits,
    }).format(value);
  const parts: string[] = [];
  if (item.count !== undefined) parts.push(number(item.count));
  if (item.amount !== undefined)
    parts.push(
      number(
        item.amount,
        item.currency
          ? { style: 'currency', currency: item.currency }
          : item.unit
            ? { style: 'unit', unit: item.unit }
            : {},
      ),
    );
  if (item.date !== undefined)
    parts.push(
      new Intl.DateTimeFormat(locale, {
        ...host.dateFormat,
        ...digits,
        ...(host.calendar ? { calendar: host.calendar } : {}),
        ...(host.timeZone ? { timeZone: host.timeZone } : {}),
      }).format(new Date(item.date)),
    );
  return parts.join(' · ');
}

/** Follows a row link: records it, lets pages cancel it and scrolls to the section. */
function handleFollow(host: AnchorHost, event: MouseEvent, item: WarAnchorItem, href: string): void {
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
