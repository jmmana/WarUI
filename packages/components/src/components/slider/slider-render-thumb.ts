import { getNormalizedBuffered, getNormalizedChapters, isPendingStatus } from './slider-option-getters.js';
import { html, nothing } from 'lit';
import { findActiveChapter, formatMediaTime, scaledValueToPercent, type WarSliderCompareConfig, type WarSliderChapter } from './slider-model.js';
import type { SliderHost } from './slider-host.js';

import type { CoreRenderContext } from './slider-render-context.js';
import type { DataAndAriaContext } from './slider-render-data.js';
import { handleThumbFocus, handleThumbBlur } from './slider-thumb-focus.js';
import { handleThumbKeyUp } from './slider-keyboard-release.js';
import { handleThumbKeyDown } from './slider-keyboard.js';
import { getTestId } from './slider-reliability-ops.js';
import { handleSlotChange } from './slider-shadow-dom.js';

/** Renders the interactive slider thumb and computes track overlay metadata. */
export function renderThumbAndOverlays(host: SliderHost, core: CoreRenderContext, data: DataAndAriaContext) {
  const bufferedRanges = getNormalizedBuffered(host);
  const chapters = getNormalizedChapters(host);
  const bubbleDisplay = renderBubbleDisplay(host, chapters, core);

  const { showPendingMarker, pendingMarkerLeft } = computePendingMarker(host, core);

  const { isCompare, compareCfg, compareDividerPos, compareAfterClip, compareBeforeAlt, compareAfterAlt, compareBeforeLabel, compareAfterLabel } = computeCompareOverlay(host, core);

  const thumbElementNode = renderThumbElement(host, core, data, bubbleDisplay);
  return {
    bufferedRanges, chapters, showPendingMarker, pendingMarkerLeft,
    isCompare, compareCfg, compareDividerPos, compareAfterClip,
    compareBeforeAlt, compareAfterAlt, compareBeforeLabel, compareAfterLabel,
    thumbElementNode,
  };
}

/** Renders the tooltip content, including the scrub preview when seeking. */
function renderBubbleDisplay(host: SliderHost, chapters: WarSliderChapter[], core: CoreRenderContext) {
  const { tooltipText } = core;
  const scrubRaw =
    host.seek && host.scrubHoverRaw !== null && !host.isDragging
      ? host.scrubHoverRaw
      : host.internalRaw;
  const activeChapter = host.seek
    ? findActiveChapter(scrubRaw, chapters)
    : null;
  const bubbleDisplay =
    host.seek && (host.isHovering || host.isDragging)
      ? html`${activeChapter?.thumbnail
            ? html`<img
                class="scrub-thumb"
                src=${activeChapter.thumbnail}
                alt=""
              />`
            : nothing}${formatMediaTime(scrubRaw)}${activeChapter?.label
            ? html` · ${activeChapter.label}`
            : nothing}`
      : host.renderBidi(
          tooltipText,
          host.formatVisualText(tooltipText, { translated: true }),
        );
  return bubbleDisplay;
}

/** Computes whether the pending marker shows and where. */
function computePendingMarker(host: SliderHost, core: CoreRenderContext) {
  const { min, max, scale, reversed } = core;
  const showPendingMarker =
    isPendingStatus(host) &&
    host.confirmedRaw !== null &&
    Math.abs(host.confirmedRaw - host.internalRaw) > 1e-6;
  const confirmedMarkerPct = showPendingMarker
    ? scaledValueToPercent(
        host.confirmedRaw!,
        min,
        max,
        scale,
        host.scaleExponent,
        host.scaleFn,
      )
    : 0;
  const pendingMarkerLeft = showPendingMarker
    ? `${reversed ? 100 - confirmedMarkerPct : confirmedMarkerPct}%`
    : '';
  return { showPendingMarker, pendingMarkerLeft };
}

