import { html, nothing, render } from 'lit';
import {
  applyValueTemplate,
  isPreviewEffectMode,
  normalizeHistogram,
  resolvePreviewEffectCss,
  type NormalizedSliderStop,
  type NormalizedSliderMark,
} from './slider-model.js';
import {
  sampleSliderSeries,
  sanitizeSliderSeries,
  type WarSliderDataSummary,
} from './slider-reliability.js';
import type { WarSliderSamplingMethod } from './slider-reliability.js';
import type { SliderHost } from './slider-host.js';

import type { CoreRenderContext } from './slider-render-context.js';
import { formatRawValue } from './slider-format.js';

/** Computes histogram, preview, end labels, readout, and aria-describedby context for render. */
export function computeDataAndAriaContext(
  host: SliderHost,
  core: CoreRenderContext,
) {
  const {
    min,
    max,
    pct,
    showHeavyParts,
    samplingMethod,
    formatted,
    activeReason,
    showBubble,
    hasEmptyVisible,
    textAlternativeContent,
    externalDescText,
    sampledMarksRes,
    sampledStopsRes,
  } = core;
  const previewEffect = host.effectivePreviewEffect;
  const previewEffectCss = previewEffect
    ? resolvePreviewEffectCss(
        previewEffect.mode,
        host.internalRaw,
        min,
        max,
        previewEffect.filter,
      )
    : null;

  // Histogram & preview data (sanitized, sampled, and windowed for large sets).
  const sanitizedHist = sanitizeSliderSeries(host.histogram);
  host.partialDataNotice = sanitizedHist.partial
    ? host.getMessage('sliderPartialData', {
        invalid: sanitizedHist.invalidCount,
        total: sanitizedHist.totalCount,
      })
    : '';
  const { hasHistogram, hist, dataSummaryText } =
    computeDataAndAriaContextPart4(
      sanitizedHist,
      host,
      samplingMethod,
      pct,
      showHeavyParts,
      sampledMarksRes,
      sampledStopsRes,
    );
  const { hasPreview, previewText, previewItems } =
    computeDataAndAriaContextPart5(host, showHeavyParts);

  const {
    readoutPos,
    resolvedPreviewSummary,
    showEndLabels,
    resolvedMinLabel,
    resolvedMaxLabel,
    startEndText,
    endEndText,
    showTimeZone,
    resolvedTz,
  } = computeDataAndAriaContextPart1(
    host,
    hasHistogram,
    hist,
    hasPreview,
    previewText,
    previewItems,
    min,
    max,
  );
  const {
    shownErrors,
    describedByIds,
    activeWarnings,
    readoutNode,
    isBusyState,
    isInvalidState,
    effectiveErrorText,
  } = computeDataAndAriaContextPart2(
    readoutPos,
    host,
    formatted,
    min,
    max,
    activeReason,
  );
  if (shownErrors.length > 0) describedByIds.push(host.errorId);
  const describedBy = computeDataAndAriaContextPart6(
    activeWarnings,
    describedByIds,
    host,
    dataSummaryText,
    readoutPos,
    resolvedPreviewSummary,
    showEndLabels,
    showBubble,
    hasEmptyVisible,
    textAlternativeContent,
    externalDescText,
  );
  return {
    previewEffect,
    previewEffectCss,
    hist,
    hasHistogram,
    dataSummaryText,
    previewItems,
    previewText,
    hasPreview,
    resolvedPreviewSummary,
    showEndLabels,
    resolvedMinLabel,
    resolvedMaxLabel,
    startEndText,
    endEndText,
    showTimeZone,
    resolvedTz,
    readoutPos,
    readoutNode,
    isBusyState,
    isInvalidState,
    shownErrors,
    activeWarnings,
    effectiveErrorText,
    describedBy,
  };
}

export type DataAndAriaContext = ReturnType<typeof computeDataAndAriaContext>;

/** Runs part 6 of computeDataAndAriaContext, split out to keep each function short. */
function computeDataAndAriaContextPart6(
  activeWarnings: string[],
  describedByIds: string[],
  host: SliderHost,
  dataSummaryText: string,
  readoutPos: string,
  resolvedPreviewSummary: string,
  showEndLabels: boolean,
  showBubble: boolean,
  hasEmptyVisible: boolean,
  textAlternativeContent: string,
  externalDescText: string,
) {
  return computeDataAndAriaContextPart3(
    activeWarnings,
    describedByIds,
    host,
    dataSummaryText,
    readoutPos,
    resolvedPreviewSummary,
    showEndLabels,
    showBubble,
    hasEmptyVisible,
    textAlternativeContent,
    externalDescText,
  );
}

