import { formatVisualMessage } from './slider-messages.js';
import { getNormalizedStops, getBounds } from './slider-option-getters.js';
import { isTooltipVisibleState } from './slider-modes.js';
import { getEffectiveSamplingMethod } from './slider-reliability-ops.js';
import { isResponsiveCompactState, getEffectiveTouchAction, getEffectiveSizeTier, isEmptyStateCheck, isInteractionLockedState } from './slider-validation-getters.js';
import { getNormalizedZones, getComputedTicks, getEffectiveSize, getEffectiveVariant, getEffectiveThumbShape, getEffectiveLabelPosition, getEffectiveShape, getNormalizedMarks, getNormalizedMarkers, getActiveZone, getEffectiveFineStep, getEffectiveCoarseStep, getEffectiveOrientation, getEffectiveDensity, getEffectiveStep } from './slider-scale-getters.js';
import { getEffectiveFill, getEffectiveGradient, getEffectiveScale, isVisuallyReversedState } from './slider-locale-props.js';
import { nothing } from 'lit';
import { parseTrackImage, scaledValueToPercent } from './slider-model.js';
import { sampleSliderItems } from './slider-reliability.js';
import type { SliderHost } from './slider-host.js';
import { renderThumbInner } from './slider-render-icons.js';
import { resolveExternalAriaText } from './slider-announce.js';
import { getTooltipText } from './slider-format.js';

/** Computes core layout, scale, fill, thumb, and mode values for render. */
export function computeCoreRenderContext(host: SliderHost) {
  const geometry = computeScaleContext(host);
  const sampled = computeSampledItems(host);
  const formatted = host.getFormattedValue(false);
  return {
    ...geometry,
    ...sampled,
    currentZone: getActiveZone(host),
    formatted,
    spoken: host.getFormattedValue(true),
    tooltipText: getTooltipText(host),
    accessibleName: host.getAccessibleName(),
    ...computeTextContext(host),
    ...computeThumbAria(host, sampled, geometry),
    ...computeStepHint(host),
    ...computeFillContext(host, geometry),
    ...computeStepControls(host, geometry),
    ...computeAppearanceContext(host),
    ...computeThumbContent(host, formatted),
  };
}

/** Computes the track media, thumb content, labels, theme and palette. */
function computeThumbContent(host: SliderHost, formatted: string) {
  const trackMedia = parseTrackImage(host.trackImage);
  const showCheckerboard =
    host.trackCheckerboard ||
    trackMedia.kind === 'opacity' ||
    trackMedia.kind === 'checkerboard';
  const thumbInner = renderThumbInner(host, formatted);
  const thumbHasContent =
    thumbInner.hasInner || host.showThumbValue || Boolean(host.thumbTemplate);
  const resolvedLoadingLabel =
    host.loadingLabel || host.getMessage('sliderLoading');
  const hasLabelSlotOrText = Boolean(host.label || host.isSlottedLabel);
  const thumbLabelledBy =
    host.ariaLabelledby ||
    (hasLabelSlotOrText && !host.isSlottedHeader
      ? host.labelId
      : host.isSlottedHeader
        ? host.headerId
        : nothing);
  const resolvedTheme = host.resolvedTheme;
  const hasEmptyVisible = isEmptyStateCheck(host);
  const paletteAttr =
    typeof host.palette === 'string'
      ? host.palette
      : host.palette
        ? 'custom'
        : nothing;
  return { trackMedia, showCheckerboard, thumbInner, thumbHasContent, resolvedLoadingLabel, hasLabelSlotOrText, thumbLabelledBy, resolvedTheme, hasEmptyVisible, paletteAttr };
}

/** Computes the size, density, variant, thumb shape, label position and shape. */
function computeAppearanceContext(host: SliderHost) {
  const size = getEffectiveSize(host);
  const density = getEffectiveDensity(host);
  const variant = getEffectiveVariant(host);
  const thumbShape = getEffectiveThumbShape(host);
  const labelPos = getEffectiveLabelPosition(host);
  const shape = getEffectiveShape(host);
  const isArc = shape === 'arc' || shape === 'circle';
  const compact = isResponsiveCompactState(host);
  return { size, density, variant, thumbShape, labelPos, shape, isArc, compact };
}

