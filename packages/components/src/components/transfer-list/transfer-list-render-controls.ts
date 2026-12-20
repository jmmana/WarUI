import { html, nothing } from 'lit';
import type { WarTransferListTemplateResult } from './transfer-list-api-types.js';
import type { TransferListHost } from './transfer-list-host.js';
import { getTransferListInternals } from './transfer-list-internals.js';
import { getLoc, handleT } from './transfer-list-messages.js';
import { handleC } from './transfer-list-model.js';
import { handleSel } from './transfer-list-selection.js';
import { handleVisibleErrors } from './transfer-list-validation-state.js';

/** Executes renderStatus for WarTransferList. */
export function renderStatus(host: TransferListHost, side: string): WarTransferListTemplateResult | typeof nothing {
  const internals = getTransferListInternals(host);
  if (side !== 'source') return nothing;
  if (internals.loadError !== undefined)
    return html`<li class="status error" role="alert" part="error"> ${host.errorContent ? host.errorContent(internals.loadError) : handleT(host, 'loadError')}<button class="retry" type="button" @click=${() => void host.retry()} > ${handleT(host, 'retry')} </button> </li>`;
  if (internals.loading && internals.delayed && !host.skeleton)
    return html`<li class="status loading" role="status" part="loading"> ${host.loadingContent ? host.loadingContent() : handleT(host, 'loading')} </li>`;
  if (host.loadMode === 'paged' && host.dataSource)
    return html`<li class="status pager" role="presentation"> <button class="prev" type="button" ?disabled=${host.page <= 1} @click=${() => host.setPage(host.page - 1)} > ‹</button ><span class="page">${host.page}</span ><button class="next" type="button" @click=${() => host.setPage(host.page + 1)} > › </button> </li>`;
  if (
    host.loadMode === 'infinite' &&
    !host.hasMore &&
    host.items.length > 0 &&
    host.endContent
  )
    return html`<li class="status end" role="presentation"> ${host.endContent()} </li>`;
  return nothing;
}

/** Executes renderSummary for WarTransferList. */
export function renderSummary(host: TransferListHost, side: string): WarTransferListTemplateResult | typeof nothing {
  const internals = getTransferListInternals(host);
  if (!host.showSelectionSummary) return nothing;
  const sel = (handleSel(host)[side] ?? [])
    .map((k) => internals.byCanon.get(handleC(host, k))?.label)
    .filter((x): x is string => x !== undefined);
  if (!sel.length) return nothing;
  const max = Math.max(1, host.summaryMaxItems);
  const shown = sel.slice(0, max);
  if (sel.length > max)
    shown.push(handleT(host, 'summaryMore', { count: sel.length - max }));
  let text: string;
  try {
    text = new Intl.ListFormat(
      getLoc(host),
      host.listFormatOptions ?? { style: 'long', type: 'conjunction' },
    ).format(shown);
  } catch {
    text = shown.join(', ');
  }
  return html`<div class="summary" part="summary">${text}</div>`;
}

/** Executes renderColumnHeaders for WarTransferList. */
export function renderColumnHeaders(host: TransferListHost, side: string): WarTransferListTemplateResult | typeof nothing {
  if (
    host.viewMode !== 'table' ||
    !host.columns?.length ||
    !host.showColumnHeaders
  )
    return nothing;
  return html`<li class="column-headers" role="row"> ${host.columns.map((c, i) => html`<span class="column-header" role="columnheader" id=${`${host.localName}-${side}-col${i}`} data-align=${c.align ?? nothing}>${c.headerTemplate ? c.headerTemplate(c) : (c.title ?? c.field)}</span>`)} </li>`;
}

/** Executes renderFooter for WarTransferList. */
export function renderFooter(host: TransferListHost, side: string, checked: number, total: number,): WarTransferListTemplateResult | typeof nothing {
  const f = host.footerTemplate;
  if (!f && !host.showFooter) return nothing;
  const ctx = { panel: side, checkedCount: checked, totalCount: total };
  const fn =
    typeof f === 'function'
      ? f
      : (f?.[side] ?? (side !== 'source' ? f?.['target'] : undefined));
  if (fn) return html`<div class="footer" part="footer">${fn(ctx)}</div>`;
  if (host.showFooter && !f)
    return html`<div class="footer" part="footer">${checked}/${total}</div>`;
  return nothing;
}

/** Executes renderHistory for WarTransferList. */
export function renderHistory(host: TransferListHost): unknown {
  const internals = getTransferListInternals(host);
  if (!host.history || !host.showHistoryControls) return nothing;
  return host.renderFeature('history', {
    canUndo: internals.hist.canUndo,
    canRedo: internals.hist.canRedo,
    disabled: host.readOnly || host.disabled,
    undoLabel: handleT(host, 'undo'),
    redoLabel: handleT(host, 'redo'),
    undo: () => host.undo(),
    redo: () => host.redo(),
  });
}

/** Executes renderErrors for WarTransferList. */
export function renderErrors(host: TransferListHost, place: string): WarTransferListTemplateResult | typeof nothing {
  const errs = handleVisibleErrors(host);
  if (!errs.length || host.errorPlacement !== place) return nothing;
  return html`<div class="error" part="error" role="alert" data-placement=${place} > ${errs.map((e) =>
      host.errorTemplate
        ? host.errorTemplate(e)
        : html`<span class="error-text" data-type=${e.type} >${e.message}</span >`,
    )} </div>`;
}
