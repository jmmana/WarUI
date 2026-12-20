import { html } from 'lit';
import type { WarTransferListTemplateResult } from './transfer-list-api-types.js';
import { handleResetAll } from './transfer-list-filter-state.js';
import type { TransferListHost } from './transfer-list-host.js';
import { handleEmptyLabel, handleEmptyReason } from './transfer-list-labels.js';
import { handleT } from './transfer-list-messages.js';
import { handleRemoveLastChip } from './transfer-list-search.js';

/** Executes renderEmpty for WarTransferList. */
export function renderEmpty(host: TransferListHost, side: string, total: number): WarTransferListTemplateResult {
  const ctx = {
    list: side,
    total,
    panel: side,
    reason: handleEmptyReason(host, side, total),
  };
  if (total === 0)
    return html`<div class="empty" part="empty"> <span class="empty-icon" part="icon" aria-hidden="true" ><slot name="icon-empty">${host.icons?.['empty'] ?? ''}</slot></span > ${host.emptyTemplate ? host.emptyTemplate(ctx) : handleEmptyLabel(host, side, ctx.reason)} </div>`;
  const actions = host.noResultsActions ?? [];
  return html`<div class="empty no-results" part="no-results" role="status"> ${host.noResultsTemplate ? host.noResultsTemplate(ctx) : handleEmptyLabel(host, side, 'noMatches')} ${actions.map(
      (a) =>
        html`<button class="recover" type="button" data-action=${a} @click=${() => {
            if (a === 'clearSearch') host.clearSearch(side);
            else if (a === 'removeLastChip') handleRemoveLastChip(host, side);
            else handleResetAll(host, side);
          }} > ${handleT(host, a)} </button>`,
    )} </div>`;
}
