import type { CopyButtonHost } from './copy-button-host.js';
import { nothing, html } from 'lit';
import { ifDefined } from 'lit/directives/if-defined.js';
import { normalizeCopyItems, maskValue } from './copy-security.js';
import type { NormalizedCopyItem, WarCopyItem } from './copy-security.js';
import { repeat } from 'lit/directives/repeat.js';
import { getToText } from './copy-button-constants.js';
import { getSide, getTestId } from './copy-manual-fallback.js';
import { getActiveMask } from './copy-start.js';

/** Executes renderPop for WarCopyButton. */
export function renderPop(
  host: CopyButtonHost,
  name: string,
  hasTooltipSlot = false,
) {
  if (host.lazyParts && !host.partsVisible && !host.confirmOpen) return nothing;
  const dir = host.resolvedDirection;
  const bidiDir = host.bidi === 'none' ? undefined : 'auto';
  if (host.confirmOpen) {
    return applyRenderPopForRenderPop(host, dir);
  }
  if (host.state === 'idle' && host.tooltip.trim()) {
    return applyRenderPopOfRenderPopEarly(host, dir);
  }
  if (
    host.state === 'idle' &&
    host.nameTip &&
    (host.iconOnly || hasTooltipSlot)
  )
    return html`<div class="pop ${getSide(host)}" dir=${dir}>
      <span
        part="tooltip"
        id="tip"
        data-testid=${ifDefined(getTestId(host, 'tooltip'))}
        role=${hasTooltipSlot ? 'tooltip' : nothing}
        aria-hidden=${hasTooltipSlot ? nothing : 'true'}
        ><slot name="tooltip" @slotchange=${host.refreshSlot}
          >${name}</slot
        ></span
      >
    </div>`;
  if (host.state === 'idle' || !host.tip)
    return html`<span hidden
      ><slot name="tooltip" @slotchange=${host.refreshSlot}></slot
    ></span>`;
  return applyRenderPop(host, dir, bidiDir);
}
/** Applies render pop of render pop early for renderPop. */
function applyRenderPopOfRenderPopEarly(host: CopyButtonHost, dir: string) {
  return html`<div
      class="pop interactive ${getSide(host)}"
      dir=${dir}
      @pointerenter=${host.handlePopPointerEnter}
      @pointerleave=${host.handlePopPointerLeave}
    >
      <span
        part="tooltip"
        id="tip"
        data-testid=${ifDefined(getTestId(host, 'tooltip'))}
        role="tooltip"
        ?hidden=${!host.tooltipOpen}
        >${host.tooltip.trim()}</span
      >
    </div>`;
}

/** Applies render pop for render pop for renderPop. */
function applyRenderPopForRenderPop(host: CopyButtonHost, dir: string) {
  return html`<div class="pop ${getSide(host)}" dir=${dir}>
      <div
        part="confirm"
        role="alertdialog"
        aria-labelledby="confirm-msg"
        @keydown=${host.handleConfirmKey}
      >
        <span id="confirm-msg" part="confirm-message"
          >${host.confirmPromptText}</span
        >
        <div part="confirm-actions">
          <button
            type="button"
            part="confirm-cancel"
            @click=${host.cancelConfirm}
          >
            ${host.i18n.message('confirmNo')}
          </button>
          <button
            type="button"
            part="confirm-accept"
            @click=${host.acceptConfirm}
          >
            ${host.i18n.message('confirmYes')}
          </button>
        </div>
      </div>
    </div>`;
}

/** Applies render pop for renderPop. */
function applyRenderPop(host: CopyButtonHost, dir: string, bidiDir: string | undefined) {
  return html`<div class="pop ${getSide(host)}" dir=${dir}>
    <span
      part="tooltip"
      id="tip"
      data-testid=${ifDefined(getTestId(host, 'tooltip'))}
      aria-hidden="true"
      ><slot name="tooltip" @slotchange=${host.refreshSlot}
        >${host.tip}${host.previewShown
      ? html`<span
                part="preview"
                dir=${ifDefined(bidiDir)}
                data-bidi=${host.bidi}
                >${host.previewShown}</span
              >`
      : nothing}</slot
      ></span
    >
    ${host.manualText
      ? html`<textarea
            part="manual"
            readonly
            rows="2"
            aria-label=${host.t('copyManual')}
            aria-describedby="tip"
            @copy=${host.handleManualCopy}
            .value=${host.manualText}
            @keydown=${host.handleManualKey}
            @blur=${host.handleManualBlur}
          ></textarea>`
      : nothing}
  </div>`;
}