/** Computes the touch action and the disabled state of the step buttons. */
function computeStepControls(host: SliderHost, geometry: ReturnType<typeof computeScaleContext>) {
  const { min, max } = geometry;
  const trackTouchAction = getEffectiveTouchAction(host);
  const atMin = host.internalRaw <= min;
  const atMax = host.internalRaw >= max;

  const decDisabled = isInteractionLockedState(host) || atMin;
  const incDisabled = isInteractionLockedState(host) || atMax;
  return { trackTouchAction, decDisabled, incDisabled };
}

/** Computes the fill mode, fill and thumb style maps and the gradient attribute. */
function computeFillContext(host: SliderHost, geometry: ReturnType<typeof computeScaleContext>) {
  const { pct, max, min, scale, orientation, reversed } = geometry;
  const fillMode = getEffectiveFill(host);
  let fillStartPct = 0;
  let fillEndPct = pct;
  if (fillMode === 'origin') {
    const originRaw =
      host.fillOrigin !== null && Number.isFinite(host.fillOrigin)
        ? Math.min(max, Math.max(min, host.fillOrigin))
        : min < 0 && max > 0
          ? 0
          : (min + max) / 2;
    const originPct = scaledValueToPercent(
      originRaw,
      min,
      max,
      scale,
      host.scaleExponent,
      host.scaleFn,
    );
    fillStartPct = Math.min(originPct, pct);
    fillEndPct = Math.max(originPct, pct);
  }
  const fillSpanPct = Math.max(0, fillEndPct - fillStartPct);
  const fillStyleMap: Record<string, string> =
    orientation === 'vertical'
      ? reversed
        ? { top: `${fillStartPct}%`, height: `${fillSpanPct}%` }
        : { bottom: `${fillStartPct}%`, height: `${fillSpanPct}%` }
      : reversed
        ? { right: `${fillStartPct}%`, width: `${fillSpanPct}%` }
        : { left: `${fillStartPct}%`, width: `${fillSpanPct}%` };

  const gradientAttr =
    getEffectiveGradient(host) !== 'none' ? getEffectiveGradient(host) : nothing;

  const thumbStyleMap: Record<string, string> =
    orientation === 'vertical'
      ? reversed
        ? { top: `${pct}%`, transform: 'translate(-50%, -50%)' }
        : { bottom: `${pct}%` }
      : reversed
        ? { left: `${100 - pct}%` }
        : { left: `${pct}%` };
  return { fillMode, fillStyleMap, gradientAttr, thumbStyleMap };
}

/** Computes whether the step hint shows and its text. */
function computeStepHint(host: SliderHost) {
  const showHint =
    host.showStepHint || host.activeStepMode !== 'normal';
  const formatStepNum = (n: number): string => {
    try {
      return new Intl.NumberFormat(host.resolvedLocale, {
        ...(host.numberingSystem ? { numberingSystem: host.numberingSystem } : {}),
      }).format(n);
    } catch {
      return String(n);
    }
  };
  const hintText =
    host.activeStepMode === 'fine'
      ? formatVisualMessage(host, 'sliderFineStep', {
          step: formatStepNum(getEffectiveFineStep(host)),
        })
      : host.activeStepMode === 'coarse'
        ? formatVisualMessage(host, 'sliderCoarseStep', {
            step: formatStepNum(getEffectiveCoarseStep(host)),
          })
        : formatStepNum(getEffectiveStep(host));
  return { showHint, hintText };
}

