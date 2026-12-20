import type { MonthYearPickerHost } from './month-year-picker-host.js';
import {
  type WarMonthYearPickerNavDirection,
  mypFormatYearMonth,
} from './month-year-picker-nav.js';
import {
  rangePointToIndex,
  type WarMonthYearPickerRangePoint,
  parseRangePointInput,
  type WarMonthYearPickerRangeValue,
} from './month-year-picker-range.js';
import { _gridColumns } from './month-year-picker-cell-focus.js';
import { _canNavigateToYear, _canNavigateToYearRange } from './month-year-picker-view-stepping.js';
import { getActiveRange, getValidateRangeCandidate, _syncRangeInputsFromValue } from './month-year-picker-range-state.js';
import { getCommitRange, _setHoverPoint, _computePreviewRange } from './month-year-picker-range-commit.js';
import { _handleRangeCellPick, getStartNewDraftRange } from './month-year-picker-range-draft.js';

/** Executes _handlePanelNav for WarMonthYearPicker. */
export function _handlePanelNav(
  host: MonthYearPickerHost,
  panelIndex: number,
  delta: number,
): void {
  if (host.granularity === 'year') {
    const perPage = Math.max(1, host.yearsPerPage);
    if (host.panelNavigation === 'linked' || host.panels === 1) {
      const nextLeft = host._pageStartYear + delta * perPage;
      if (!_canNavigateToYearRange(host, nextLeft, nextLeft + perPage - 1)) {
        return;
      }
      host._pageStartYear = nextLeft;
      host._rightPageStartYear = nextLeft + perPage;
      host._emit('war-panel-view-change', { panelIndex, period: nextLeft });
    } else if (panelIndex === 0) {
      const nextLeft = host._pageStartYear + delta * perPage;
      if (nextLeft >= host._rightPageStartYear) return;
      host._pageStartYear = nextLeft;
      host._emit('war-panel-view-change', { panelIndex: 0, period: nextLeft });
    } else {
      const nextRight = host._rightPageStartYear + delta * perPage;
      if (nextRight <= host._pageStartYear) return;
      host._rightPageStartYear = nextRight;
      host._emit('war-panel-view-change', {
        panelIndex: 1,
        period: nextRight,
      });
    }
    return;
  }

  // Month granularity
  const navDir: WarMonthYearPickerNavDirection = delta >= 0 ? 'next' : 'prev';
  if (host.panelNavigation === 'linked' || host.panels === 1) {
    const nextLeft = host.viewYear + delta;
    if (!_canNavigateToYear(host, nextLeft)) return;
    applyViewYear(host, nextLeft, panelIndex, navDir);
  } else if (panelIndex === 0) {
    const nextLeft = host.viewYear + delta;
    if (nextLeft >= host._rightPanelYear) return;
    if (!_canNavigateToYear(host, nextLeft)) return;
    applyViewYearForHandlePanelNav(host, nextLeft, navDir);
  } else {
    const nextRight = host._rightPanelYear + delta;
    if (nextRight <= host.viewYear) return;
    if (!_canNavigateToYear(host, nextRight)) return;
    applyRightPanelYear(host, nextRight, navDir);
  }
}
/** Applies right panel year for _handlePanelNav. */
function applyRightPanelYear(host: MonthYearPickerHost, nextRight: number, navDir: string) {
  host._rightPanelYear = nextRight;
  host._emit('war-panel-view-change', { panelIndex: 1, period: nextRight });
  host._emit('war-navigate', {
    panelIndex: 1,
    direction: navDir,
    kind: 'step',
    view: host._internalView,
    viewYear: nextRight,
    viewDate: mypFormatYearMonth(nextRight, 1),
  });
}

/** Applies view year for handle panel nav for _handlePanelNav. */
function applyViewYearForHandlePanelNav(host: MonthYearPickerHost, nextLeft: number, navDir: string) {
  host.viewYear = nextLeft;
  host._emit('war-panel-view-change', { panelIndex: 0, period: nextLeft });
  host._emit('war-navigate', {
    panelIndex: 0,
    direction: navDir,
    kind: 'step',
    view: host._internalView,
    viewYear: nextLeft,
    viewDate: mypFormatYearMonth(nextLeft, 1),
  });
}

/** Applies view year for _handlePanelNav. */
function applyViewYear(host: MonthYearPickerHost, nextLeft: number, panelIndex: number, navDir: string) {
  host.viewYear = nextLeft;
  host._rightPanelYear = nextLeft + 1;
  host._emit('war-panel-view-change', { panelIndex, period: nextLeft });
  host._emit('war-navigate', {
    panelIndex,
    direction: navDir,
    kind: 'step',
    view: host._internalView,
    viewYear: nextLeft,
    viewDate: mypFormatYearMonth(nextLeft, 1),
  });
}

