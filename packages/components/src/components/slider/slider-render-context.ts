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
  const { min, max, scale, pct, direction, orientation, reversed } = geometry;
  const sampled = computeSampledItems(host);
  const { showHeavyParts, sizeTier, samplingMethod, sampledStopsRes, sampledMarksRes, stops, marks, zones, markers, ticks } = sampled;
  const currentZone = host.activeZone;
  const formatted = host.getFormattedValue(false);
  const spoken = host.getFormattedValue(true);
  const tooltipText = getTooltipText(host);

  const accessibleName = host.getAccessibleName();

  const textual = computeTextContext(host);
  const { activeReason, showBubble, keymapEntries, keyShortcuts, textAlternativeMode, textAlternativeContent, externalDescText } = textual;
  const thumbAria = computeThumbAria(host, sampled, geometry);
  const { thumbPosinset, thumbSetsize, bubbleEdge } = thumbAria;

  const hint = computeStepHint(host);
  const { showHint, hintText } = hint;

  // Fill calculation: start, origin (between two values), or none.
  const fill = computeFillContext(host, geometry);
  const { fillMode, fillStyleMap, gradientAttr, thumbStyleMap } = fill;

  const controls = computeStepControls(host, geometry);
  const { trackTouchAction, decDisabled, incDisabled } = controls;

  const appearance = computeAppearanceContext(host);
  const { size, density, variant, thumbShape, labelPos, shape, isArc, compact } = appearance;
  const thumbContent = computeThumbContent(host, formatted);
  const { trackMedia, showCheckerboard, thumbInner, thumbHasContent, resolvedLoadingLabel, hasLabelSlotOrText, thumbLabelledBy, resolvedTheme, hasEmptyVisible, paletteAttr } = thumbContent;
  return {
    min, max, scale, pct, direction, orientation, reversed, showHeavyParts,
    sizeTier, stops, marks, zones, markers, ticks, currentZone, formatted,
    spoken, tooltipText, accessibleName, activeReason, showBubble,
    keymapEntries, keyShortcuts, textAlternativeMode, textAlternativeContent,
    externalDescText, thumbPosinset, thumbSetsize, bubbleEdge, showHint,
    hintText, fillMode, fillStyleMap, gradientAttr, thumbStyleMap,
    trackTouchAction, decDisabled, incDisabled, size, density, variant,
    thumbShape, labelPos, shape, isArc, compact, trackMedia, showCheckerboard,
    thumbInner, thumbHasContent, resolvedLoadingLabel, hasLabelSlotOrText,
    thumbLabelledBy, resolvedTheme, hasEmptyVisible, paletteAttr,
    samplingMethod, sampledMarksRes, sampledStopsRes,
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
  const hasEmptyVisible = host.isEmptyState;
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
  const size = host.effectiveSize;
  const density = host.effectiveDensity;
  const variant = host.effectiveVariant;
  const thumbShape = host.effectiveThumbShape;
  const labelPos = host.effectiveLabelPosition;
  const shape = host.effectiveShape;
  const isArc = shape === 'arc' || shape === 'circle';
  const compact = host.isResponsiveCompact;
  return { size, density, variant, thumbShape, labelPos, shape, isArc, compact };
}

/** Computes the touch action and the disabled state of the step buttons. */
function computeStepControls(host: SliderHost, geometry: ReturnType<typeof computeScaleContext>) {
  const { min, max } = geometry;
  const trackTouchAction = host.effectiveTouchAction;
  const atMin = host.internalRaw <= min;
  const atMax = host.internalRaw >= max;

  const decDisabled = host.isInteractionLocked || atMin;
  const incDisabled = host.isInteractionLocked || atMax;
  return { trackTouchAction, decDisabled, incDisabled };
}

/** Computes the fill mode, fill and thumb style maps and the gradient attribute. */
function computeFillContext(host: SliderHost, geometry: ReturnType<typeof computeScaleContext>) {
  const { pct, max, min, scale, orientation, reversed } = geometry;
  const fillMode = host.effectiveFill;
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
    host.effectiveGradient !== 'none' ? host.effectiveGradient : nothing;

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
      ? host.getVisualMessage('sliderFineStep', {
          step: formatStepNum(host.effectiveFineStep),
        })
      : host.activeStepMode === 'coarse'
        ? host.getVisualMessage('sliderCoarseStep', {
            step: formatStepNum(host.effectiveCoarseStep),
          })
        : formatStepNum(host.effectiveStep);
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

  const showBubble = host.isTooltipVisible;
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
  const sizeTier = host.effectiveSizeTier;
  const allStops = host.normalizedStops;
  const allMarks = host.normalizedMarks;
  const samplingMethod = host.effectiveSamplingMethod;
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
  const zones = showHeavyParts ? host.normalizedZones : [];
  const markers = showHeavyParts ? host.normalizedMarkers : [];
  const rawTicks = showHeavyParts ? host.computedTicks : [];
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
  const { min, max } = host.bounds;
  const scale = host.effectiveScale;
  const pct = scaledValueToPercent(
    host.internalRaw,
    min,
    max,
    scale,
    host.scaleExponent,
    host.scaleFn,
  );
  const direction = host.resolvedDirection;
  const orientation = host.effectiveOrientation;
  const reversed = host.isVisuallyReversed;
  return { min, max, scale, pct, direction, orientation, reversed };
}

export type CoreRenderContext = ReturnType<typeof computeCoreRenderContext>;
