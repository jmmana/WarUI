import { getOutsideText, getPeriodName } from './date-time-picker-period-names.js';
import { getDisabledPeriod } from './date-time-picker-period-rules.js';
import { getMaxText } from './date-time-picker-day-selection.js';
import { formatTokens } from '@warlockcode/warui-core/datetime/format';
import { periodBounds, startOfDay } from '@warlockcode/warui-core/datetime/period';
import type { ViewName } from '@warlockcode/warui-core/datetime/period';
import { cellMarks } from './cell-content.js';
import type { WarDateTimePickerCellContext } from './cell-content.js';
import type { DateTimePickerHost } from './date-time-picker-host.js';
import { dayProblem, isoDay } from './day-rules.js';
import { annotationText, heatLevel } from './range-annotations.js';
import { getFormatLocale } from './date-time-picker-locale.js';
import { styledText } from './text-formats.js';
import { getPeriodOptions } from './date-time-picker-periods.js';
import { handleSameUnit, handleUnitMode, isAnchorOutside } from './date-time-picker-period-picking.js';
import { formatTodayWall, getFormatOptions, handleNowWall } from './date-time-picker-formatting.js';
import { isEndRefused } from './range-limits.js';
import { handleRules } from './date-time-picker-constraints.js';
import { handleRangePosition } from './date-time-picker-range-position.js';
import { getAnnotated, handleHeatRange } from './date-time-picker-day-marks.js';
import { handleCompareMarks } from './date-time-picker-compare-render.js';
import { getMultiple, getSelectionMode } from './date-time-picker-multi-select.js';
import { handleWeekendDays } from './date-time-picker-week-labels.js';
import { handlePreviewLengthText } from './date-time-picker-range-preview.js';

/** Selection, focus and rule facts for one calendar cell. */
export interface CellStatus {
  selected: boolean;
  today: boolean;
  focusable: boolean;
  disabled: boolean;
  full: boolean;
  reason: { code: string; message: string } | undefined;
  ranged: ReturnType<typeof handleRangePosition> | undefined;
}

/** Annotation, heat and marker facts for one calendar cell. */
export interface CellAnnotations {
  dayIso: string | undefined;
  meta: ReturnType<DateTimePickerHost['getDayMeta']> | undefined;
  heat: ReturnType<typeof heatLevel> | undefined;
  markers: ReturnType<typeof handleCompareMarks> | undefined;
  marks: ReturnType<typeof cellMarks> | undefined;
}

/** Computes the selection, focus and rule status of one cell. */
export function computeCellStatus(host: DateTimePickerHost, view: ViewName, wall: number, outside: boolean, selected: boolean): CellStatus {
  const bounds = periodBounds(
    view === 'day' ? 'date' : handleUnitMode(host, view),
    wall,
    getPeriodOptions(host),
  );
  const found = view === 'day' ? dayProblem(wall, handleRules(host)) : undefined;
  return {
    selected,
    today:
      view === 'day'
        ? startOfDay(wall) === formatTodayWall(host)
        : handleSameUnit(host, view, wall, handleNowWall(host)),
    focusable: handleSameUnit(host, view, wall, host.cursor),
    disabled:
      host.locked ||
      host.blocked(bounds.start, bounds.end) ||
      isAnchorOutside(host, view, wall) ||
      (view === 'day' && outside && !host.selectAdjacentDays),
    full:
      view === 'day' &&
      (isEndRefused(host, isoDay(wall)) ||
        (getMultiple(host) &&
          !selected &&
          host.maxSelectionsBehavior !== 'replace-oldest' &&
          host.maxSelections !== undefined &&
          (host.selectedDates?.length ?? 0) >= host.maxSelections)),
    reason: found
      ? { code: found.code, message: host.errorMessages?.[found.code] ?? found.message }
      : getDisabledPeriod(host, view, wall),
    ranged:
      view === 'day' && getSelectionMode(host) === 'range'
        ? handleRangePosition(host, wall)
        : undefined,
  };
}