/** Runs part 5 of computeDataAndAriaContext, split out to keep each function short. */
function computeDataAndAriaContextPart5(
  host: SliderHost,
  showHeavyParts: boolean,
) {
  const previewItems: readonly {
    label?: string;
    value?: number;
    image?: string;
  }[] = Array.isArray(host.preview)
    ? (host.preview as readonly {
        label?: string;
        value?: number;
        image?: string;
      }[])
    : [];
  const previewText =
    typeof host.preview === 'string' &&
    host.preview &&
    !isPreviewEffectMode(host.preview)
      ? host.preview
      : '';
  const hasPreview =
    showHeavyParts && (previewItems.length > 0 || Boolean(previewText));
  return { hasPreview, previewText, previewItems };
}

/** Runs part 4 of computeDataAndAriaContext, split out to keep each function short. */
function computeDataAndAriaContextPart4(
  sanitizedHist: {
    validValues: number[];
    invalidCount: number;
    totalCount: number;
    partial: boolean;
  },
  host: SliderHost,
  samplingMethod: WarSliderSamplingMethod,
  pct: number,
  showHeavyParts: boolean,
  sampledMarksRes: {
    items: NormalizedSliderMark[];
    summary: WarSliderDataSummary;
  },
  sampledStopsRes: {
    items: NormalizedSliderStop[];
    summary: WarSliderDataSummary;
  },
) {
  const sampledHistRes = sampleSliderSeries(
    sanitizedHist.validValues,
    host.maxPoints,
    samplingMethod,
    {
      windowing: host.windowing,
      focusRatio: pct / 100,
      defaultMethod: 'aggregate',
    },
  );
  const hist = normalizeHistogram(
    sampledHistRes.values.length > 0 ? sampledHistRes.values : null,
  );
  const hasHistogram = showHeavyParts && hist.heights.length > 0;
  const candidateSummaries = [
    sampledHistRes.summary,
    sampledMarksRes.summary,
    sampledStopsRes.summary,
  ];
  host.latestDataSummary = candidateSummaries.reduce((best, curr) =>
    curr.totalPoints > best.totalPoints ? curr : best,
  );
  const dataSummaryText =
    host.latestDataSummary.hiddenPoints > 0
      ? host.getMessage('sliderDataSummarized', {
          shown: host.latestDataSummary.renderedPoints,
          total: host.latestDataSummary.totalPoints,
          hidden: host.latestDataSummary.hiddenPoints,
          method: host.latestDataSummary.method,
        })
      : '';
  return { hasHistogram, hist, dataSummaryText };
}

/** Runs part 3 of computeDataAndAriaContext, split out to keep each function short. */
function computeDataAndAriaContextPart3(
  activeWarnings: string[],
  describedByIds: string[],
  host: SliderHost,
  dataSummaryText: string,
  readoutPos: string,
  resolvedPreviewSummary: string,
  showEndLabels: boolean,
  showBubble: boolean,
  hasEmptyVisible: boolean,
  textAlternativeContent: string,
  externalDescText: string,
) {
  if (activeWarnings.length > 0) describedByIds.push(host.warningId);
  if (host.linkMessage) describedByIds.push(host.linkStatusId);
  if (dataSummaryText) describedByIds.push(host.dataSummaryId);
  if (readoutPos !== 'none') describedByIds.push(host.readoutId);
  if (resolvedPreviewSummary) describedByIds.push(host.previewSummaryId);
  if (showEndLabels) describedByIds.push(host.endLabelsId);
  if (showBubble) describedByIds.push(host.tooltipId);
  if (hasEmptyVisible) describedByIds.push(host.emptyId);
  if (textAlternativeContent) describedByIds.push(host.textAlternativeId);
  if (host.showKeymap) describedByIds.push(host.keymapId);
  if (host.ariaDescribedby && !externalDescText) {
    describedByIds.push(host.ariaDescribedby);
  }
  const describedBy =
    describedByIds.length > 0 ? describedByIds.join(' ') : nothing;
  return describedBy;
}

