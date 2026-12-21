import { html, nothing, type TemplateResult } from 'lit';
import { ifDefined } from 'lit/directives/if-defined.js';
import { toPseudoLocale } from './button-group-i18n.js';
import { warButtonGroupTestHooks, type WarButtonGroupWindowResult } from './button-group-reliability.js';
import type { GroupRenderScope } from './button-group-render-scope.js';
import type { ButtonGroupHost } from './button-group-host.js';
import { handleCancelConfirm } from './button-group-tip-confirm.js';
import { openUndo } from './button-group-undo-repeat.js';
import { applyChooseSplitItem } from './button-group-options-range.js';
import { getActiveClock } from './button-group-metrics.js';
import { hasMenuContent, computeSplitItems } from './button-group-layout-state.js';
import { getTRaw, getT } from './button-group-locale-formatting.js';

/** Renders the status area of the group: summaries, guidance, loading, errors, notes and confirmation. */
export function renderGroupStatus(host: ButtonGroupHost, scope: GroupRenderScope) {
  return html`${renderGroupStatusLead(host, scope)}${renderGroupStatusTrail(host, scope)}`;
}

/** Renders the empty state, windowing, guidance and caption status nodes. */
function renderGroupStatusLead(host: ButtonGroupHost, scope: GroupRenderScope) {
  const { windowResult, isEmpty, hasCaption, guidance } = scope;
  return html`
    <div
      part="empty"
      role="status"
      dir=${ifDefined(host.bidi === 'none' ? undefined : 'auto')}
      data-bidi=${host.bidi}
      ?hidden=${!isEmpty || hasMenuContent(host)}
    ><slot name="empty" @slotchange=${host.onContent}>${getT(host, 'buttonGroupEmpty')}</slot></div>
    ${applyRenderGroupStatusOfRenderGroupStatusRest(windowResult)}
    ${applyRenderGroupStatusOfRenderGroupStatusTail(guidance)}
    ${applyRenderGroupStatusOfRenderGroupStatusHead(host)}
    ${applyRenderGroupStatusOfRenderGroupStatusEarly(host)}
    <span
      part="caption"
      id="caption"
      data-bidi=${host.bidi}
      data-testid=${ifDefined(warButtonGroupTestHooks.testId('caption'))}
      ?hidden=${!hasCaption}
      ><slot name="caption" @slotchange=${host.onContent}></slot
    ></span>
  `;
}

/** Renders the reason, undo, feedback and live-region status nodes. */
function renderGroupStatusTrail(host: ButtonGroupHost, scope: GroupRenderScope) {
  const { externalDesc, showTextAlt, textAlt, reason } = scope;
  return html`
    <span part="reason" id="reason" data-bidi=${host.bidi} ?hidden=${!reason}>${reason}</span>
    <span id="readonly-note" class="sr-only" ?hidden=${!host.readOnly}
      >${getTRaw(host, 'readOnly')}</span
    >
    <span id="locale-status" class="sr-only" role="status" aria-live="off"
      ></span
    >
    ${applyRenderGroupStatusOfRenderGroupStatusLate(host)}
    ${applyRenderGroupStatus(host)}
    <div
      part="undo"
      role="status"
      aria-live="off"
      ?data-empty=${!host.undoing}
      @mouseenter=${() => getActiveClock(host).clearTimeout(host.undoTimer)}
      @focusin=${() => getActiveClock(host).clearTimeout(host.undoTimer)}
      @mouseleave=${() => host.undoing && openUndo(host)}
      @focusout=${() => host.undoing && openUndo(host)}
      @keydown=${host.onUndoKey}
    >
      ${applyRenderGroupStatusOfRenderGroupStatusMain(host)}
    </div>
    <span
      part="feedback"
      role="status"
      aria-live="off"
      data-testid=${ifDefined(warButtonGroupTestHooks.testId('feedback'))}
      ?data-empty=${!host.feedback}
      >${host.feedback}</span
    >
    <span id="host-description" class="sr-only" ?hidden=${!externalDesc}>${externalDesc}</span>
    ${applyRenderGroupStatusOfRenderGroupStatusCore(showTextAlt, host, textAlt)}
    <span part="live-region" role="status" aria-live="polite" aria-atomic="true"
      >${host.liveMessage}</span
    >
    ${applyRenderGroupStatusForRenderGroupStatus(host)}
  `;
}

/** Applies render group status of render group status core for renderGroupStatus. */
function applyRenderGroupStatusOfRenderGroupStatusCore(showTextAlt: boolean, host: ButtonGroupHost, textAlt: string): TemplateResult | typeof nothing {
  return showTextAlt
    ? html`<div
          part="text-alternative"
          id="text-alternative"
          ?data-sr-only=${host.textAlternative === 'sr-only'}
        >
          ${textAlt}
        </div>`
    : nothing;
}

/** Applies render group status of render group status head for renderGroupStatus. */
function applyRenderGroupStatusOfRenderGroupStatusHead(host: ButtonGroupHost): TemplateResult | typeof nothing {
  return host.loadingFeature
    ? html`<span
          part="feature-placeholder"
          role="status"
          aria-live="polite"
          data-testid=${ifDefined(warButtonGroupTestHooks.testId('featurePlaceholder'))}
          >Loading ${host.loadingFeature}…</span
        >`
    : nothing;
}

/** Applies render group status of render group status tail for renderGroupStatus. */
function applyRenderGroupStatusOfRenderGroupStatusTail(guidance: string): TemplateResult | typeof nothing {
  return guidance
    ? html`<span
          part="state-message"
          role="status"
          aria-live="polite"
          data-testid=${ifDefined(warButtonGroupTestHooks.testId('stateMessage'))}
          >${guidance}</span
        >`
    : nothing;
}