/** Executes renderCountdown for WarCopyButton. */
export function renderCountdown(host: CopyButtonHost) {
  if (host.clearRemaining <= 0) return nothing;
  return html`<span part="countdown" aria-live="off"
    >${host.i18n.message('copyClearingIn', {
      seconds: host.clearRemaining,
    })}</span
  >`;
}
/** Executes renderItemList for WarCopyButton. */
export function renderItemList(host: CopyButtonHost) {
  const entries = normalizeCopyItems(host.items ?? []);
  if (entries.length === 0) {
    return html`<div part="list-empty" role="status">
        ${host.disabledReason.trim() || host.i18n.message('copyListEmpty')}
      </div>
      <span class="visually-hidden" role="status" aria-live="polite"
        >${host.announcement}</span
      >`;
  }
  return html`<ul part="list" role="list">
      ${repeat(
        entries,
        (entry) => entry.key,
        (entry) => {
          const { item, key } = entry;
          const rowState = host.itemStates[key] ?? 'idle';
          const rowMask = getActiveMask(host, item);
          const displayVal = rowMask
            ? maskValue(getToText(item.value), rowMask)
            : item.sensitive || host.sensitive
              ? maskValue(getToText(item.value), true)
              : getToText(item.value);
          const rowDisabled = host.blocked || Boolean(item.disabled);
          const btnAriaLabel =
            item.copyLabel?.trim() ||
            host.i18n.message('copyItemLabel', { label: item.label });
          return applyRenderItemList(rowState, item, displayVal, host, rowDisabled, btnAriaLabel, entry);
        },
      )}
    </ul>
    ${renderCountdown(host)} ${host.confirmOpen ? renderPop(host, '') : nothing}
    <span class="visually-hidden" role="status" aria-live="polite"
      >${host.announcement}</span
    >`;
}
/** Applies render item list for renderItemList. */
function applyRenderItemList(rowState: string, item: WarCopyItem, displayVal: string, host: CopyButtonHost, rowDisabled: boolean, btnAriaLabel: string, entry: NormalizedCopyItem) {
  return html`<li part="item" data-state=${rowState}>
            <span part="item-label">${item.label}</span>
            <code part="item-value">${displayVal}</code>
            <button
              type="button"
              part="item-button"
              ?disabled=${host.disabled || Boolean(item.disabled)}
              aria-disabled=${String(rowDisabled)}
              aria-label=${btnAriaLabel}
              @click=${(e: MouseEvent) => host.handleItemClick(entry, e)}
            >
              ${rowState === 'success'
      ? html`<span part="icon" aria-hidden="true"
                      ><svg viewBox="0 0 24 24">
                        <path d="M5 12.5l4.5 4.5L19 7.5" /></svg
                    ></span>`
      : rowState === 'error'
        ? html`<span part="error-icon" aria-hidden="true"
                        ><svg viewBox="0 0 24 24">
                          <path d="M6 6l12 12M18 6L6 18" /></svg
                      ></span>`
        : html`<span part="copy-icon" aria-hidden="true"
                        ><svg viewBox="0 0 24 24">
                          <rect x="9" y="9" width="11" height="11" rx="2" />
                          <path d="M5 15V6a2 2 0 0 1 2-2h9" /></svg
                      ></span>`}
              ${item.hint?.trim()
      ? html`<span part="hint" aria-hidden="true"
                      >${item.hint.trim()}</span
                    >`
      : nothing}
            </button>
          </li>`;
}

/** Handles toggleDiagnostics callback for WarCopyButton. */
export function toggleDiagnostics(host: CopyButtonHost): void {
  host.diagnosticsOpen = !host.diagnosticsOpen;
}