/** Computes the compare configuration, divider position and labels. */
function computeCompareOverlay(host: SliderHost, core: CoreRenderContext) {
  const { reversed, pct } = core;
  const isCompare = Boolean(host.compareImages);
  const compareCfg: WarSliderCompareConfig =
    typeof host.compareImages === 'object' && host.compareImages !== null
      ? host.compareImages
      : {};
  const compareDividerPos = reversed ? 100 - pct : pct;
  const compareAfterClip = reversed
    ? `inset(0 ${100 - compareDividerPos}% 0 0)`
    : `inset(0 0 0 ${compareDividerPos}%)`;
  const compareBeforeAlt =
    compareCfg.beforeAlt ||
    compareCfg.beforeLabel ||
    host.getMessage('sliderCompareBefore');
  const compareAfterAlt =
    compareCfg.afterAlt ||
    compareCfg.afterLabel ||
    host.getMessage('sliderCompareAfter');
  const compareBeforeLabel =
    compareCfg.beforeLabel ?? host.getMessage('sliderCompareBefore');
  const compareAfterLabel =
    compareCfg.afterLabel ?? host.getMessage('sliderCompareAfter');
  return { isCompare, compareCfg, compareDividerPos, compareAfterClip, compareBeforeAlt, compareAfterAlt, compareBeforeLabel, compareAfterLabel };
}

/** Renders the slider thumb with its ARIA attributes and tooltip bubble. */
function renderThumbElement(host: SliderHost, core: CoreRenderContext, data: DataAndAriaContext, bubbleDisplay: ReturnType<typeof renderBubbleDisplay>) {
  const { thumbShape, thumbHasContent, accessibleName, thumbLabelledBy, min, max, spoken, orientation, thumbPosinset, thumbSetsize, keyShortcuts, thumbInner } = core;
  const { describedBy, isInvalidState, isBusyState } = data;
  const thumbElementNode = html`<div
    class="thumb"
    part="thumb"
    data-testid=${getTestId(host, 'thumb')}
    role="slider"
    data-shape=${thumbShape}
    ?data-has-content=${thumbHasContent}
    tabindex=${host.disabled || host.print ? -1 : 0}
    aria-label=${host.ariaLabelledby ? nothing : accessibleName}
    aria-labelledby=${thumbLabelledBy}
    aria-describedby=${describedBy}
    aria-valuemin=${min}
    aria-valuemax=${max}
    aria-valuenow=${host.internalRaw}
    aria-valuetext=${spoken}
    aria-orientation=${orientation}
    aria-disabled=${host.disabled ? 'true' : nothing}
    aria-readonly=${host.readOnly ? 'true' : nothing}
    aria-required=${host.required ? 'true' : nothing}
    aria-invalid=${isInvalidState ? 'true' : nothing}
    aria-busy=${isBusyState ? 'true' : nothing}
    aria-posinset=${thumbPosinset}
    aria-setsize=${thumbSetsize}
    aria-keyshortcuts=${keyShortcuts || nothing}
    @focus=${() => handleThumbFocus(host)}
    @blur=${() => handleThumbBlur(host)}
    @keydown=${(e: KeyboardEvent) => handleThumbKeyDown(host, e)}
    @keyup=${(e: KeyboardEvent) => handleThumbKeyUp(host, e)}
  >
    ${thumbInner.node}
    ${renderThumbBubble(host, core, bubbleDisplay)}
  </div>`;
  return thumbElementNode;
}

/** Renders the tooltip bubble attached to the thumb. */
function renderThumbBubble(host: SliderHost, core: CoreRenderContext, bubbleDisplay: ReturnType<typeof renderBubbleDisplay>) {
  const { showBubble, bubbleEdge } = core;
  return showBubble
      ? html`<span
          class="bubble"
          part="bubble tooltip"
          data-testid=${getTestId(host, 'tooltip')}
          id=${host.tooltipId}
          role="tooltip"
          data-edge=${bubbleEdge || nothing}
          @pointerenter=${() => {
            host.isHoveringTooltip = true;
          }}
          @pointerleave=${() => {
            host.isHoveringTooltip = false;
          }}
          ><slot name="tooltip" @slotchange=${(e: Event) => handleSlotChange(host, e)}
            >${bubbleDisplay}</slot
          ></span
        >`
      : nothing;
}

export type ThumbAndOverlaysResult = ReturnType<typeof renderThumbAndOverlays>;