/** Executes _handleRangeGridKeyDown for WarMonthYearPicker. */
export function _handleRangeGridKeyDown(
  host: MonthYearPickerHost,
  event: KeyboardEvent,
  panelIndex: number,
): void {
  if (event.key === 'Escape') {
    event.preventDefault();
    if (host._draftRange) {
      // Restore previous committed value
      host._draftRange = null;
      host._hoverPoint = null;
      _syncRangeInputsFromValue(host);
      host._emit('war-hover-range-change', { range: null });
    } else {
      host.hide('escape');
    }
    return;
  }

  const panelYear = panelIndex === 0 ? host.viewYear : host._rightPanelYear;
  const current = host._focusedRangePoint ?? {
    year:
      host.granularity === 'year'
        ? panelIndex === 0
          ? host._pageStartYear
          : host._rightPageStartYear
        : panelYear,
    month: 1,
  };

  const cols = host.granularity === 'year' ? 4 : _gridColumns(host);
  let delta = 0;
  if (event.key === 'ArrowRight') delta = 1;
  else if (event.key === 'ArrowLeft') delta = -1;
  else if (event.key === 'ArrowDown') delta = cols;
  else if (event.key === 'ArrowUp') delta = -cols;

  if (delta !== 0) {
    computeIdxForHandleRangeGridKeyDown(event, current, host, delta);
    return;
  }

  if (event.key === 'Enter' || event.key === ' ') {
    event.preventDefault();
    _handleRangeCellPick(host, current);
  }
}
/** Computes idx for handle range grid key down for _handleRangeGridKeyDown. */
function computeIdxForHandleRangeGridKeyDown(event: KeyboardEvent, current: WarMonthYearPickerRangePoint, host: MonthYearPickerHost, delta: number) {
  event.preventDefault();
  const idx = rangePointToIndex(current, host.granularity) + delta;
  const nextPt: WarMonthYearPickerRangePoint = host.granularity === 'year'
    ? { year: idx, month: 1 }
    : {
      year: Math.floor(idx / 12),
      month: (((idx % 12) + 12) % 12) + 1,
    };

  if (event.shiftKey) {
    if (!host._draftRange) {
      getStartNewDraftRange(host, current);
    }
    const preview = _computePreviewRange(host, 
      host._draftRange!.start!,
      nextPt
    );
    if (preview && host.isRangeValid(preview)) {
      host._focusedRangePoint = nextPt;
      _setHoverPoint(host, nextPt);
    } else if (preview) {
      host._emit('war-range-rejected', {
        reason: 'span-limit',
        attempted: preview,
      });
    }
  } else {
    host._focusedRangePoint = nextPt;
    if (host.granularity === 'month' && nextPt.year !== host.viewYear) {
      if (host.panels === 1 || nextPt.year < host.viewYear) {
        host.viewYear = nextPt.year;
      } else if (nextPt.year > host._rightPanelYear) {
        host.viewYear = nextPt.year - 1;
      }
    }
    if (host._draftRange?.start && host._draftRange.end === null) {
      _setHoverPoint(host, nextPt);
    }
  }
}

/** Executes _handleRangeInputCommit for WarMonthYearPicker. */
export function _handleRangeInputCommit(
  host: MonthYearPickerHost,
  field: 'start' | 'end',
): void {
  const { raw, cur } = computeRaw(field, host);

  if (!raw) {
    if (field === 'end' && host.allowOpenEnd && cur.start) {
      host.commitOpenRange('end');
      return;
    }
    if (field === 'start' && host.allowOpenStart && cur.end) {
      host.commitOpenRange('start');
      return;
    }
    _setRangeInputError(host, field, raw, 'Required');
    return;
  }

  const parsed = parseRangePointInput(raw, host.granularity, field === 'end');
  if (!parsed) {
    _setRangeInputError(host, field, raw, 'Invalid format');
    return;
  }

  const candidate: WarMonthYearPickerRangeValue =
    field === 'start'
      ? { start: parsed, end: cur.end }
      : { start: cur.start, end: parsed };

  if (candidate.start && candidate.end) {
    const check = getValidateRangeCandidate(host, candidate);
    if (!check.ok) {
      _setRangeInputError(host, field, raw, check.reason ?? 'Invalid range');
      return;
    }
    getCommitRange(host, candidate, check.disabledInSpan);
  } else if (candidate.start && !candidate.end && host.allowOpenEnd) {
    getCommitRange(host, candidate);
  } else if (!candidate.start && candidate.end && host.allowOpenStart) {
    getCommitRange(host, candidate);
  } else {
    host._draftRange = candidate;
    _syncRangeInputsFromValue(host);
  }
}
/** Computes raw for _handleRangeInputCommit. */
function computeRaw(field: string, host: MonthYearPickerHost) {
  const raw = field === 'start'
    ? host._rangeStartInput.trim()
    : host._rangeEndInput.trim();
  const cur = host._draftRange ??
    getActiveRange(host) ?? { start: null, end: null };
  return { raw, cur };
}

/** Executes _setRangeInputError for WarMonthYearPicker. */
export function _setRangeInputError(
  host: MonthYearPickerHost,
  field: 'start' | 'end',
  raw: string,
  reason: string,
): void {
  if (field === 'start') host._rangeStartError = reason;
  else host._rangeEndError = reason;
  host._emit('war-input-error', { field, raw, reason });
}
