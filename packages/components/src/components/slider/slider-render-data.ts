import { html, nothing } from 'lit';
import { applyValueTemplate, isPreviewEffectMode, normalizeHistogram, resolvePreviewEffectCss } from './slider-model.js';
import { sampleSliderSeries, sanitizeSliderSeries } from './slider-reliability.js';
import type { SliderHost } from './slider-host.js';

import type { CoreRenderContext } from './slider-render-context.js';
import { formatRawValue } from './slider-format.js';

/** Computes histogram, preview, end labels, readout, and aria-describedby context for render. */
export function computeDataAndAriaContext(host: SliderHost, core: CoreRenderContext) {
  const { previewEffect, previewEffectCss } = computePreviewEffect(host, core);

  // Histogram & preview data (sanitized, sampled, and windowed for large sets).
  const histogram = computeHistogramContext(host, core);
  const { hist, hasHistogram, dataSummaryText } = histogram;
  const preview = computePreviewContext(host, core, histogram);
  const { previewItems, previewText, hasPreview, resolvedPreviewSummary } = preview;

  // End labels (SLID-A03-F11).
  const labels = computeLabelsContext(host, core);
  const { showEndLabels, resolvedMinLabel, resolvedMaxLabel, startEndText, endEndText, showTimeZone, resolvedTz, readoutPos, readoutNode } = labels;

  // Collect aria-describedby targets.
  const status = computeStatusState(host, core);
  const { isBusyState, isInvalidState, shownErrors, activeWarnings, effectiveErrorText } = status;
  const describedBy = computeDescribedBy(host, core, status, histogram, labels, preview);
  return {
    previewEffect, previewEffectCss, hist, hasHistogram, dataSummaryText,
    previewItems, previewText, hasPreview, resolvedPreviewSummary,
    showEndLabels, resolvedMinLabel, resolvedMaxLabel, startEndText,
    endEndText, showTimeZone, resolvedTz, readoutPos, readoutNode,
    isBusyState, isInvalidState, shownErrors, activeWarnings,
    effectiveErrorText, describedBy,
  };
}

/** Computes the aria-describedby ids for the thumb. */
function computeDescribedBy(host: SliderHost, core: CoreRenderContext, status: ReturnType<typeof computeStatusState>, histogram: ReturnType<typeof computeHistogramContext>, labels: ReturnType<typeof computeLabelsContext>, preview: ReturnType<typeof computePreviewContext>) {
  const { activeReason, showBubble, hasEmptyVisible, textAlternativeContent, externalDescText } = core;
  const { isBusyState, effectiveErrorText, shownErrors, activeWarnings } = status;
  const { dataSummaryText } = histogram;
  const { readoutPos, showEndLabels } = labels;
  const { resolvedPreviewSummary } = preview;
  const describedByIds: string[] = [];
  if (activeReason) describedByIds.push(host.reasonId);
  if (isBusyState || effectiveErrorText) describedByIds.push(host.loadingId);
  if (host.isPendingState) describedByIds.push(host.pendingStatusId);
  if (host.isScheduleActive) describedByIds.push(host.scheduleStatusId);
  if (shownErrors.length > 0) describedByIds.push(host.errorId);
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

/** Computes the busy, invalid, error and warning state. */
function computeStatusState(host: SliderHost, core: CoreRenderContext) {
  const { min, max } = core;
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
  const activeWarnings =
    !host.isWarningConfirmed ? host.activeWarningMessages : [];
  const effectiveErrorText =
    host.boundaryErrorState?.message ||
    host.loadingError ||
    host.deviceErrorText ||
    (host.submitStatus === 'error' ? host.submitMessage : '') ||
    (host.errorState ? host.getMessage('sliderErrorBoundary') : '');
  return { isBusyState, isInvalidState, shownErrors, activeWarnings, effectiveErrorText };
}

/** Computes the end labels, time zone badge and value readout. */
function computeLabelsContext(host: SliderHost, core: CoreRenderContext) {
  const { min, max, formatted } = core;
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
  const readoutNode =
    readoutPos !== 'none'
      ? html`<output
          class="readout"
          part="readout"
          id=${host.readoutId}
          data-position=${readoutPos}
          >${host.renderBidi(
            formatted,
            host.formatVisualText(formatted, { translated: true }),
          )}</output
        >`
      : nothing;
  return { showEndLabels, resolvedMinLabel, resolvedMaxLabel, startEndText, endEndText, showTimeZone, resolvedTz, readoutPos, readoutNode };
}

/** Computes the preview items, text and summary. */
function computePreviewContext(host: SliderHost, core: CoreRenderContext, histogram: ReturnType<typeof computeHistogramContext>) {
  const { showHeavyParts } = core;
  const { hasHistogram, hist } = histogram;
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
  const hasPreview = showHeavyParts && (previewItems.length > 0 || Boolean(previewText));

  const resolvedPreviewSummary =
    host.previewSummary ||
    (hasHistogram
      ? host.getMessage('sliderHistogramSummary', {
          count: hist.heights.length,
          peak: hist.peakIndex + 1,
        })
      : hasPreview
        ? previewText ||
          host.getMessage('sliderPreviewSummary', { count: previewItems.length })
        : '');
  return { previewItems, previewText, hasPreview, resolvedPreviewSummary };
}

/** Computes the sampled histogram and the data summary text. */
function computeHistogramContext(host: SliderHost, core: CoreRenderContext) {
  const { samplingMethod, pct, showHeavyParts, sampledMarksRes, sampledStopsRes } = core;
  const sanitizedHist = sanitizeSliderSeries(host.histogram);
  host.partialDataNotice = sanitizedHist.partial
    ? host.getMessage('sliderPartialData', {
        invalid: sanitizedHist.invalidCount,
        total: sanitizedHist.totalCount,
      })
    : '';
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
  return { hist, hasHistogram, dataSummaryText };
}

/** Resolves the preview effect and its CSS filter and opacity. */
function computePreviewEffect(host: SliderHost, core: CoreRenderContext) {
  const { min, max } = core;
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
  return { previewEffect, previewEffectCss };
}

export type DataAndAriaContext = ReturnType<typeof computeDataAndAriaContext>;
