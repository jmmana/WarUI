import { cssomStyle } from '../../base/cssom-style.js';
import { html, nothing } from 'lit';
import { transferStripBidi } from './transfer-i18n.js';
import type { WarTransferListTemplateResult } from './transfer-list-api-types.js';
import { handleFilterOf } from './transfer-list-filter-state.js';
import type { TransferListHost } from './transfer-list-host.js';
import { getTransferListInternals } from './transfer-list-internals.js';
import { isObject } from './transfer-list-model.js';
import { handleExpanded } from './transfer-list-tree-groups.js';
import { handleSearchOpts } from './transfer-list-visible-entries.js';
import { transferPath, transferText } from './transfer-model.js';
import type { TransferEntry } from './transfer-model.js';
import { transferMatchRanges } from './transfer-search.js';

/** Executes renderText for WarTransferList. */
export function renderText(host: TransferListHost, side: string, e: TransferEntry): WarTransferListTemplateResult {
  const lang = host.getItemLang
    ? host.getItemLang(e.item)
    : e.item && typeof e.item === 'object'
      ? (e.item as Record<string, unknown>)[host.itemLang]
      : undefined;
  return html`<span class="text" part="item-label" dir=${host.itemDir ?? nothing} lang=${typeof lang === 'string' && lang ? lang : nothing} ?data-isolate=${host.isolateItemText} >${renderLabel(host, side, e)}</span >`;
}

/** Executes renderLabel for WarTransferList. */
export function renderLabel(host: TransferListHost, side: string, e: TransferEntry): WarTransferListTemplateResult | string {
  const q = handleFilterOf(host, side).trim();
  if (!host.highlightMatches || !q)
    return host.stripBidiControls ? transferStripBidi(e.label) : e.label;
  const ranges = transferMatchRanges(e.label, q, handleSearchOpts(host, side));
  if (!ranges.length) return e.label;
  if (host.renderHighlight) return host.renderHighlight(e.label, ranges);
  const parts: Array<WarTransferListTemplateResult | string> = [];
  let at = 0;
  for (const [s, en] of ranges) {
    parts.push(e.label.slice(at, s));
    parts.push(
      html`<mark class=${host.highlightClass}>${e.label.slice(s, en)}</mark>`,
    );
    at = en;
  }
  parts.push(e.label.slice(at));
  return html`${parts}`;
}

/** Reads a field of the item by path, or undefined. */
function readItemField(item: unknown, field: string | undefined): unknown {
  return field && isObject(item) ? transferPath(item, field) : undefined;
}

/** Renders the cells of a table-view row. */
function renderTableCells(host: TransferListHost, side: string, e: TransferEntry) {
  return html`${host.columns!.map((c, ci) => {
    const raw = c.field === 'label' ? e.label : readItemField(e.item, c.field);
    const text = c.format
      ? c.format(raw, e.item)
      : raw === undefined || raw === null
        ? ''
        : transferText(raw);
    return html`<span class="cell" role="gridcell" data-align=${c.align ?? nothing} data-col=${ci} aria-describedby=${`${host.localName}-${side}-col${ci}`} >${c.cellTemplate ? c.cellTemplate({ value: raw, item: e.item }) : ci === 0 ? html`<span class="text" part="item-label">${renderLabel(host, side, e)}</span>` : text}</span >`;
  })}`;
}

/** Renders the avatar image, its initials fallback, or the icon. */
function renderLeadVisual(host: TransferListHost, e: TransferEntry) {
  const internals = getTransferListInternals(host);
  const icon = readItemField(e.item, host.iconField);
  const avatar = readItemField(e.item, host.avatarField);
  const failed = internals.failedImages.has(e.canon);
  const size = host.leadingVisualSize;
  if (typeof avatar === 'string' && avatar) {
    const initials = e.label
      .split(/\s+/)
      .filter(Boolean)
      .slice(0, 2)
      .map((w) => w.charAt(0).toUpperCase())
      .join('');
    return html`<span class="avatar" part="avatar" data-shape=${host.avatarShape} style=${cssomStyle({ '--_lead': size })} >${
        failed
          ? host.avatarFallback === 'initials'
            ? html`<span class="initials">${initials}</span>`
            : nothing
          : html`<img src=${avatar} alt="" loading="lazy" @error=${() => {
                internals.failedImages.add(e.canon);
                host.requestUpdate();
              }} />`
      }</span >`;
  }
  return typeof icon === 'string' && icon
    ? html`<span class="icon" part="icon" aria-hidden="true" style=${cssomStyle({ '--_lead': size })}>${icon}</span>`
    : nothing;
}

