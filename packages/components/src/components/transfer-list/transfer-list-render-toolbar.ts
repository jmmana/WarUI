import { html, nothing } from 'lit';
import { transferShift } from './transfer-dnd.js';
import type { WarTransferListTemplateResult } from './transfer-list-api-types.js';
import { handleFilterOf, handleViewOf } from './transfer-list-filter-state.js';
import type { TransferListHost } from './transfer-list-host.js';
import { getTransferListInternals } from './transfer-list-internals.js';
import { handleSearchEnabled, handleTitleOf } from './transfer-list-labels.js';
import { handleT } from './transfer-list-messages.js';
import { handleBuckets, handleC } from './transfer-list-model.js';
import { canReorder } from './transfer-list-reorder.js';
import { handleInput } from './transfer-list-search.js';
import { handleSel } from './transfer-list-selection.js';
import { handleSearchOpts } from './transfer-list-visible-entries.js';
import { transferFormat } from './transfer-messages.js';

type Tpl = WarTransferListTemplateResult | typeof nothing;

/** Renders the search input of a pane toolbar. */
function renderSearch(host: TransferListHost, side: string): Tpl {
  if (!handleSearchEnabled(host, side)) return nothing;
  const opts = handleSearchOpts(host, side);
  const raw = getTransferListInternals(host).raw.get(side) ?? handleFilterOf(host, side);
  const title = handleTitleOf(host, side);
  return html`<div class="search" part="search"> <span class="search-icon" part="search-icon" aria-hidden="true" ><slot name="icon-search">${host.icons?.['search'] ?? ''}</slot></span > <input class="search-input" data-testid=${host.getTestId(side === 'source' ? 'search-source' : 'search-target')} type="search" part="search-input" .value=${raw} placeholder=${opts.placeholder ?? host.filterPlaceholder ?? handleT(host, 'search')} aria-label=${host.filterLabel ? transferFormat(host.filterLabel, { title }) : handleT(host, 'searchIn', { title })} aria-controls=${`${host.localName}-${side}-list`} @input=${(ev: Event) => handleInput(host, side, (ev.target as HTMLInputElement).value)} @keydown=${(ev: KeyboardEvent) => {
        if (ev.key === 'Escape' && host.clearOnEscape && raw) {
          ev.stopPropagation();
          host.clearSearch(side);
        } else if (ev.key === 'Enter') host.flushSearch(side);
      }} /> ${
      opts.clearable && raw
        ? html`<button class="clear" part="clear" type="button" aria-label=${handleT(host, 'clearSearch')} @click=${() => host.clearSearch(side)}> × </button>`
        : nothing
    } </div>`;
}

/** Renders one filter chip button. */
function renderChip(host: TransferListHost, side: string, chip: NonNullable<TransferListHost['filterChips']>[number], chosen: unknown[], raw: unknown) {
  const o =
    raw !== null && typeof raw === 'object' && 'value' in raw
      ? (raw as { value: unknown; label?: string })
      : { value: raw, label: undefined };
  const on = chosen.some((x) => handleC(host, x) === handleC(host, o.value));
  const toggle = () => {
    const next = on
      ? chosen.filter((x) => handleC(host, x) !== handleC(host, o.value))
      : chip.multiple === false
        ? [o.value]
        : [...chosen, o.value];
    host.setChipFilter(side, chip.field, next);
  };
  return html`<button class="chip" part="chip" type="button" data-field=${chip.field} aria-pressed=${on ? 'true' : 'false'} @click=${toggle}> ${o.label ?? String(o.value)} </button>`;
}

/** Renders the filter chip groups of a pane toolbar. */
function renderChips(host: TransferListHost, side: string) {
  return (host.filterChips ?? []).map((chip) => {
    const chosen = handleViewOf(host, side).chips[chip.field] ?? [];
    return html`<div class="chips" part="chips" role="group" aria-label=${chip.label ?? chip.field}> ${chip.values.map((raw) => renderChip(host, side, chip, chosen, raw))} </div>`;
  });
}

/** Renders the sort controls of a pane toolbar. */
function renderSort(host: TransferListHost, side: string): Tpl {
  if (!host.sortable || !host.sortFields?.length) return nothing;
  const sortView = handleViewOf(host, side).sort;
  return html`<div class="sort" part="sort"> <select class="sort-field" aria-label=${handleT(host, 'sortBy')} @change=${(ev: Event) => {
        const field = (ev.target as HTMLSelectElement).value;
        host.setSort(side, field || undefined, sortView?.direction ?? 'asc');
      }} > <option value="" ?selected=${!sortView}>${handleT(host, 'unsorted')}</option> ${host.sortFields.map(
        (f) => html`<option value=${f.field} ?selected=${sortView?.field === f.field}>${f.label ?? f.field}</option>`,
      )} </select> <button class="sort-dir" part="sort-direction" type="button" aria-label=${handleT(host, 'sortDirection')} ?disabled=${!sortView} @click=${() => sortView && host.setSort(side, sortView.field, sortView.direction === 'asc' ? 'desc' : 'asc')} > ${sortView?.direction === 'desc' ? '↓' : '↑'} </button> </div>`;
}

/** Executes renderToolbar for WarTransferList. */
export function renderToolbar(host: TransferListHost, side: string): Tpl {
  const search = renderSearch(host, side);
  const chips = renderChips(host, side);
  const sort = renderSort(host, side);
  return search === nothing && !chips.length && sort === nothing
    ? nothing
    : html`<div class="toolbar" part="toolbar">${search}${chips}${sort}</div>`;
}

type OrderDef = [string, string, string, () => boolean];

/** Builds the order button definitions for a side. */
function resolveOrderDefs(host: TransferListHost, side: string): OrderDef[] {
  const edge = host.moveButtons?.showEdge === true;
  const top: OrderDef[] = edge ? [['top', '⇈', 'moveToTop', () => host.moveToTop(side)]] : [];
  const bottom: OrderDef[] = edge ? [['bottom', '⇊', 'moveToBottom', () => host.moveToBottom(side)]] : [];
  return [
    ...top,
    ['up', '↑', 'moveUp', () => host.moveUp(side)],
    ['down', '↓', 'moveDown', () => host.moveDown(side)],
    ...bottom,
  ];
}

/** Executes renderMoveButtons for WarTransferList. */
export function renderMoveButtons(host: TransferListHost, side: string): Tpl {
  const internals = getTransferListInternals(host);
  if (!host.showMoveButtons || !canReorder(host, side)) return nothing;
  const list = handleBuckets(host)[side] ?? [];
  const chosen = (handleSel(host)[side] ?? []).filter((k) => !internals.pinnedKey(k));
  const probe = (step: 'up' | 'down' | 'top' | 'bottom'): boolean => {
    if (!chosen.length) return false;
    const next = transferShift(list, chosen, step, (k) => handleC(host, k), internals.pinnedKey);
    return next.some((k, i) => handleC(host, k) !== handleC(host, list[i]));
  };
  return html`<div class="order-buttons" part="order-buttons" role="group" data-position=${host.moveButtons?.position ?? 'bottom'} > ${resolveOrderDefs(host, side).map(([step, icon, msg, run]) => {
      const can = probe(step as 'up');
      return html`<button class="button" part="button order-button" type="button" data-order=${step} aria-label=${handleT(host, msg)} aria-disabled=${can ? 'false' : 'true'} @click=${() => can && run()} > ${icon} </button>`;
    })} </div>`;
}
