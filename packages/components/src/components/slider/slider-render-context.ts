import { nothing, render } from 'lit';
import {
  parseTrackImage,
  scaledValueToPercent,
  type NormalizedSliderStop,
  type WarSliderTick,
} from './slider-model.js';
import { sampleSliderItems } from './slider-reliability.js';
import type { SliderHost } from './slider-host.js';
import { renderThumbInner } from './slider-render-icons.js';
import { resolveExternalAriaText } from './slider-announce.js';
import { getTooltipText } from './slider-format.js';

/** Computes core layout, scale, fill, thumb, and mode values for render. */
export function computeCoreRenderContext(host: SliderHost) {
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
  const marks =
    showHeavyParts && sizeTier !== 'minimal' ? sampledMarksRes.items : [];
  const zones = showHeavyParts ? host.normalizedZones : [];
  const markers = showHeavyParts ? host.normalizedMarkers : [];
  const rawTicks = showHeavyParts ? host.computedTicks : [];
  const {
    formatted,
    ticks,
    currentZone,
    spoken,
    tooltipText,
    accessibleName,
    activeReason,
    showBubble,
    keymapEntries,
    keyShortcuts,
    textAlternativeMode,
    textAlternativeContent,
    externalDescText,
    thumbPosinset,
  } = computeCoreRenderContextPart4(sizeTier, rawTicks, host, stops);
  var {
    thumbSetsize,
    bubbleEdge,
    showHint,
    hintText,
    fillMode,
    fillStyleMap,
    gradientAttr,
    thumbStyleMap,
    trackTouchAction,
  } = computeCoreRenderContextPart2(
    host,
    stops,
    reversed,
    pct,
    max,
    min,
    scale,
    orientation,
  );
  const atMin = host.internalRaw <= min;
  const atMax = host.internalRaw >= max;

  const {
    decDisabled,
    incDisabled,
    size,
    density,
    variant,
    thumbShape,
    labelPos,
    shape,
    isArc,
    compact,
    trackMedia,
    showCheckerboard,
    thumbInner,
    thumbHasContent,
    resolvedLoadingLabel,
    hasLabelSlotOrText,
    thumbLabelledBy,
    resolvedTheme,
    hasEmptyVisible,
    paletteAttr,
  } = computeCoreRenderContextPart3(host, atMin, atMax, formatted);
  return {
    min,
    max,
    scale,
    pct,
    direction,
    orientation,
    reversed,
    showHeavyParts,
    sizeTier,
    stops,
    marks,
    zones,
    markers,
    ticks,
    currentZone,
    formatted,
    spoken,
    tooltipText,
    accessibleName,
    activeReason,
    showBubble,
    keymapEntries,
    keyShortcuts,
    textAlternativeMode,
    textAlternativeContent,
    externalDescText,
    thumbPosinset,
    thumbSetsize,
    bubbleEdge,
    showHint,
    hintText,
    fillMode,
    fillStyleMap,
    gradientAttr,
    thumbStyleMap,
    trackTouchAction,
    decDisabled,
    incDisabled,
    size,
    density,
    variant,
    thumbShape,
    labelPos,
    shape,
    isArc,
    compact,
    trackMedia,
    showCheckerboard,
    thumbInner,
    thumbHasContent,
    resolvedLoadingLabel,
    hasLabelSlotOrText,
    thumbLabelledBy,
    resolvedTheme,
    hasEmptyVisible,
    paletteAttr,
    samplingMethod,
    sampledMarksRes,
    sampledStopsRes,
  };
}

export type CoreRenderContext = ReturnType<typeof computeCoreRenderContext>;

/** Runs part 4 of computeCoreRenderContext, split out to keep each function short. */
function computeCoreRenderContextPart4(
  sizeTier: 'full' | 'compact' | 'minimal',
  rawTicks: WarSliderTick[],
  host: SliderHost,
  stops: NormalizedSliderStop[],
) {
  const ticks =
    sizeTier === 'minimal'
      ? []
      : sizeTier === 'compact'
        ? rawTicks.filter((t) => t.major)
        : rawTicks;
  const currentZone = host.activeZone;
  const formatted = host.getFormattedValue(false);
  const spoken = host.getFormattedValue(true);
  const tooltipText = getTooltipText(host);

  const accessibleName = host.getAccessibleName();

  const activeReason = host.disabled
    ? host.disabledReason
    : host.readOnly
      ? host.readOnlyReason
      : '';

  const showBubble = host.isTooltipVisible;
  const keymapEntries = host.showKeymap ? host.getKeymapEntries() : [];
  const keyShortcuts = host
    .getKeymapEntries()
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
  const thumbPosinset =
    host.ariaPosinset !== null && Number.isFinite(host.ariaPosinset)
      ? Math.max(1, Math.round(host.ariaPosinset))
      : stops.length > 0
        ? Math.max(1, Math.min(stops.length, Math.round(host.internalRaw) + 1))
        : nothing;
  return {
    formatted,
    ticks,
    currentZone,
    spoken,
    tooltipText,
    accessibleName,
    activeReason,
    showBubble,
    keymapEntries,
    keyShortcuts,
    textAlternativeMode,
    textAlternativeContent,
    externalDescText,
    thumbPosinset,
  };
}