/** Computes the annotation, heat and marker facts of one cell. */
export function computeCellAnnotations(host: DateTimePickerHost, view: ViewName, wall: number): CellAnnotations {
  const dayIso = view === 'day' ? isoDay(wall) : undefined;
  const meta = dayIso && getAnnotated(host) ? host.getDayMeta(dayIso) : undefined;
  return {
    dayIso,
    meta,
    heat:
      meta?.value !== undefined && host.heatmap
        ? heatLevel(
            meta.value,
            handleHeatRange(host).min,
            handleHeatRange(host).max,
            host.heatmap,
          )
        : undefined,
    markers:
      view === 'day' &&
      getSelectionMode(host) === 'range' &&
      (host.compareEnabled || host.ranges?.length)
        ? handleCompareMarks(host, isoDay(wall))
        : undefined,
    marks:
      view === 'day'
        ? cellMarks(isoDay(wall), {
            badges: host.dayBadges,
            badgeMax: host.badgeMax,
            hideZeroBadges: host.hideZeroBadges,
            indicators: host.dayIndicators,
            categories: host.indicatorCategories,
            maxIndicators: host.maxIndicators,
            position: host.indicatorPosition,
          })
        : undefined,
  };
}

/** The full date of a day cell, in the order of the picker's locale. */
function getDayLabel(host: DateTimePickerHost, wall: number, status: CellStatus): string {
  const locale = getFormatLocale(host);
  const full = locale
    ? styledText(wall, 'full', locale, false)
    : formatTokens(wall, 'EEEE, MMMM d, yyyy', getFormatOptions(host));
  const custom = host.dayLabelFormatter?.({
    date: new Date(wall),
    iso: isoDay(wall),
    label: full,
    isToday: status.today,
    isSelected: status.selected,
    isDisabled: status.disabled || !!status.reason,
  });
  return custom || full;
}

/** Computes the accessible name read for one cell. */
export function computeCellName(host: DateTimePickerHost, view: ViewName, wall: number, label: string, status: CellStatus, meta: CellAnnotations['meta']): string {
  // A one-letter month is not a name: say the whole one.
  const dayLabel =
    view === 'day'
      ? getDayLabel(host, wall, status)
      : view === 'month' && host.monthFormat === 'narrow'
        ? formatTokens(wall, 'MMMM', getFormatOptions(host))
        : getPeriodName(host, view, wall, label);
  const part = status.ranged?.part;
  const rangeName =
    part === 'start'
      ? (host.startLabel ?? host.getUi('rangeStart', 'range start'))
      : part === 'end'
        ? (host.endLabel ?? host.getUi('rangeEnd', 'range end'))
        : part === 'middle'
          ? (host.inRangeLabel ?? host.getUi('inRange', 'in range'))
          : '';
  return [
    dayLabel,
    host.annotationAnnouncement
      ? annotationText(meta, host.dayCategories)
      : '',
    status.full ? getMaxText(host) : '',
    status.today ? (host.todayLabel ?? host.i18n.message('dtpToday')) : '',
    rangeName,
    // With `focusable` the reason is the description of the cell, not its name.
    host.disabledFocusPolicy === 'focusable' ? '' : (status.reason?.message ?? ''),
  ]
    .filter(Boolean)
    .join(', ');
}

/** Builds the render context and the description for one cell. */
export function computeCellDescription(host: DateTimePickerHost, view: ViewName, wall: number, label: string, outside: boolean, facts: { status: CellStatus; ann: CellAnnotations }): { context: WarDateTimePickerCellContext | undefined; described: string } {
  const { status, ann } = facts;
  const context: WarDateTimePickerCellContext | undefined =
    view === 'day' && (host.renderDayCell || host.getCellDescription)
      ? {
          date: new Date(wall),
          iso: isoDay(wall),
          label: host.getDigits(label),
          isToday: status.today,
          isSelected: status.selected,
          isDisabled: status.disabled || !!status.reason,
          isAdjacent: outside,
        }
      : undefined;
  const dayIso = ann.dayIso;
  const described = [
    context ? (host.getCellDescription?.(context) ?? '') : '',
    dayIso ? (host.dayDescriptionFormatter?.(dayIso) ?? '') : '',
    dayIso && host.previewDescriptionTemplate
      ? handlePreviewLengthText(host, dayIso)
      : '',
    ...(ann.marks?.words ?? []),
    outside ? getOutsideText(host, view, wall) : '',
  ]
    .filter(Boolean)
    .join(', ');
  return { context, described };
}

/** Tells whether a day cell falls on a highlighted weekend day. */
export function isWeekendCell(host: DateTimePickerHost, view: ViewName, wall: number): boolean {
  return (
    view === 'day' &&
    !!host.highlightWeekends &&
    handleWeekendDays(host).includes(new Date(wall).getUTCDay())
  );
}
