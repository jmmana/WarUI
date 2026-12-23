import { isNeutralUntouchedState, isPendingStatus } from './slider-option-getters.js';
import { getEffectiveForcedColors, getEffectiveReducedMotion } from './slider-modes.js';
import { getEffectivePopoverPlacement } from './slider-scale-getters.js';
import { getEffectiveWritingMode, getEffectiveBidi } from './slider-locale-props.js';
import { html, nothing } from 'lit';
import type { TemplateResult } from 'lit';
import type { SliderHost } from './slider-host.js';

import { computeCoreRenderContext } from './slider-render-context.js';
import { computeDataAndAriaContext } from './slider-render-data.js';
import { renderAdornments } from './slider-render-adornments.js';
import { renderThumbAndOverlays } from './slider-render-thumb.js';
import { renderTrackSection } from './slider-render-track.js';
import { renderArcSection } from './slider-render-arc.js';
import { renderHeaderAndControl } from './slider-render-header.js';
import { renderModeControls } from './slider-render-controls.js';
import { renderStatusPanels } from './slider-render-status.js';
import { renderFooterPanels } from './slider-render-footer.js';
import { resolvePortalContainer } from './slider-optional-calls.js';
import { isPseudoActive } from './slider-messages.js';
import { getTestId, getEffectiveAnimate } from './slider-reliability-ops.js';

/** Renders the complete `<war-slider>` shadow DOM template. */
export function renderSlider(host: SliderHost) {
  const context = computeSliderRenderContext(host);
  const sliderBody = renderSliderBody(host, context);

  if (host.floating) {
    return renderFloatingPopover(host, context, sliderBody);
  }

  host.lastPortalPopoverTemplate = nothing;
  return sliderBody;
}

/** Renders the base element with the header, control, status and footer sections. */
function renderSliderBody(host: SliderHost, context: ReturnType<typeof computeSliderRenderContext>) {
  const { core, data, headerNode, primaryControl, adornments, overlays, track, arc, printSummaryText } = context;
  const { sizeTier, direction, orientation, scale, size, density, variant, labelPos, shape, resolvedTheme, paletteAttr, compact } = core;
  const { isInvalidState, activeWarnings, isBusyState, readoutPos, readoutNode } = data;
  const sliderBody = html`
    <div
      class="base" part="base" data-testid=${getTestId(host, 'base')}
      data-animate=${getEffectiveAnimate(host) ? 'true' : 'false'} data-size-tier=${sizeTier}
      data-lazy-parts=${host.lazyParts ? host.isVisibleInViewport ? 'hydrated' : 'pending' : nothing}
      ?data-paused=${host.paused} ?data-error-state=${host.errorState || host.boundaryErrorState !== null}
      dir=${direction} data-dir=${direction} data-bidi=${getEffectiveBidi(host)}
      data-writing-mode=${getEffectiveWritingMode(host)}
      ?data-has-line-height=${host.lineHeight !== null && host.lineHeight !== undefined && String(host.lineHeight).trim() !== ''}
      data-pseudo-locale=${isPseudoActive(host) ? String(host.pseudoLocale) : nothing}
      data-orientation=${orientation} data-scale=${scale} data-size=${size} data-density=${density}
      data-variant=${variant} data-label-position=${labelPos} data-shape=${shape}
      data-theme=${resolvedTheme} data-palette=${paletteAttr} ?data-reverse=${host.reverse}
      ?data-disabled=${host.disabled} ?data-readonly=${host.readOnly} ?data-loading=${host.loading}
      ?data-print=${host.print} ?data-responsive=${host.responsive} ?data-compact=${compact}
      ?data-dragging=${host.isDragging} ?data-hover=${host.isHovering} ?data-pressed=${host.isPressed}
      ?data-focused=${host.isFocused} ?data-jumping=${host.isJumping} ?data-holding=${host.isHolding}
      data-step-mode=${host.activeStepMode} ?data-invalid=${isInvalidState}
      ?data-warning=${activeWarnings.length > 0} ?data-busy=${isBusyState} ?data-muted=${host.muted}
      ?data-pending=${isPendingStatus(host)} ?data-untouched=${isNeutralUntouchedState(host)}
      ?data-hydrated=${host.isHydrated} ?data-reduced-motion=${getEffectiveReducedMotion(host)}
      data-motion=${host.motion} ?data-forced-colors=${getEffectiveForcedColors(host)}
      data-forced-colors-mode=${host.forcedColors} data-touch-targets=${host.touchTargets}
      aria-busy=${isBusyState ? 'true' : nothing}
    >
      ${labelPos !== 'bottom' ? headerNode : nothing}

      ${renderEffectPreview(host, context)}

      ${readoutPos === 'top' ? readoutNode : nothing}

      ${primaryControl}

      ${readoutPos === 'bottom' ? readoutNode : nothing}
        ${renderModeControls(host, { core, data, adornments, overlays, track, arc, headerNode })}
        ${renderStatusPanels(host, core, data)}
        ${renderFooterPanels(host, core, data, printSummaryText)}
  `;
  return sliderBody;
}

