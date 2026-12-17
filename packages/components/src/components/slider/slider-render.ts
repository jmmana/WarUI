import { html, nothing, render } from 'lit';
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
import { resolvePortalContainer } from './slider-portal.js';
import {
  togglePopoverPanel,
  handlePopoverApply,
  handlePopoverKeyDown,
} from './slider-popover.js';
import { isPseudoActive } from './slider-messages.js';
import { getTestId } from './slider-reliability-ops.js';
import type { WarSliderPreviewEffect } from './slider-model.js';

/** Renders the complete `<war-slider>` shadow DOM template. */
export function renderSlider(host: SliderHost) {
  const core = computeCoreRenderContext(host);
  const data = computeDataAndAriaContext(host, core);
  const adornments = renderAdornments(host, core, data);
  const overlays = renderThumbAndOverlays(host, core, data);
  const track = renderTrackSection(host, core, adornments, overlays);
  const arc = renderArcSection(host, core, data);
  const { headerNode, primaryControl, printSummaryText } =
    renderHeaderAndControl(host, core, data, track, arc);
  const {
    direction,
    orientation,
    scale,
    size,
    density,
    variant,
    labelPos,
    shape,
    compact,
    resolvedTheme,
    paletteAttr,
    sizeTier,
    formatted,
    accessibleName,
  } = core;
  const {
    previewEffect,
    previewEffectCss,
    readoutPos,
    readoutNode,
    isBusyState,
    isInvalidState,
    activeWarnings,
  } = data;

  const sliderBody = html`
    <div
      class="base"
      part="base"
      data-testid=${getTestId(host, 'base')}
      data-animate=${host.effectiveAnimate ? 'true' : 'false'}
      data-size-tier=${sizeTier}
      data-lazy-parts=${
        host.lazyParts
          ? host.isVisibleInViewport
            ? 'hydrated'
            : 'pending'
          : nothing
      }
      ?data-paused=${host.paused}
      ?data-error-state=${host.errorState || host.boundaryErrorState !== null}
      dir=${direction}
      data-dir=${direction}
      data-bidi=${host.effectiveBidi}
      data-writing-mode=${host.effectiveWritingMode}
      ?data-has-line-height=${
        host.lineHeight !== null &&
        host.lineHeight !== undefined &&
        String(host.lineHeight).trim() !== ''
      }
      data-pseudo-locale=${
        isPseudoActive(host) ? String(host.pseudoLocale) : nothing
      }
      data-orientation=${orientation}
      data-scale=${scale}
      data-size=${size}
      data-density=${density}
      data-variant=${variant}
      data-label-position=${labelPos}
      data-shape=${shape}
      data-theme=${resolvedTheme}
      data-palette=${paletteAttr}
      ?data-reverse=${host.reverse}
      ?data-disabled=${host.disabled}
      ?data-readonly=${host.readOnly}
      ?data-loading=${host.loading}
      ?data-print=${host.print}
      ?data-responsive=${host.responsive}
      ?data-compact=${compact}
      ?data-dragging=${host.isDragging}
      ?data-hover=${host.isHovering}
      ?data-pressed=${host.isPressed}
      ?data-focused=${host.isFocused}
      ?data-jumping=${host.isJumping}
      ?data-holding=${host.isHolding}
      data-step-mode=${host.activeStepMode}
      ?data-invalid=${isInvalidState}
      ?data-warning=${activeWarnings.length > 0}
      ?data-busy=${isBusyState}
      ?data-muted=${host.muted}
      ?data-pending=${host.isPendingState}
      ?data-untouched=${host.isNeutralUntouched}
      ?data-hydrated=${host.isHydrated}
      ?data-reduced-motion=${host.effectiveReducedMotion}
      data-motion=${host.motion}
      ?data-forced-colors=${host.effectiveForcedColors}
      data-forced-colors-mode=${host.forcedColors}
      data-touch-targets=${host.touchTargets}
      aria-busy=${isBusyState ? 'true' : nothing}
    >
      ${labelPos !== 'bottom' ? headerNode : nothing}
      ${renderSliderPart2(previewEffect, previewEffectCss, host, formatted)}
      ${readoutPos === 'top' ? readoutNode : nothing} ${primaryControl}
      ${readoutPos === 'bottom' ? readoutNode : nothing}
      ${renderModeControls(host, core, data, adornments, overlays, track, arc, headerNode)}
      ${renderStatusPanels(host, core, data)}
      ${renderFooterPanels(host, core, data, printSummaryText)}
    </div>
  `;

  if (host.floating) {
    const { portalTarget, buildPopoverPanel, triggerText } = renderSliderPart1(
      host,
      accessibleName,
      formatted,
      direction,
      sliderBody,
    );

    host.lastPortalPopoverTemplate =
      host.popoverOpen && portalTarget ? buildPopoverPanel(true) : nothing;

    return html`
      <div
        class="popover-root"
        dir=${direction}
        @keydown=${(e: KeyboardEvent) => handlePopoverKeyDown(host, e)}
      >
        <button
          type="button"
          class="popover-trigger"
          part="popover-trigger"
          aria-haspopup="dialog"
          aria-expanded=${host.popoverOpen ? 'true' : 'false'}
          aria-controls=${host.popoverId}
          aria-label=${
            host.popoverLabel ||
            host.getMessage('sliderPopoverOpen', { label: accessibleName })
          }
          ?disabled=${host.disabled}
          @click=${() => togglePopoverPanel(host)}
        >
          ${triggerText}
        </button>
        ${host.popoverOpen && !portalTarget ? buildPopoverPanel(false) : nothing}
      </div>
    `;
  }

  host.lastPortalPopoverTemplate = nothing;
  return sliderBody;
}

/** Runs part 2 of renderSlider, split out to keep each function short. */
function renderSliderPart2(
  previewEffect: WarSliderPreviewEffect | null,
  previewEffectCss: { filter: string; opacity: string } | null,
  host: SliderHost,
  formatted: string,
): any {
  return previewEffect && previewEffectCss
    ? html`<div class="effect-preview" part="effect-preview">
        <span
          >${
            previewEffect.label ||
            host.getMessage('sliderPreviewEffect', {
              effect: previewEffect.mode,
            })
          }</span
        >
        <span>${formatted}</span>
      </div>`
    : nothing;
}

/** Runs part 1 of renderSlider, split out to keep each function short. */
function renderSliderPart1(
  host: SliderHost,
  accessibleName: string,
  formatted: string,
  direction: 'ltr' | 'rtl',
  sliderBody: any,
) {
  const triggerText = host.popoverLabel || `${accessibleName}: ${formatted}`;
  const placement = host.effectivePopoverPlacement;
  const portalTarget = host.popoverOpen ? resolvePortalContainer(host) : null;
  const buildPopoverPanel = (isPortal: boolean) =>
    html`<div
      class="popover-panel"
      part="popover-panel"
      id=${host.popoverId}
      role="dialog"
      aria-modal="false"
      aria-label=${accessibleName}
      data-placement=${placement}
      ?data-portal=${isPortal}
      dir=${direction}
      @keydown=${(e: KeyboardEvent) => handlePopoverKeyDown(host, e)}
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
          @click=${() => handlePopoverApply(host)}
        >
          ${host.getMessage('sliderPopoverApply')}
        </button>
      </div>
    </div>`;
  return { portalTarget, buildPopoverPanel, triggerText };
}
