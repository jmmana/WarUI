import type { MonthYearPickerHost } from './month-year-picker-host.js';
import {
  type WarMonthYearPickerRangePoint,
  compareRangePoints,
  normalizePointForGranularity,
  snapRangeToStep,
} from './month-year-picker-range.js';
import { getActiveRange, getValidateRangeCandidate, _isRangePointDisabled, _announceRange, _syncRangeInputsFromValue } from './month-year-picker-range-state.js';
import { getCommitRange } from './month-year-picker-range-commit.js';

type RangePoint = WarMonthYearPickerRangePoint;
type EndpointEdit = { nextStart: RangePoint; nextEnd: RangePoint; swapped: boolean };

/** Snaps, validates and commits a range candidate, emitting rejection or swap events. */
function getCommitRangeCandidate(
  host: MonthYearPickerHost,
  start: RangePoint,
  end: RangePoint,
  swapped: boolean,
): void {
  const candidate = snapRangeToStep(
    { start, end },
    host.spanStep,
    host.stepAnchorMonth,
    host.granularity,
  );
  const check = getValidateRangeCandidate(host, candidate);
  if (!check.ok) {
    host._emit('war-range-rejected', {
      reason: check.reason ?? 'invalid',
      attempted: candidate,
    });
    return;
  }
  if (swapped && candidate.start && candidate.end) {
    host._emit('war-range-swapped', {
      start: candidate.start,
      end: candidate.end,
    });
  }
  getCommitRange(host, candidate, check.disabledInSpan);
}

/** Computes the range after moving the start endpoint; null when handled by reject or reset. */
function getEditStartEndpoint(
  host: MonthYearPickerHost,
  rawPt: RangePoint,
  curStart: RangePoint,
  curEnd: RangePoint,
): EndpointEdit | null {
  const cmp = compareRangePoints(rawPt, curEnd, host.granularity);
  if (cmp <= 0) {
    const nextStart = normalizePointForGranularity(rawPt, host.granularity, false);
    return { nextStart, nextEnd: curEnd, swapped: false };
  }
  if (host.reverseSelection === 'reject') {
    host._emit('war-range-rejected', {
      reason: 'reversed',
      attempted: { start: rawPt, end: curEnd },
    });
    return null;
  }
  if (host.reverseSelection !== 'swap') {
    getStartNewDraftRange(host, rawPt);
    return null;
  }
  return {
    nextStart: normalizePointForGranularity(curEnd, host.granularity, false),
    nextEnd: normalizePointForGranularity(rawPt, host.granularity, true),
    swapped: true,
  };
}

/** Computes the range after moving the end endpoint; null when handled by reject or reset. */
function getEditEndEndpoint(
  host: MonthYearPickerHost,
  rawPt: RangePoint,
  curStart: RangePoint,
): EndpointEdit | null {
  const cmp = compareRangePoints(rawPt, curStart, host.granularity);
  if (cmp >= 0) {
    const nextEnd = normalizePointForGranularity(rawPt, host.granularity, true);
    return { nextStart: curStart, nextEnd, swapped: false };
  }
  if (host.reverseSelection === 'reject') {
    host._emit('war-range-rejected', {
      reason: 'reversed',
      attempted: { start: curStart, end: rawPt },
    });
    return null;
  }
  if (host.reverseSelection !== 'swap') {
    getStartNewDraftRange(host, rawPt);
    return null;
  }
  return {
    nextStart: normalizePointForGranularity(rawPt, host.granularity, false),
    nextEnd: normalizePointForGranularity(curStart, host.granularity, true),
    swapped: true,
  };
}

/** Handles a pick in endpoint editing mode (F17); true when the pick was consumed. */
function handleEndpointPick(host: MonthYearPickerHost, rawPt: RangePoint): boolean {
  const cur = getActiveRange(host);
  if (!(cur && cur.start && cur.end)) return false;
  const edit =
    host.activeEndpoint === 'start'
      ? getEditStartEndpoint(host, rawPt, cur.start, cur.end)
      : getEditEndEndpoint(host, rawPt, cur.start);
  if (edit) getCommitRangeCandidate(host, edit.nextStart, edit.nextEnd, edit.swapped);
  return true;
}

/** Executes _handleRangeCellPick for WarMonthYearPicker. */
export function _handleRangeCellPick(
  host: MonthYearPickerHost,
  rawPt: WarMonthYearPickerRangePoint,
): void {
  if (_isRangePointDisabled(host, rawPt)) {
    host._emit('war-range-rejected', {
      reason: 'out-of-bounds',
      attempted: rawPt,
    });
    return;
  }

  // Endpoint editing mode (F17)
  if (host.editMode === 'endpoint' && handleEndpointPick(host, rawPt)) return;

  // Standard 2-click flow: idle / committed -> start-picked -> committed
  if (!host._draftRange || host._draftRange.end !== null) {
    getStartNewDraftRange(host, rawPt);
    return;
  }

  const startPt = host._draftRange.start!;
  const cmp = compareRangePoints(rawPt, startPt, host.granularity);
  let finalStart = normalizePointForGranularity(startPt, host.granularity, false);
  let finalEnd = normalizePointForGranularity(rawPt, host.granularity, true);
  let swapped = false;

  if (cmp < 0) {
    if (host.reverseSelection === 'reject') {
      host._emit('war-range-rejected', {
        reason: 'reversed',
        attempted: { start: startPt, end: rawPt },
      });
      return;
    }
    if (host.reverseSelection === 'reset') {
      getStartNewDraftRange(host, rawPt);
      return;
    }
    // 'swap'
    finalStart = normalizePointForGranularity(rawPt, host.granularity, false);
    finalEnd = normalizePointForGranularity(startPt, host.granularity, true);
    swapped = true;
  }

  getCommitRangeCandidate(host, finalStart, finalEnd, swapped);
}
/** Executes _startNewDraftRange for WarMonthYearPicker. */
export function getStartNewDraftRange(
  host: MonthYearPickerHost,
  rawPt: WarMonthYearPickerRangePoint,
): void {
  const start = normalizePointForGranularity(rawPt, host.granularity, false);
  const snapped = snapRangeToStep(
    { start, end: null },
    host.spanStep,
    host.stepAnchorMonth,
    host.granularity,
  );
  host._draftRange = snapped;
  host._hoverPoint = null;
  _syncRangeInputsFromValue(host);
  host._emit('war-range-start-change', { start: snapped.start });
  host._emit('war-range-change', { range: snapped });
  _announceRange(host, 'start', snapped);
}
