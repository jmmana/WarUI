import { html, nothing, render } from 'lit';
import {
  findActiveChapter,
  formatMediaTime,
  scaledValueToPercent,
  type WarSliderCompareConfig,
} from './slider-model.js';
import type { SliderHost } from './slider-host.js';

import type { CoreRenderContext } from './slider-render-context.js';
import type { DataAndAriaContext } from './slider-render-data.js';
import { handleThumbFocus, handleThumbBlur } from './slider-popover.js';
import { handleThumbKeyUp } from './slider-keyboard-release.js';
import { handleThumbKeyDown } from './slider-keyboard.js';
import { getTestId } from './slider-reliability-ops.js';
import { handleSlotChange } from './slider-shadow-dom.js';

/** Renders the interactive slider thumb and computes track overlay metadata. */
export function renderThumbAndOverlays(
  host: SliderHost,
  core: CoreRenderContext,
  data: DataAndAriaContext,
) {
  const {
    min,
    max,
    scale,
    pct,
    orientation,
    reversed,
    spoken,
    tooltipText,
    accessibleName,
    showBubble,
    keyShortcuts,
    thumbPosinset,
    thumbSetsize,
    bubbleEdge,
    thumbShape,
    thumbInner,
    thumbHasContent,
    thumbLabelledBy,
  } = core;
  const { isBusyState, isInvalidState, describedBy } = data;
  const bufferedRanges = host.normalizedBuffered;
  const chapters = host.normalizedChapters;
  const scrubRaw =
    host.seek && host.scrubHoverRaw !== null && !host.isDragging
      ? host.scrubHoverRaw
      : host.internalRaw;
  const activeChapter = host.seek
    ? findActiveChapter(scrubRaw, chapters)
    : null;
  const bubbleDisplay =
    host.seek && (host.isHovering || host.isDragging)
      ? html`${
          activeChapter?.thumbnail
            ? html`<img
                class="scrub-thumb" src=${activeChapter.thumbnail} alt=""
              />`
            : nothing
        }${formatMediaTime(scrubRaw)}${
          activeChapter?.label ? html` · ${activeChapter.label}` : nothing
        }`
      : host.renderBidi(
          tooltipText,
          host.formatVisualText(tooltipText, { translated: true }),
        );

  const showPendingMarker =
    host.isPendingState &&
    host.confirmedRaw !== null &&
    Math.abs(host.confirmedRaw - host.internalRaw) > 1e-6;
  const {
    pendingMarkerLeft,
    isCompare,
    compareCfg,
    compareDividerPos,
    compareAfterClip,
    compareBeforeAlt,
    compareAfterAlt,
    compareBeforeLabel,
    compareAfterLabel,
  } = renderThumbAndOverlaysPart1(
    showPendingMarker,
    host,
    min,
    max,
    scale,
    reversed,
    pct,
  );

  const thumbElementNode = renderThumbAndOverlaysPart6(
    host,
    thumbShape,
    thumbHasContent,
    accessibleName,
    thumbLabelledBy,
    describedBy,
    min,
    max,
    spoken,
    orientation,
    isInvalidState,
    isBusyState,
    thumbPosinset,
    thumbSetsize,
    keyShortcuts,
    thumbInner,
    showBubble,
    bubbleEdge,
    bubbleDisplay,
  );
  return {
    bufferedRanges,
    chapters,
    showPendingMarker,
    pendingMarkerLeft,
    isCompare,
    compareCfg,
    compareDividerPos,
    compareAfterClip,
    compareBeforeAlt,
    compareAfterAlt,
    compareBeforeLabel,
    compareAfterLabel,
    thumbElementNode,
  };
}

export type ThumbAndOverlaysResult = ReturnType<typeof renderThumbAndOverlays>;

/** Runs part 6 of renderThumbAndOverlays, split out to keep each function short. */
function renderThumbAndOverlaysPart6(
  host: SliderHost,
  thumbShape: "circle" | "square" | "pill" | "diamond" | "bar",
  thumbHasContent: boolean,
  accessibleName: string,
  thumbLabelledBy: any,
  describedBy: any,
  min: number,
  max: number,
  spoken: string,
  orientation: "horizontal" | "vertical",
  isInvalidState: boolean,
  isBusyState: boolean,
  thumbPosinset: any,
  thumbSetsize: any,
  keyShortcuts: string,
  thumbInner: { hasInner: boolean; node: any; },
  showBubble: boolean,
  bubbleEdge: string | null,
  bubbleDisplay: any,
) {
  return renderThumbAndOverlaysPart5(
    host,
    thumbShape,
    thumbHasContent,
    accessibleName,
    thumbLabelledBy,
    describedBy,
    min,
    max,
    spoken,
    orientation,
    isInvalidState,
    isBusyState,
    thumbPosinset,
    thumbSetsize,
    keyShortcuts,
    thumbInner,
    showBubble,
    bubbleEdge,
    bubbleDisplay,
  );
}

