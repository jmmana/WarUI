import { html, nothing } from 'lit';
import type { TransferTestIdPart, WarTransferListTemplateResult } from './transfer-list-api-types.js';
import { renderGhost } from './transfer-list-drop-handling.js';
import type { TransferListHost } from './transfer-list-host.js';
import { getTransferListInternals } from './transfer-list-internals.js';
import { handleTitleOf } from './transfer-list-labels.js';
import { handleT } from './transfer-list-messages.js';
import { getIds, getMulti, handleEnsure } from './transfer-list-model.js';
import { renderErrors, renderHistory } from './transfer-list-render-controls.js';
import { renderPane } from './transfer-list-render-pane.js';
import { handleSel } from './transfer-list-selection.js';
import { isRtl, setTab } from './transfer-list-theme.js';
import { handleButtonDefs, handleIconSlot } from './transfer-list-toolbar-buttons.js';

/** Renders one transfer button of the button group. */
function renderTransferButton(host: TransferListHost, b: ReturnType<typeof handleButtonDefs>[number]) {
  const back = b.id.endsWith('ToSource');
  return html`<button class="button" part=${`button button-${handleIconSlot(host, b.id)} button-${back ? 'back' : 'forward'}`} type="button" data-button=${b.id} data-mirror=${host.mirrorIcons && host.icons?.[b.id] && isRtl(host) ? 'true' : nothing} data-testid=${host.testIds?.[`button-${b.id}` as TransferTestIdPart] ?? `${host.testIdPrefix ?? 'transfer'}-button-${b.id}`} aria-label=${b.label} title=${host.showButtonTooltips ? b.label : nothing} ?disabled=${b.disabled && !host.focusableWhenDisabled} aria-disabled=${b.disabled ? 'true' : 'false'} @click=${b.disabled ? undefined : b.run} > ${
      host.buttonTemplate
        ? host.buttonTemplate({
            direction: b.id,
            disabled: b.disabled,
            count: (handleSel(host)[back ? (getIds(host)[0] ?? 'target') : 'source'] ?? []).length,
            execute: b.run,
          })
        : html`<slot name=${`icon-${handleIconSlot(host, b.id)}`}><span class="icon" part="icon">${b.icon}</span></slot>`
    } </button>`;
}

/** Renders the button group between the panes. */
function renderButtonGroup(host: TransferListHost) {
  const buttons = getMulti(host) ? [] : handleButtonDefs(host);
  return html`<div class="buttons" part="buttons" role="group" data-position=${host.buttonPosition} data-layout=${host.buttonLayout} > ${buttons.map((b) => renderTransferButton(host, b))} ${host.pendingIndicator && host.transferPending ? html`<span class="pending" role="status">${handleT(host, 'pending')}</span>` : nothing} </div>`;
}

/** Renders the tab strip used in collapsed tabs mode. */
function renderTabs(host: TransferListHost) {
  return html`<div class="tabs" role="tablist" part="tabs"> ${['source', ...getIds(host).slice(0, 1)].map((id, i) => {
      const tab = i === 0 ? 'source' : 'target';
      return html`<button class="tab" role="tab" type="button" data-tab=${tab} aria-selected=${tab === host.activeTab ? 'true' : 'false'} @click=${() => setTab(host, tab)} > ${handleTitleOf(host, id)} </button>`;
    })} </div>`;
}

/** Renders the live announcement region. */
function renderLive(host: TransferListHost, live: string) {
  return html`<div class="live" part="live" data-testid=${host.getTestId('live')} role=${host.announcementPoliteness === 'assertive' ? 'alert' : 'status'} aria-live=${host.announcementPoliteness} aria-atomic="true" > ${live} </div>`;
}

/** Executes render for WarTransferList. */
export function render(host: TransferListHost): WarTransferListTemplateResult {
  const internals = getTransferListInternals(host);
  handleEnsure(host);
  const pos = host.buttonPosition;
  const group = renderButtonGroup(host);
  const tabs = host.responsive && internals.narrow && host.collapseMode === 'tabs';
  const stack = host.responsive && internals.narrow && host.collapseMode === 'stack';
  const dir = isRtl(host) ? 'rtl' : host.dir === 'ltr' ? 'ltr' : undefined;
  return html`<div class="root" part="root base" dir=${dir ?? nothing} data-orientation=${stack ? 'vertical' : host.orientation} data-button-position=${pos} data-density=${host.density} data-overflow=${host.itemOverflow ?? host.textOverflow} data-label-overflow=${host.labelOverflow} data-animation=${host.animation} ?data-transferring=${host.transferPending} data-hyphenate=${host.hyphenate ? 'true' : nothing} data-drop-position=${host.dropIndicatorPosition} data-mode=${tabs ? 'tabs' : nothing} data-readonly=${host.readOnly ? 'true' : nothing} aria-readonly=${host.readOnly ? 'true' : nothing} > ${renderHistory(host)}${renderErrors(host, 'top')} ${tabs ? renderTabs(host) : nothing} ${pos === 'top' && !getMulti(host) ? group : nothing} ${tabs && host.activeTab === 'target' ? nothing : renderPane(host, 'source')} ${pos === 'center' && !getMulti(host) && !tabs ? group : nothing} ${tabs && host.activeTab === 'source' ? nothing : getIds(host).map((id) => renderPane(host, id))} ${pos === 'bottom' && !getMulti(host) ? group : nothing} ${[...internals.slots].map(([name, render]) => html`<div class="plugin-slot" part="plugin-slot" data-slot=${name}>${render()}</div>`)} ${renderErrors(host, 'bottom')} ${renderGhost(host)} ${renderLive(host, internals.live)} </div>`;
}
