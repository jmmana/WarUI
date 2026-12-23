import { parseTokens } from '@warlockcode/warui-core/datetime/format';
import { SegmentEditor } from '@warlockcode/warui-core/datetime/segments';
import { getTwoDigitYearOptions, handleNowWall, handleSelectedWall } from './date-time-picker-formatting.js';
import type { DateTimePickerHost } from './date-time-picker-host.js';
import { getFormatLocale, handleMeridiemLabelsValid } from './date-time-picker-locale.js';
import { getSegmented } from './date-time-picker-segments.js';
import { getStepMinutes } from './date-time-picker-time-limits.js';

/** Executes ensureEditor for WarDateTimePicker. */
export function handleEnsureEditor(host: DateTimePickerHost, largeStep?: Record<string, number>): SegmentEditor | undefined {
  if (!getSegmented(host)) return undefined;
  const options = {
    ...(host.locale === undefined ? {} : { locale: getFormatLocale(host) }),
    autoAdvance: host.autoAdvance,
    ...(handleMeridiemLabelsValid(host)
      ? { meridiemLabels: host.dayPeriodLabels ?? host.meridiemLabels }
      : {}),
    ...(host.meridiemParseAliases
      ? { meridiemAliases: host.meridiemParseAliases }
      : {}),
    segmentWrap: host.segmentOverflow
      ? host.segmentOverflow === 'carry'
        ? ('roll' as const)
        : host.segmentOverflow
      : host.segmentWrap,
    minuteStep: getStepMinutes(host) ?? 1,
    secondStep: host.secondStep,
    ...(host.pageStep === undefined && !largeStep ? {} : { pageStep: { ...host.pageStep, ...largeStep } }),
    expandYear: (yy: number) =>
      parseTokens(String(yy).padStart(2, '0'), 'yy', {
        twoDigitYear: getTwoDigitYearOptions(host),
      })?.year,
    bounds: handleWallBounds(host),
    reference: () => handleSelectedWall(host) ?? handleNowWall(host),
  };
  if (!host.editor || host.editorPattern !== host.effectiveFormat) {
    host.editorPattern = host.effectiveFormat;
    host.editor = new SegmentEditor(host.effectiveFormat, options);
    host.segDirty = false;
    syncEditor(host);
  } else host.editor.configure(options);
  return host.editor;
}

/** Executes wallBounds for WarDateTimePicker. */
export function handleWallBounds(host: DateTimePickerHost): { min?: number; max?: number } {
  const limits = host.model?.limits ?? {};
  return {
    ...(limits.min === undefined || !host.model
      ? {}
      : { min: host.model.toWall(limits.min) }),
    ...(limits.max === undefined || !host.model
      ? {}
      : { max: host.model.toWall(limits.max) }),
  };
}

/** Executes syncEditor for WarDateTimePicker. */
export function syncEditor(host: DateTimePickerHost): void {
  if (!host.editor) return;
  const active = host.editor.active;
  host.editor.load(handleSelectedWall(host) ?? null);
  host.editor.active = active;
  host.segDirty = false;
}
