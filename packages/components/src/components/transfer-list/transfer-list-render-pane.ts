import { cssomStyle } from '../../base/cssom-style.js';
import { html, nothing } from 'lit';
import { repeat } from 'lit/directives/repeat.js';
import type { WarTransferListTemplateResult } from './transfer-list-api-types.js';
import type { TransferListHost } from './transfer-list-host.js';
import { getTransferListInternals } from './transfer-list-internals.js';
import { handleTitleOf } from './transfer-list-labels.js';
import { handleC, handleEntriesFor } from './transfer-list-model.js';
import { handlePerf } from './transfer-list-perf.js';
import { renderColumnHeaders, renderFooter, renderStatus, renderSummary } from './transfer-list-render-controls.js';
import { renderEmpty } from './transfer-list-render-empty.js';
import { renderItem } from './transfer-list-render-item.js';
import { renderMoveButtons, renderToolbar } from './transfer-list-render-toolbar.js';
import { handleScroll, handleWindowOf } from './transfer-list-scrolling.js';
import { handleSel, handleSelectable } from './transfer-list-selection.js';
import { handleVisible } from './transfer-list-visible-entries.js';
import type { TransferEntry } from './transfer-model.js';
import { renderGrouped } from './transfer-list-render-groups.js';
import { renderBucketButtons, renderHiddenHint, renderPaneHeader } from './transfer-list-render-pane-header.js';
import type { PaneCounts } from './transfer-list-render-pane-header.js';

/** Renders the loading skeleton rows. */
function renderSkeletonRows(host: TransferListHost) {
  return html`${Array.from({ length: host.skeletonCount }, (_, i) => html`<li class="skeleton" part="skeleton" role="presentation" aria-hidden="true">${host.renderSkeleton ? host.renderSkeleton(i) : ''}</li>`)}`;
}

/** Renders only the windowed slice of rows with spacers around it. */
function renderWindowedRows(host: TransferListHost, side: string, list: TransferEntry[]) {
  const internals = getTransferListInternals(host);
  const w = handleWindowOf(host, side, list);
  return html`<li class="spacer" role="presentation" style=${cssomStyle({ height: `${w.before}px` })}></li> ${repeat(
      list.slice(w.start, w.end),
      (e) => e.canon as PropertyKey,
      (e, i) =>
        internals.scrolling && host.scrollingPlaceholder
          ? html`<li class="item placeholder" role="presentation" data-index=${w.start + i}></li>`
          : renderItem(host, side, e, w.start + i),
    )} <li class="spacer" role="presentation" style=${cssomStyle({ height: `${w.after}px` })}></li>`;
}

/** Executes renderRows for WarTransferList. */
export function renderRows(host: TransferListHost, side: string, list: TransferEntry[]): WarTransferListTemplateResult {
  const t0 = host.perfOverlay || host.onPerfSample ? performance.now() : 0;
  const result =
    getTransferListInternals(host).loading && host.skeleton && list.length === 0
      ? renderSkeletonRows(host)
      : !host.virtualization
        ? html`${repeat(list, (e) => e.canon as PropertyKey, (e, i) => renderItem(host, side, e, i))}`
        : renderWindowedRows(host, side, list);
  if (t0) handlePerf(host, 'render', performance.now() - t0, list.length);
  return result;
}

/** Counts the selectable, picked and hidden-selected items of a pane. */
function computePaneCounts(host: TransferListHost, side: string): PaneCounts {
  const list = handleVisible(host, side);
  const all = handleEntriesFor(host, side);
  const selected = handleSel(host)[side] ?? [];
  const selectable = (host.selectAllScope === 'all' ? all : list).filter((e) => handleSelectable(host, e));
  return {
    title: handleTitleOf(host, side),
    list,
    all,
    selected,
    selectable,
    picked: selectable.filter((e) => selected.some((k) => handleC(host, k) === e.canon)).length,
    hidden: selected.filter((k) => !list.some((e) => e.canon === handleC(host, k))).length,
  };
}

/** Renders the scrollable list element of a pane. */
function renderPaneList(host: TransferListHost, side: string, c: PaneCounts, idx: string) {
  const internals = getTransferListInternals(host);
  const label = side === 'source' ? host.sourceLabel : (host.targetLabel ?? undefined);
  return html`<ul class="list" part="list" role=${host.viewMode === 'table' ? 'grid' : 'listbox'} aria-multiselectable=${host.selectionMode === 'multiple' ? 'true' : 'false'} id=${`${idx}-list`} data-testid=${host.getTestId(side === 'source' ? 'list-source' : 'list-target')} aria-label=${label ?? nothing} aria-labelledby=${(side === 'source' ? host.sourceLabelledBy : host.targetLabelledBy) ?? ((side === 'source' ? host.sourceLabel : host.targetLabel) ? nothing : `${idx}-title`)} aria-busy=${internals.loading || host.transferPending ? 'true' : nothing} data-virtual=${host.virtualization ? 'true' : nothing} style=${cssomStyle({ '--_pane-height': host.virtualization ? `${host.listHeight}px` : undefined })} @scroll=${(ev: Event) => handleScroll(host, side, ev.target as HTMLElement)} > ${renderColumnHeaders(host, side)}${renderStatus(host, side)}${host.groupBy ? renderGrouped(host, side, c.list) : renderRows(host, side, c.list)} </ul>`;
}

/** Executes renderPane for WarTransferList. */
export function renderPane(host: TransferListHost, side: string): WarTransferListTemplateResult {
  const internals = getTransferListInternals(host);
  const c = computePaneCounts(host, side);
  const idx = `${host.idPrefix ?? host.localName}-${side}`;
  return html`<section class="pane" data-testid=${host.getTestId(side === 'source' ? 'pane-source' : 'pane-target')} part=${`pane pane-${side} panel panel-${side === 'source' ? 'source' : 'target'}`} data-side=${side} ?data-empty=${c.list.length === 0} ?data-drop-target=${internals.over?.host === host && internals.over.side === side} dir=${(side === 'source' ? host.panelDir?.source : host.panelDir?.target) ?? nothing} > ${renderPaneHeader(host, side, c, idx)} ${renderToolbar(host, side)} ${renderHiddenHint(host, side, c.hidden)} ${renderPaneList(host, side, c, idx)} ${renderFooter(host, side, c.selected.length, c.all.length)} ${renderSummary(host, side)} ${c.list.length === 0 ? renderEmpty(host, side, c.all.length) : nothing} ${renderMoveButtons(host, side)} ${renderBucketButtons(host, side, c.title)} </section>`;
}