/** Renders the effect preview box shown for a preview effect. */
function renderEffectPreview(host: SliderHost, context: ReturnType<typeof computeSliderRenderContext>) {
  const { data, core } = context;
  const { previewEffect, previewEffectCss } = data;
  const { formatted } = core;
  return previewEffect && previewEffectCss
        ? html`<div
            class="effect-preview"
            part="effect-preview"
          >
            <span
              >${previewEffect.label ||
              host.getMessage('sliderPreviewEffect', {
                effect: previewEffect.mode,
              })}</span
            >
            <span>${formatted}</span>
          </div>`
        : nothing;
}

/** Renders the popover trigger and panel that wrap the slider when it floats. */
function renderFloatingPopover(host: SliderHost, context: ReturnType<typeof computeSliderRenderContext>, sliderBody: TemplateResult) {
  const { core } = context;
  const { accessibleName, formatted, direction } = core;
  const triggerText =
      host.popoverLabel || `${accessibleName}: ${formatted}`;
    const placement = getEffectivePopoverPlacement(host);
    const portalTarget = host.popoverOpen ? resolvePortalContainer(host) : null;
    const buildPopoverPanel = createPopoverPanelBuilder(host, context, placement, sliderBody);

    host.lastPortalPopoverTemplate =
      host.popoverOpen && portalTarget ? buildPopoverPanel(true) : nothing;

    return html`
      <div
        class="popover-root"
        dir=${direction}
        @keydown=${(e: KeyboardEvent) => host.feature<typeof import('./features/floating.js')>('floating')?.handlePopoverKeyDown(host, e)}
      >
        <button
          type="button"
          class="popover-trigger"
          part="popover-trigger"
          aria-haspopup="dialog"
          aria-expanded=${host.popoverOpen ? 'true' : 'false'}
          aria-controls=${host.popoverId}
          aria-label=${host.popoverLabel ||
          host.getMessage('sliderPopoverOpen', { label: accessibleName })}
          ?disabled=${host.disabled}
          @click=${() => host.feature<typeof import('./features/floating.js')>('floating')?.togglePopoverPanel(host)}
        >
          ${triggerText}
        </button>
        ${host.popoverOpen && !portalTarget ? buildPopoverPanel(false) : nothing}
      </div>
    `;
}

/** Creates the builder of the popover panel, inline or portaled. */
function createPopoverPanelBuilder(host: SliderHost, context: ReturnType<typeof computeSliderRenderContext>, placement: "bottom" | "top" | "start" | "end", sliderBody: TemplateResult) {
  const { core } = context;
  const { accessibleName, direction } = core;
  return (isPortal: boolean) => html`<div
      class="popover-panel"
      part="popover-panel"
      id=${host.popoverId}
      role="dialog"
      aria-modal="false"
      aria-label=${accessibleName}
      data-placement=${placement}
      ?data-portal=${isPortal}
      dir=${direction}
      @keydown=${(e: KeyboardEvent) => host.feature<typeof import('./features/floating.js')>('floating')?.handlePopoverKeyDown(host, e)}
    >
      ${sliderBody}
      <div class="popover-actions">
        <button
          type="button"
          class="popover-btn"
          part="popover-close"
          @click=${() => host.closePopover(true)}
        >
          ${host.getMessage('sliderPopoverClose')}
        </button>
        <button
          type="button"
          class="popover-btn"
          part="popover-apply"
          data-primary
          @click=${() => host.feature<typeof import('./features/floating.js')>('floating')?.handlePopoverApply(host)}
        >
          ${host.getMessage('sliderPopoverApply')}
        </button>
      </div>
    </div>`;
}

/** Computes every section context and node the slider template is assembled from. */
function computeSliderRenderContext(host: SliderHost) {
  const core = computeCoreRenderContext(host);
  const data = computeDataAndAriaContext(host, core);
  const adornments = renderAdornments(host, core, data);
  const overlays = renderThumbAndOverlays(host, core, data);
  const track = renderTrackSection(host, core, adornments, overlays);
  const arc = renderArcSection(host, core, data);
  const { headerNode, primaryControl, printSummaryText } = renderHeaderAndControl(
    host,
    core,
    data,
    track,
    arc,
  );
  return { core, data, adornments, overlays, track, arc, headerNode, primaryControl, printSummaryText };
}
