import { html, nothing } from 'lit';
import { VIRTUAL_ROW } from '../anchor-constants.js';
import type { AnchorHost } from '../anchor-host.js';
import type { WarAnchorEntry, WarAnchorItem } from '../anchor-model.js';
import { WINDOW, type AnchorListExtras } from '../anchor-row.js';

/** Expand or collapse button of a row with children. */
function renderFoldToggle(
  host: AnchorHost,
  item: WarAnchorItem,
  closed: boolean,
) {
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

/** Badge, meta, description and the external arrow, after the label. */
function renderRowTail(host: AnchorHost, item: WarAnchorItem) {
  const meta = getMeta(host, item);
  return html`${item.badge ? html`<span part="badge">${item.badge}</span>` : nothing}
  ${meta ? html`<span part="meta">${meta}</span>` : nothing}
  ${
    item.description
      ? html`<span part="description">${item.description}</span>`
      : nothing
  }
  ${item.external ? html`<span aria-hidden="true">↗</span>` : nothing}`;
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

/** Empty row that keeps the scroll height of the rows left out. */
function renderSpacer(rows: number) {
  return rows > 0
    ? html`<li
        role="presentation"
        style=${`min-block-size:${rows * VIRTUAL_ROW}px`}
      ></li>`
    : nothing;
}

/** What the plain list lacks: row decorations and the scrolled window. */
export function getListExtras(
  host: AnchorHost,
  entries: WarAnchorEntry[],
): AnchorListExtras {
  const colorOf = getColorEntries(host, entries);
  // Only the rows in view of a very long list are in the DOM.
  const start = host.virtual
    ? Math.max(0, Math.floor(host.listScroll / VIRTUAL_ROW) - 5)
    : 0;
  return {
    start,
    top: renderSpacer(start),
    end: host.virtual ? renderSpacer(entries.length - start - WINDOW) : nothing,
    scroll: (event) => {
      if (host.virtual)
        host.listScroll = (event.target as HTMLElement).scrollTop;
    },
    row: ({ item }) => {
      const color = colorOf.get(item.id) ?? '';
      const fold = host.collapsible && !!item.children?.length;
      return {
        fold: fold
          ? renderFoldToggle(host, item, host.folded.includes(item.id))
          : nothing,
        icon: item.icon
          ? html`<span aria-hidden="true" style=${color}>${item.icon}</span>`
          : nothing,
        tail: renderRowTail(host, item),
        after: renderRowExtras(host, item),
      };
    },
  };
}