/** Runs part 3 of computeCoreRenderContext, split out to keep each function short. */
function computeCoreRenderContextPart3(
  host: SliderHost,
  atMin: boolean,
  atMax: boolean,
  formatted: string,
) {
  const decDisabled = host.isInteractionLocked || atMin;
  const incDisabled = host.isInteractionLocked || atMax;

  const size = host.effectiveSize;
  const density = host.effectiveDensity;
  const variant = host.effectiveVariant;
  const thumbShape = host.effectiveThumbShape;
  const labelPos = host.effectiveLabelPosition;
  const shape = host.effectiveShape;
  const isArc = shape === 'arc' || shape === 'circle';
  const compact = host.isResponsiveCompact;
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
  return {
    decDisabled,
    incDisabled,
    size,
    density,
    variant,
    thumbShape,
    labelPos,
    shape,
    isArc,
    compact,
    trackMedia,
    showCheckerboard,
    thumbInner,
    thumbHasContent,
    resolvedLoadingLabel,
    hasLabelSlotOrText,
    thumbLabelledBy,
    resolvedTheme,
    hasEmptyVisible,
    paletteAttr,
  };
}

/** Runs part 2 of computeCoreRenderContext, split out to keep each function short. */
function computeCoreRenderContextPart2(
  host: SliderHost,
  stops: NormalizedSliderStop[],
  reversed: boolean,
  pct: number,
  max: number,
  min: number,
  scale: 'linear' | 'log' | 'power' | 'custom',
  orientation: 'horizontal' | 'vertical',
) {
  const thumbSetsize =
    host.ariaSetsize !== null && Number.isFinite(host.ariaSetsize)
      ? Math.max(1, Math.round(host.ariaSetsize))
      : stops.length > 0
        ? stops.length
        : nothing;

  // Avoid clipping tooltip against track ends.
  const visualPct = reversed ? 100 - pct : pct;
  const bubbleEdge = visualPct <= 12 ? 'start' : visualPct >= 88 ? 'end' : null;

  const showHint = host.showStepHint || host.activeStepMode !== 'normal';
  const formatStepNum = (n: number): string => {
    try {
      return new Intl.NumberFormat(host.resolvedLocale, {
        ...(host.numberingSystem
          ? { numberingSystem: host.numberingSystem }
          : {}),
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

  // Fill calculation: start, origin (between two values), or none.
  const fillMode = host.effectiveFill;
  let fillStartPct = 0;
  let fillEndPct = pct;
  let fillStyleMap: Record<string, string> | undefined;
  let gradientAttr;
  let thumbStyleMap: Record<string, string> | undefined;
  let trackTouchAction;
  ({
    fillStyleMap,
    gradientAttr,
    thumbStyleMap,
    trackTouchAction,
    fillStartPct,
    fillEndPct,
  } = computeCoreRenderContextPart1(
    fillMode,
    host,
    max,
    min,
    scale,
    fillStartPct,
    pct,
    fillEndPct,
    orientation,
    reversed,
  ));
  return {
    thumbSetsize,
    bubbleEdge,
    showHint,
    hintText,
    fillMode,
    fillStyleMap,
    gradientAttr,
    thumbStyleMap,
    trackTouchAction,
  };
}

/** Runs part 1 of computeCoreRenderContext, split out to keep each function short. */
function computeCoreRenderContextPart1(
  fillMode: 'none' | 'start' | 'origin',
  host: SliderHost,
  max: number,
  min: number,
  scale: 'linear' | 'log' | 'power' | 'custom',
  fillStartPct: number,
  pct: number,
  fillEndPct: number,
  orientation: 'horizontal' | 'vertical',
  reversed: boolean,
) {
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

  const trackTouchAction = host.effectiveTouchAction;
  return {
    fillStyleMap,
    gradientAttr,
    thumbStyleMap,
    trackTouchAction,
    fillStartPct,
    fillEndPct,
  };
}