/** Renders the badge chip of an item. */
function renderItemBadge(host: TransferListHost, e: TransferEntry) {
  const badgeValue = readItemField(e.item, host.badgeField);
  if (badgeValue === undefined || badgeValue === null) return nothing;
  const variantRaw = readItemField(e.item, host.badgeVariantField);
  const variant =
    typeof variantRaw === 'string' && ['neutral', 'info', 'success', 'warning', 'danger'].includes(variantRaw)
      ? variantRaw
      : 'neutral';
  return host.badgeTemplate
    ? host.badgeTemplate({ value: badgeValue, variant, item: e.item })
    : html`<span class="badge-chip" part="badge" data-variant=${variant} data-style=${host.badgeStyle} >${host.badgeStyle === 'dot' ? html`<span class="visually-hidden">${transferText(badgeValue)}</span>` : transferText(badgeValue)}</span >`;
}

/** Renders the main text block with secondary text and description. */
function renderMainText(host: TransferListHost, side: string, e: TransferEntry) {
  const secondary = readItemField(e.item, host.secondaryTextField);
  return html`<span class="main" part="item-main" >${
      host.textOverflow === 'middle' && e.label.length > 12
        ? html`<span class="text middle" part="item-label" title=${host.showOverflowTooltip ? e.label : nothing} ><span class="mid-start">${e.label.slice(0, -6)}</span ><span class="mid-end">${e.label.slice(-6)}</span></span >`
        : renderText(host, side, e)
    }${
      secondary !== undefined && secondary !== null
        ? html`<span class="secondary" part="secondary" style=${cssomStyle({ '--_lines': host.secondaryTextLines })} >${transferText(secondary)}</span >`
        : nothing
    }${e.description ? html`<span class="description"> ${e.description}</span>` : nothing}</span >`;
}

/** Renders the tree indent and the expander button. */
function renderTreeIndent(host: TransferListHost, e: TransferEntry) {
  const meta = host.treeMode ? getTransferListInternals(host).tree.get(e.canon) : undefined;
  if (!meta) return nothing;
  const open = handleExpanded(host).has(e.canon);
  return html`<span class="indent" style=${cssomStyle({ '--_depth': meta.depth })}></span >${
      meta.children.length
        ? html`<button class="expander" type="button" aria-expanded=${open ? 'true' : 'false'} aria-label=${e.label} @click=${(ev: MouseEvent) => {
              ev.stopPropagation();
              host.toggleExpanded(e.key);
            }} > ${open ? '▾' : '▸'} </button>`
        : html`<span class="expander-gap"></span>`
    }`;
}

/** Executes renderBody for WarTransferList. */
export function renderBody(host: TransferListHost, side: string, e: TransferEntry, index: number, selected: boolean,): WarTransferListTemplateResult {
  if (host.viewMode === 'table' && host.columns?.length)
    return renderTableCells(host, side, e);
  const body = host.itemTemplate
    ? host.itemTemplate({
        item: e.item,
        checked: selected,
        disabled: e.disabled,
        panel: side,
        index,
        highlightText: handleFilterOf(host, side).trim(),
      })
    : renderMainText(host, side, e);
  return html`${renderTreeIndent(host, e)}<span class="label" part="label" data-overflow=${host.textOverflow} >${renderLeadVisual(host, e)}${body}${renderItemBadge(host, e)}</span >`;
}
