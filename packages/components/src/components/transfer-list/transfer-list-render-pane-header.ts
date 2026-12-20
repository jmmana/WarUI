import { html, nothing } from 'lit';
import { handleResetAll } from './transfer-list-filter-state.js';
import type { TransferListHost } from './transfer-list-host.js';
import { handleCountText, handleCounterText, handleTitleOf } from './transfer-list-labels.js';
import { handleT } from './transfer-list-messages.js';
import { getMulti } from './transfer-list-model.js';
import { handleSelectedMovable } from './transfer-list-move.js';
import type { TransferEntry } from './transfer-model.js';

/** Selection counts of one pane. */
export interface PaneCounts {
  title: string;
  list: TransferEntry[];
  all: TransferEntry[];
  selected: unknown[];
  selectable: TransferEntry[];
  picked: number;
  hidden: number;
}

/** Renders the move buttons between the source and a bucket pane. */
export function renderBucketButtons(host: TransferListHost, side: string, title: string) {
  if (!getMulti(host) || side === 'source') return nothing;
  return html`<div class="buttons" part="buttons"> <button class="button" part="button bucket-button" type="button" data-act=${`to:${side}`} aria-label=${handleT(host, 'moveToTarget', { title })} ?disabled=${host.disabled || handleSelectedMovable(host, 'source').length === 0} @click=${() => void host.moveSelected({ from: 'source', to: side }, 'button')} > › </button> <button class="button" part="button bucket-button" type="button" data-act=${`from:${side}`} aria-label=${handleT(host, 'moveToSource', { title: handleTitleOf(host, 'source') })} ?disabled=${host.disabled || handleSelectedMovable(host, side).length === 0} @click=${() => void host.moveSelected({ from: side, to: 'source' }, 'button')} > ‹ </button> </div>`;
}

/** Renders the pane header: select all, title, counters and capacity. */
export function renderPaneHeader(host: TransferListHost, side: string, c: PaneCounts, idx: string) {
  const { title, all, list, selected, selectable, picked } = c;
  const max = side !== 'source' ? host.maxTargetItems : undefined;
  return html`<div class="header" part="header"> ${
      host.showSelectAll && host.selectionMode === 'multiple'
        ? html`<input type="checkbox" class="all" data-testid=${host.getTestId(side === 'source' ? 'select-all-source' : 'select-all-target')} part="select-all" aria-label=${handleT(host, 'selectAll', { title })} .checked=${selectable.length > 0 && picked === selectable.length} .indeterminate=${picked > 0 && picked < selectable.length} ?disabled=${host.disabled || selectable.length === 0} @click=${() => (picked === selectable.length ? host.clearSelection(side) : host.selectAll(side))} />`
        : nothing
    } <span class="title" part="title" id=${`${idx}-title`}>${title}</span> ${host.showCounter ? html`<span class="counter" part="counter">${handleCounterText(host, side)}</span>` : nothing} ${host.headerTemplate ? html`<span class="header-extra">${host.headerTemplate({ panel: side, checkedCount: selected.length, totalCount: all.length, filteredCount: list.length })}</span>` : nothing} ${host.showCounts ? html`<span class="counts" part="counts">${handleCountText(host, side)}</span>` : nothing} ${host.showSelectionCount ? html`<span class="count" part="count">${selected.length}/${all.length}</span>` : nothing} ${
      host.showCapacity && max !== undefined
        ? html`<span class="capacity" part="capacity">${handleT(host, 'capacity', { count: all.length, max })}</span>`
        : nothing
    } </div>`;
}

/** Renders the hint about selected items hidden by the filter. */
export function renderHiddenHint(host: TransferListHost, side: string, hidden: number) {
  if (!host.showHiddenSelectionHint || hidden <= 0) return nothing;
  return html`<div class="hint" part="hint" role="status"> ${handleT(host, 'hiddenSelected', { count: hidden })} <button type="button" class="show-hidden" @click=${() => handleResetAll(host, side)}> ${handleT(host, 'showHidden')} </button> </div>`;
}