/** Runs part 2 of computeDataAndAriaContext, split out to keep each function short. */
function computeDataAndAriaContextPart2(
  readoutPos: string,
  host: SliderHost,
  formatted: string,
  min: number,
  max: number,
  activeReason: string,
) {
  const readoutNode =
    readoutPos !== 'none'
      ? html`<output
          class="readout" part="readout" id=${host.readoutId} data-position=${readoutPos}
          >${host.renderBidi(
            formatted,
            host.formatVisualText(formatted, { translated: true }),
          )}</output
        >`
      : nothing;

  // Collect aria-describedby targets.
  const isBusyState = host.isBusy;
  const isInvalidState = host.isCurrentlyInvalid;
  const rawShownErrors = isInvalidState ? host.activeErrorMessages : [];
  const shownErrors =
    isInvalidState && rawShownErrors.length === 0
      ? [
          host.getMessage('sliderInvalidRangeHint', {
            min: formatRawValue(host, min, false),
            max: formatRawValue(host, max, false),
          }),
        ]
      : rawShownErrors;
  const activeWarnings = !host.isWarningConfirmed
    ? host.activeWarningMessages
    : [];
  const effectiveErrorText =
    host.boundaryErrorState?.message ||
    host.loadingError ||
    host.deviceErrorText ||
    (host.submitStatus === 'error' ? host.submitMessage : '') ||
    (host.errorState ? host.getMessage('sliderErrorBoundary') : '');
  const describedByIds: string[] = [];
  if (activeReason) describedByIds.push(host.reasonId);
  if (isBusyState || effectiveErrorText) describedByIds.push(host.loadingId);
  if (host.isPendingState) describedByIds.push(host.pendingStatusId);
  if (host.isScheduleActive) describedByIds.push(host.scheduleStatusId);
  return {
    shownErrors,
    describedByIds,
    activeWarnings,
    readoutNode,
    isBusyState,
    isInvalidState,
    effectiveErrorText,
  };
}

/** Runs part 1 of computeDataAndAriaContext, split out to keep each function short. */
function computeDataAndAriaContextPart1(
  host: SliderHost,
  hasHistogram: boolean,
  hist: { heights: number[]; maxVal: number; peakIndex: number },
  hasPreview: boolean,
  previewText: string,
  previewItems: readonly { label?: string; value?: number; image?: string }[],
  min: number,
  max: number,
) {
  const resolvedPreviewSummary =
    host.previewSummary ||
    (hasHistogram
      ? host.getMessage('sliderHistogramSummary', {
          count: hist.heights.length,
          peak: hist.peakIndex + 1,
        })
      : hasPreview
        ? previewText ||
          host.getMessage('sliderPreviewSummary', {
            count: previewItems.length,
          })
        : '');

  // End labels (SLID-A03-F11).
  const showEndLabels =
    host.endLabels || Boolean(host.minLabel) || Boolean(host.maxLabel);
  const minFormatted = formatRawValue(host, min, false);
  const maxFormatted = formatRawValue(host, max, false);
  const resolvedMinLabel = host.minLabel
    ? applyValueTemplate(host.minLabel, { value: minFormatted, raw: min })
    : minFormatted;
  const resolvedMaxLabel = host.maxLabel
    ? applyValueTemplate(host.maxLabel, { value: maxFormatted, raw: max })
    : maxFormatted;
  const startEndText = host.reverse ? resolvedMaxLabel : resolvedMinLabel;
  const endEndText = host.reverse ? resolvedMinLabel : resolvedMaxLabel;

  // Explicit timezone badge for date/time axes (SLID-A03-F09).
  const showTimeZone =
    host.effectiveAxis === 'date' ||
    host.effectiveAxis === 'time' ||
    host.effectiveAxis === 'datetime';
  const resolvedTz = host.timeZone || 'UTC';

  // Current value readout (SLID-A03-F12).
  const readoutPos =
    host.readout === 'start' ||
    host.readout === 'end' ||
    host.readout === 'top' ||
    host.readout === 'bottom'
      ? host.readout
      : 'none';
  return {
    readoutPos,
    resolvedPreviewSummary,
    showEndLabels,
    resolvedMinLabel,
    resolvedMaxLabel,
    startEndText,
    endEndText,
    showTimeZone,
    resolvedTz,
  };
}
