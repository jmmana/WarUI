import { html, nothing } from 'lit';
import type { PropertyValues } from 'lit';
import { applyBinding, applyBindingDetach } from './tooltip-binding.js';
import { syncTargetObserver } from './tooltip-chart-binding.js';
import { positioningProperties } from './tooltip-constants.js';
import { syncContentPresentation } from './tooltip-content-presentation.js';
import { syncDelegation, syncNativeTitle } from './tooltip-delegation.js';
import type { TooltipHost } from './tooltip-host.js';
import { getTooltipInternals } from './tooltip-internals.js';
import { apply, applyOpenRequest } from './tooltip-opening.js';
import { isTruncationRequired, syncPositioning, isTruncated } from './tooltip-positioning-state.js';
import { emitLocaleAnnouncement, syncProvider } from './tooltip-provider.js';
import { syncText } from './tooltip-text-sync.js';
import type { WarTooltip } from './war-tooltip.js';

/** Renders the visually hidden text alternative of the trigger. @exception default-path */
function renderTextAlternative(host: TooltipHost) {
  return html`
    <span
      part="text-alternative"
      data-mode=${host.textAlternative}
      ?hidden=${
        host.textAlternative !== 'visible' &&
        host.textAlternative !== 'assistive'
      }
    ></span>
`;
}

/** Renders the help button of the field pattern. @exception default-path */
function renderFieldHelp(host: TooltipHost) {
  const internals = getTooltipInternals(host);
  return (
      host.pattern === 'field'
        ? html`<button
            part="field-help"
            type="button"
            aria-label=${host.localize.message('tooltipFieldHelp')}
            aria-expanded=${String(internals.visible)}
            @focus=${() => applyOpenRequest(host, true, 'focus')}
            @click=${() => applyOpenRequest(host, true, 'click')}
            @blur=${internals.fieldBlur}
          >
            ?
          </button>`
        : nothing
  );
}

/** Renders the status line of the feedback pattern. @exception default-path */
function renderFeedback(host: TooltipHost) {
  const internals = getTooltipInternals(host);
  return (
      host.pattern === 'feedback'
        ? html`<span data-tooltip-feedback role="status" aria-live="polite"
            >${internals.feedback}</span
          >`
        : nothing
  );
}

/** Renders the placement readout shown in debug mode. @exception default-path */
function renderDebug(host: TooltipHost) {
  const internals = getTooltipInternals(host);
  return (
      host.debug
        ? html`<span part="debug"
            >${
              internals.positionDetail
                ? `${internals.positionDetail.placement} · ${internals.positionDetail.middleware.join(', ')}`
                : host.localize.message('tooltipDebugInactive')
            }</span
          >`
        : nothing
  );
}

/** Renders the header, content, status and actions inside the bubble. @exception default-path */
function renderBubbleBody(host: TooltipHost, heavy: boolean) {
  const internals = getTooltipInternals(host);
  return html`
      <span part="header" data-custom-header hidden
        ><slot name="header" @slotchange=${internals.onSlotChange}></slot></span
      ><span data-header part="header" hidden
        ><span part="icon" data-icon-wrap aria-hidden="true"
          ><slot name="icon" @slotchange=${internals.onSlotChange}
            ><span data-icon></span></slot></span
        ><strong part="title" data-title></strong
        ><kbd data-shortcut part="shortcut"></kbd></span
      >${heavy ? nothing : html`<img data-image part="image" hidden />`}<span
        data-content
        part="content"
        data-clamped="false"
        ><slot name="content" @slotchange=${internals.onSlotChange}></slot
        ><span data-text></span><span data-async></span></span
      ><span part="empty" data-empty hidden
        ><slot name="empty" @slotchange=${internals.onSlotChange}></slot></span
      >${
        heavy
          ? nothing
          : html`<span part="skeleton" aria-hidden="true" hidden
              ><span></span><span></span
            ></span>`
      }<span
        data-state
        part="status"
        role="status"
        aria-live="polite"
        hidden
      ></span
      ><span data-error part="error" role="alert" hidden></span>${
        heavy
          ? nothing
          : html`<button
              type="button"
              data-more
              part="more"
              hidden
              aria-expanded="false"
              @click=${internals.toggleExpanded}
            ></button>`
      }<span data-actions part="actions"
        ><slot name="actions" @slotchange=${internals.onSlotChange}></slot></span
      ><span part="arrow" aria-hidden="true" hidden></span>
`;
}

/** Renders the slot that holds the print hints. @exception default-path */
function renderPrintHints(host: TooltipHost, heavy: boolean) {
  return (
      heavy
        ? nothing
        : html`<div part="print-hints" data-print=${host.print}>
            <slot name="print"></slot>
          </div>`
  );
}

/** Executes render for WarTooltip. @exception default-path */
export function render(host: TooltipHost) {
  const internals = getTooltipInternals(host);
  const heavy = host.lazyParts && !internals.rel.materialised;
  const lines = Math.max(1, Math.min(20, Math.floor(host.lines || 1)));
  return html`<span
      part="trigger"
      data-ellipsis=${host.pattern === 'ellipsis' ? (lines > 1 ? 'multiple' : '') : nothing}
      ><slot @slotchange=${internals.onSlotChange}></slot
    ></span>
    ${renderTextAlternative(host)}
    ${
      renderFieldHelp(host)
    }
    ${
      renderFeedback(host)
    }
    ${
        renderDebug(host)
    }
    <span data-locale-status role="status" aria-live="polite"></span>
    <div
      part="tooltip bubble"
      role="tooltip"
      hidden
      tabindex="-1"
      data-type="${host.type || 'default'}"
      data-interactive="${host.interactive ? 'true' : 'false'}"
      @pointerenter=${internals.enterTip}
      @pointerleave=${internals.leaveTip}
      @pointercancel=${internals.leaveTip}
      @click=${internals.onActionClick}
      @keydown=${internals.onPanelKeydown}
    >
      ${renderBubbleBody(host, heavy)}
    </div>
    ${
      renderPrintHints(host, heavy)
    }
    <span data-tooltip-measure aria-hidden="true"></span>
    <span
      part="announcer"
      role="status"
      aria-live="polite"
      aria-atomic="true"
    ></span>`;
}

/** Executes updated for WarTooltip. @exception default-path */
export function updated(host: TooltipHost, changes: PropertyValues<WarTooltip>): void {
  const internals = getTooltipInternals(host);
  if (changes.has('provider')) syncProvider(host);
  if (changes.has('pattern')) {
    if (changes.get('pattern') === 'feedback') applyBindingDetach(host);
    internals.binding?.abort();
    internals.binding = undefined;
    if (host.pattern !== 'chart') internals.chartPoint = undefined;
  }
  syncDelegation(host);
  internals.skeleton.sync(host.skeleton, host.loading, host.skeletonMinDuration);
  applyBinding(host);
  if (changes.has('progressive')) syncNativeTitle(host);
  if (
    changes.has('target') ||
    changes.has('anchor') ||
    changes.has('delegate') ||
    !internals.targetObserver
  )
    syncTargetObserver(host);
  syncText(host);
  syncContentPresentation(host);
  internals.theme.syncPanel();
  internals.theme.syncStates();
  emitLocaleAnnouncement(host);
  if (internals.open && !internals.visible) apply(host, true, 'property');
  else if (
    internals.visible &&
    positioningProperties.some((key) => changes.has(key))
  )
    syncPositioning(host);
  if (internals.visible && isTruncationRequired(host) && !isTruncated(host))
    applyOpenRequest(host, false, 'truncation');
  internals.rel.noteContent(internals.text);
  internals.rel.synced();
  internals.rel.endRender();
}
