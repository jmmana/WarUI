import type { MonthYearPickerHost } from './month-year-picker-host.js';
import {
  type WarMonthYearPickerRangeValue,
  normalizePointForGranularity,
  snapRangeToStep,
  type WarMonthYearPickerRangeEndpoint,
  formatRangePointInput,
  type WarMonthYearPickerRangePoint,
  computeInclusiveSpanLength,
  rangePointsEqual,
  compareRangePoints,
} from './month-year-picker-range.js';
import { _now, _computePageStart } from './month-year-picker-mode-storage.js';
import { _isControlledRange, getActiveRange, getValidateRangeCandidate, _announceRange, _syncRangeInputsFromValue } from './month-year-picker-range-state.js';

/** Executes setRange for WarMonthYearPicker. */
export function setRange(
  host: MonthYearPickerHost,
  range: WarMonthYearPickerRangeValue | null,
): boolean {
  if (range === null) {
    host.clearRange();
    return true;
  }
  const normalized: WarMonthYearPickerRangeValue = {
    start: range.start
      ? normalizePointForGranularity(range.start, host.granularity, false)
      : null,
    end: range.end
      ? normalizePointForGranularity(range.end, host.granularity, true)
      : null,
  };
  const snapped = snapRangeToStep(
    normalized,
    host.spanStep,
    host.stepAnchorMonth,
    host.granularity,
  );
  const check = getValidateRangeCandidate(host, snapped);
  if (!check.ok) {
    host._emit('war-range-rejected', {
      reason: check.reason ?? 'invalid',
      attempted: snapped,
    });
    return false;
  }
  getCommitRange(host, snapped, check.disabledInSpan);
  return true;
}
/** Executes commitOpenRange for WarMonthYearPicker. */
export function getCommitOpenRange(
  host: MonthYearPickerHost,
  side: 'end' | 'start' | 'both' = 'end',
): boolean {
  const current = host._draftRange ?? getActiveRange(host);
  let candidate: WarMonthYearPickerRangeValue;
  if (side === 'both') {
    candidate = { start: null, end: null };
  } else if (side === 'start') {
    const endPt = current?.end ?? current?.start ?? null;
    candidate = { start: null, end: endPt };
  } else {
    const startPt = current?.start ?? null;
    candidate = { start: startPt, end: null };
  }
  const check = getValidateRangeCandidate(host, candidate);
  if (!check.ok) {
    host._emit('war-range-rejected', {
      reason: check.reason ?? 'open-range-disallowed',
      attempted: candidate,
    });
    return false;
  }
  getCommitRange(host, candidate, check.disabledInSpan);
  return true;
}
/** Executes focusEndpoint for WarMonthYearPicker. */
export function focusEndpoint(
  host: MonthYearPickerHost,
  endpoint: WarMonthYearPickerRangeEndpoint,
): void {
  host.activeEndpoint = endpoint;
  const cur = host._draftRange ?? getActiveRange(host);
  const target = endpoint === 'start' ? cur?.start : cur?.end;
  if (!target) return;
  host._focusedRangePoint = { ...target };
  if (host.granularity === 'month') {
    host.viewYear = target.year;
  } else {
    host._pageStartYear = _computePageStart(host, 
      target.year,
      host.yearsPerPage,
    );
  }
  void host.updateComplete.then(() => {
    const key = formatRangePointInput(target, host.granularity);
    const cell = host.shadowRoot?.querySelector<HTMLButtonElement>(
      `.myp-cell[data-range-key='${key}']`,
    );
    cell?.focus();
  });
}
/** Executes applyPreset for WarMonthYearPicker. */
export function applyPreset(
  host: MonthYearPickerHost,
  presetId: string,
): boolean {
  const preset = host.presets?.find((p) => p.id === presetId);
  if (!preset) return false;
  const ref = host.presetReferenceDate ?? _now(host);
  const resolved = preset.resolve(ref);
  const ok = host.setRange(resolved);
  if (ok) {
    host._emit('war-preset-select', { id: preset.id, range: resolved });
  }
  return ok;
}
/** Executes _commitRange for WarMonthYearPicker. */
export function getCommitRange(
  host: MonthYearPickerHost,
  range: WarMonthYearPickerRangeValue,
  disabledInSpan?: WarMonthYearPickerRangePoint[],
): void {
  host._draftRange = null;
  host._hoverPoint = null;
  host._rangeInvalid = false;
  if (!_isControlledRange(host)) {
    host._internalRange = {
      start: range.start ? { ...range.start } : null,
      end: range.end ? { ...range.end } : null,
    };
  }
  _syncRangeInputsFromValue(host);
  const length = computeInclusiveSpanLength(range, host.granularity);
  host._emit('war-range-change', { range });
  host._emit('war-range-commit', {
    start: range.start,
    end: range.end,
    length,
    ...(disabledInSpan && disabledInSpan.length > 0 ? { disabledInSpan } : {}),
  });
  _announceRange(host, 'commit', range);
}
/** Executes _setHoverPoint for WarMonthYearPicker. */
export function _setHoverPoint(
  host: MonthYearPickerHost,
  pt: WarMonthYearPickerRangePoint | null,
): void {
  if (!host.rangeHoverPreview) return;
  const prev = host._hoverPoint;
  if (
    (prev === null && pt === null) ||
    (prev && pt && rangePointsEqual(prev, pt, host.granularity))
  ) {
    return;
  }
  host._hoverPoint = pt;
  const draft = host._draftRange;
  if (!pt || !draft?.start || draft.end !== null) {
    host._emit('war-hover-range-change', { range: null });
    return;
  }
  const preview = _computePreviewRange(host, draft.start, pt);
  host._emit('war-hover-range-change', { range: preview });
}
/** Executes _computePreviewRange for WarMonthYearPicker. */
export function _computePreviewRange(
  host: MonthYearPickerHost,
  anchor: WarMonthYearPickerRangePoint,
  cursor: WarMonthYearPickerRangePoint,
): WarMonthYearPickerRangeValue | null {
  const cmp = compareRangePoints(cursor, anchor, host.granularity);
  if (cmp < 0 && host.reverseSelection === 'reject') {
    return null;
  }
  const raw: WarMonthYearPickerRangeValue =
    cmp < 0
      ? {
          start: normalizePointForGranularity(cursor, host.granularity, false),
          end: normalizePointForGranularity(anchor, host.granularity, true),
        }
      : {
          start: normalizePointForGranularity(anchor, host.granularity, false),
          end: normalizePointForGranularity(cursor, host.granularity, true),
        };
  return snapRangeToStep(
    raw,
    host.spanStep,
    host.stepAnchorMonth,
    host.granularity,
  );
}