/** Runs part 5 of renderThumbAndOverlays, split out to keep each function short. */
function renderThumbAndOverlaysPart5(
  host: SliderHost,
  thumbShape: "circle" | "square" | "pill" | "diamond" | "bar",
  thumbHasContent: boolean,
  accessibleName: string,
  thumbLabelledBy: any,
  describedBy: any,
  min: number,
  max: number,
  spoken: string,
  orientation: "horizontal" | "vertical",
  isInvalidState: boolean,
  isBusyState: boolean,
  thumbPosinset: any,
  thumbSetsize: any,
  keyShortcuts: string,
  thumbInner: { hasInner: boolean; node: any; },
  showBubble: boolean,
  bubbleEdge: string | null,
  bubbleDisplay: any,
) {
  return renderThumbAndOverlaysPart4(
    host,
    thumbShape,
    thumbHasContent,
    accessibleName,
    thumbLabelledBy,
    describedBy,
    min,
    max,
    spoken,
    orientation,
    isInvalidState,
    isBusyState,
    thumbPosinset,
    thumbSetsize,
    keyShortcuts,
    thumbInner,
    showBubble,
    bubbleEdge,
    bubbleDisplay,
  );
}

/** Runs part 4 of renderThumbAndOverlays, split out to keep each function short. */
function renderThumbAndOverlaysPart4(
  host: SliderHost,
  thumbShape: "circle" | "square" | "pill" | "diamond" | "bar",
  thumbHasContent: boolean,
  accessibleName: string,
  thumbLabelledBy: any,
  describedBy: any,
  min: number,
  max: number,
  spoken: string,
  orientation: "horizontal" | "vertical",
  isInvalidState: boolean,
  isBusyState: boolean,
  thumbPosinset: any,
  thumbSetsize: any,
  keyShortcuts: string,
  thumbInner: { hasInner: boolean; node: any; },
  showBubble: boolean,
  bubbleEdge: string | null,
  bubbleDisplay: any,
) {
  return renderThumbAndOverlaysPart3(
    host,
    thumbShape,
    thumbHasContent,
    accessibleName,
    thumbLabelledBy,
    describedBy,
    min,
    max,
    spoken,
    orientation,
    isInvalidState,
    isBusyState,
    thumbPosinset,
    thumbSetsize,
    keyShortcuts,
    thumbInner,
    showBubble,
    bubbleEdge,
    bubbleDisplay,
  );
}

/** Runs part 3 of renderThumbAndOverlays, split out to keep each function short. */
function renderThumbAndOverlaysPart3(
  host: SliderHost,
  thumbShape: 'circle' | 'square' | 'pill' | 'diamond' | 'bar',
  thumbHasContent: boolean,
  accessibleName: string,
  thumbLabelledBy: any,
  describedBy: any,
  min: number,
  max: number,
  spoken: string,
  orientation: 'horizontal' | 'vertical',
  isInvalidState: boolean,
  isBusyState: boolean,
  thumbPosinset: any,
  thumbSetsize: any,
  keyShortcuts: string,
  thumbInner: { hasInner: boolean; node: any },
  showBubble: boolean,
  bubbleEdge: string | null,
  bubbleDisplay: any,
) {
  return html`<div
    class="thumb" part="thumb" data-testid=${getTestId(host, 'thumb')} role="slider"
    data-shape=${thumbShape} ?data-has-content=${thumbHasContent}
    tabindex=${host.disabled || host.print ? -1 : 0}
    aria-label=${host.ariaLabelledby ? nothing : accessibleName} aria-labelledby=${thumbLabelledBy}
    aria-describedby=${describedBy} aria-valuemin=${min} aria-valuemax=${max}
    aria-valuenow=${host.internalRaw} aria-valuetext=${spoken} aria-orientation=${orientation}
    aria-disabled=${host.disabled ? 'true' : nothing}
    aria-readonly=${host.readOnly ? 'true' : nothing}
    aria-required=${host.required ? 'true' : nothing}
    aria-invalid=${isInvalidState ? 'true' : nothing} aria-busy=${isBusyState ? 'true' : nothing}
    aria-posinset=${thumbPosinset} aria-setsize=${thumbSetsize}
    aria-keyshortcuts=${keyShortcuts || nothing} @focus=${() => handleThumbFocus(host)}
    @blur=${() => handleThumbBlur(host)}
    @keydown=${(e: KeyboardEvent) => handleThumbKeyDown(host, e)}
    @keyup=${(e: KeyboardEvent) => handleThumbKeyUp(host, e)}
  >
    ${thumbInner.node}
    ${renderThumbAndOverlaysPart2(showBubble, host, bubbleEdge, bubbleDisplay)}
  </div>`;
}

/** Runs part 2 of renderThumbAndOverlays, split out to keep each function short. */
function renderThumbAndOverlaysPart2(
  showBubble: boolean,
  host: SliderHost,
  bubbleEdge: string | null,
  bubbleDisplay: any,
): any {
  return showBubble
    ? html`<span
        class="bubble" part="bubble tooltip" data-testid=${getTestId(host, 'tooltip')}
        id=${host.tooltipId} role="tooltip" data-edge=${bubbleEdge || nothing}
        @pointerenter=${() => {
          host.isHoveringTooltip = true;
        }}
        @pointerleave=${() => {
          host.isHoveringTooltip = false;
        }}
        ><slot
          name="tooltip" @slotchange=${(e: Event) => handleSlotChange(host, e)}
          >${bubbleDisplay}</slot
        ></span
      >`
    : nothing;
}

/** Runs part 1 of renderThumbAndOverlays, split out to keep each function short. */
function renderThumbAndOverlaysPart1(
  showPendingMarker: boolean,
  host: SliderHost,
  min: number,
  max: number,
  scale: "linear" | "log" | "power" | "custom",
  reversed: boolean,
  pct: number,
) {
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
  return {
    pendingMarkerLeft,
    isCompare,
    compareCfg,
    compareDividerPos,
    compareAfterClip,
    compareBeforeAlt,
    compareAfterAlt,
    compareBeforeLabel,
    compareAfterLabel,
  };
}