/** Applies render group status of render group status rest for renderGroupStatus. */
function applyRenderGroupStatusOfRenderGroupStatusRest(windowResult: WarButtonGroupWindowResult<HTMLElement>): TemplateResult | typeof nothing {
  return windowResult.summarised
    ? html`<span
          part="summary"
          role="status"
          data-summarised
          data-testid=${ifDefined(warButtonGroupTestHooks.testId('summary'))}
          >${windowResult.summaryText}</span
        >`
    : nothing;
}

/** Applies render group status of render group status main for renderGroupStatus. */
function applyRenderGroupStatusOfRenderGroupStatusMain(host: ButtonGroupHost): TemplateResult | typeof nothing {
  return host.undoing
    ? html`<span>${host.undoing.message}</span
            ><button
              class="confirm-action"
              part="undo-button button"
              type="button"
              @click=${host.onUndo}
            >
              ${getT(host, 'undoAction')}
            </button>`
    : nothing;
}

/** Applies render group status of render group status late for renderGroupStatus. */
function applyRenderGroupStatusOfRenderGroupStatusLate(host: ButtonGroupHost): TemplateResult | typeof nothing {
  return host.partsReady
    ? html`<span
          part="tooltip"
          id="tooltip"
          role="tooltip"
          data-testid=${ifDefined(warButtonGroupTestHooks.testId('tooltip'))}
          ?hidden=${!host.tip}
          @pointerleave=${host.onTipLeave}
          ><slot name="tooltip" @slotchange=${host.onContent}>${host.tip?.text ?? ''}</slot></span
        >`
    : nothing;
}

/** Applies render group status of render group status early for renderGroupStatus. */
function applyRenderGroupStatusOfRenderGroupStatusEarly(host: ButtonGroupHost): TemplateResult | typeof nothing {
  return host.errorInfo
    ? html`<div
          part="error"
          role="alert"
          data-testid=${ifDefined(warButtonGroupTestHooks.testId('error'))}
        >
          <span>${host.errorInfo.message}</span>
          <button
            class="confirm-action"
            part="retry"
            type="button"
            data-testid=${ifDefined(warButtonGroupTestHooks.testId('retry'))}
            @click=${() => host.retry()}
          >
            Retry
          </button>
        </div>`
    : nothing;
}

/** Applies render group status for render group status for renderGroupStatus. */
function applyRenderGroupStatusForRenderGroupStatus(host: ButtonGroupHost): TemplateResult | typeof nothing {
  return host.partsReady
    ? html`<div
            part="panel"
            id="panel-overflow"
            data-kind="overflow"
            role="menu"
            aria-label=${host.overflowLabel?.trim() || getTRaw(host, 'moreActions')}
            ?hidden=${host.openMenu !== 'overflow'}
          >
            ${applyButtons(host)}
          </div>
          <div
            part="panel"
            id="panel-menu"
            data-kind="menu"
            role=${ifDefined(computeSplitItems(host).length > 0 ? 'menu' : undefined)}
            aria-label=${ifDefined(
      computeSplitItems(host).length > 0
        ? host.menuLabel?.trim() || getTRaw(host, 'moreActions')
        : undefined
    )}
            ?hidden=${host.openMenu !== 'menu'}
          >
            ${computeSplitItems(host).map(
      (item) => html`<button
                class="item"
                role="menuitem"
                type="button"
                tabindex="-1"
                aria-disabled=${String(Boolean(item.disabled))}
                @click=${() => applyChooseSplitItem(host, item)}
              >
                ${item.label}
              </button>`
    )}
            <slot name="menu" @slotchange=${host.onMenuSlot}></slot>
          </div>`
    : nothing;
}

/** Applies buttons for renderGroupStatus. */
function applyButtons(host: ButtonGroupHost): TemplateResult[] {
  return host.buttons()
    .filter((button) => host.overflowed.has(button))
    .map(
      (button, index, list) => html`<button
                  class="item"
                  part="menu-item button"
                  role="menuitem"
                  type="button"
                  tabindex="-1"
                  aria-posinset=${String(index + 1)}
                  aria-setsize=${String(list.length)}
                  dir=${ifDefined(host.bidi === 'none' ? undefined : 'auto')}
                  data-bidi=${host.bidi}
                  aria-disabled=${String(
        button.hasAttribute('disabled') ||
        button.hasAttribute('soft-disabled') ||
        button.hasAttribute('loading')
      )}
                  @click=${() => host.activate(button)}
                >
                  ${host.pseudoLocale ? toPseudoLocale(host.text(button)) : host.text(button)}
                </button>`
    );
}

/** Applies render group status for renderGroupStatus. */
function applyRenderGroupStatus(host: ButtonGroupHost): TemplateResult | typeof nothing {
  return host.confirming
    ? html`<div
          part="confirm"
          role="alertdialog"
          aria-labelledby="confirm-message"
          data-mode=${host.confirmMode}
          @keydown=${host.onConfirmKey}
        >
          <span id="confirm-message">${host.confirming.message}</span>
          <button
            class="confirm-action"
            part="confirm-accept button"
            type="button"
            data-primary
            @click=${host.onAccept}
          >
            ${host.confirming.accept}
          </button>
          <button
            class="confirm-action"
            part="confirm-cancel button"
            type="button"
            data-cancel
            @click=${() => handleCancelConfirm(host)}
          >
            ${getT(host, 'confirmNo')}
          </button>
        </div>`
    : nothing;
}