/** Computes the position, set size and tooltip edge of the thumb. */
function computeThumbAria(host: SliderHost, sampled: ReturnType<typeof computeSampledItems>, geometry: ReturnType<typeof computeScaleContext>) {
  const { stops } = sampled;
  const { reversed, pct } = geometry;
  const thumbPosinset =
    host.ariaPosinset !== null && Number.isFinite(host.ariaPosinset)
      ? Math.max(1, Math.round(host.ariaPosinset))
      : stops.length > 0
        ? Math.max(1, Math.min(stops.length, Math.round(host.internalRaw) + 1))
        : nothing;
  const thumbSetsize =
    host.ariaSetsize !== null && Number.isFinite(host.ariaSetsize)
      ? Math.max(1, Math.round(host.ariaSetsize))
      : stops.length > 0
        ? stops.length
        : nothing;

  // Avoid clipping tooltip against track ends.
  const visualPct = reversed ? 100 - pct : pct;
  const bubbleEdge =
    visualPct <= 12 ? 'start' : visualPct >= 88 ? 'end' : null;
  return { thumbPosinset, thumbSetsize, bubbleEdge };
}

/** Computes the reason, shortcuts, keymap and text alternative of the slider. */
function computeTextContext(host: SliderHost) {
  const activeReason = host.disabled
    ? host.disabledReason
    : host.readOnly
      ? host.readOnlyReason
      : '';

  const showBubble = isTooltipVisibleState(host);
  const keymapEntries = host.showKeymap ? host.getKeymapEntries() : [];
  const keyShortcuts = host.getKeymapEntries()
    .filter((e) => !e.key.includes(' '))
    .map((e) => e.key)
    .join(' ');
  const textAlternativeMode =
    host.textAlternative === 'visible' || host.textAlternative === 'hidden'
      ? host.textAlternative
      : 'sr-only';
  const textAlternativeContent =
    textAlternativeMode !== 'hidden' ? host.describe() : '';
  const externalDescText = resolveExternalAriaText(host, host.ariaDescribedby);
  return { activeReason, showBubble, keymapEntries, keyShortcuts, textAlternativeMode, textAlternativeContent, externalDescText };
}

/** Computes the stops, marks, zones, markers and ticks to render, sampled for large sets. */
function computeSampledItems(host: SliderHost) {
  const showHeavyParts = !host.lazyParts || host.isVisibleInViewport;
  const sizeTier = getEffectiveSizeTier(host);
  const allStops = getNormalizedStops(host);
  const allMarks = getNormalizedMarks(host);
  const samplingMethod = getEffectiveSamplingMethod(host);
  const sampledStopsRes = sampleSliderItems(
    allStops,
    host.maxPoints,
    samplingMethod,
    { windowing: host.windowing, activeValue: host.internalRaw },
  );
  const sampledMarksRes = sampleSliderItems(
    allMarks,
    host.maxPoints,
    samplingMethod,
    { windowing: host.windowing, activeValue: host.internalRaw },
  );
  const stops = sampledStopsRes.items;
  const marks = showHeavyParts && sizeTier !== 'minimal' ? sampledMarksRes.items : [];
  const zones = showHeavyParts ? getNormalizedZones(host) : [];
  const markers = showHeavyParts ? getNormalizedMarkers(host) : [];
  const rawTicks = showHeavyParts ? getComputedTicks(host) : [];
  const ticks =
    sizeTier === 'minimal'
      ? []
      : sizeTier === 'compact'
        ? rawTicks.filter((t) => t.major)
        : rawTicks;
  return { showHeavyParts, sizeTier, samplingMethod, sampledStopsRes, sampledMarksRes, stops, marks, zones, markers, ticks };
}

/** Computes the bounds, scale, percentage, direction and orientation of the slider. */
function computeScaleContext(host: SliderHost) {
  const { min, max } = getBounds(host);
  const scale = getEffectiveScale(host);
  const pct = scaledValueToPercent(
    host.internalRaw,
    min,
    max,
    scale,
    host.scaleExponent,
    host.scaleFn,
  );
  const direction = host.resolvedDirection;
  const orientation = getEffectiveOrientation(host);
  const reversed = isVisuallyReversedState(host);
  return { min, max, scale, pct, direction, orientation, reversed };
}

export type CoreRenderContext = ReturnType<typeof computeCoreRenderContext>;
