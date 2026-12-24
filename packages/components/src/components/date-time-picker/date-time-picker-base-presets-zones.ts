import { type WarDateTimePickerTimePanel } from './plugins.js';
import { handlePresetContext, handlePresetLabel, handlePresetAllowed, handleChoosePreset, handlePreviewPreset } from './date-time-picker-presets.js';
import { getDateTimePickerHost } from './date-time-picker-host.js';
import { type WarDateTimePickerPreset } from './presets.js';
import { formatDay } from './date-time-picker-formatting.js';
import { emitCombined } from './date-time-picker-combined-value.js';
import { handleCommitCompareText } from './date-time-picker-comparison.js';
import { getResolvedDisplayTimeZone, getPreservedOffset, handlePickWallTime, handleChooseOverlap, setZoneInstant, handleAnnounceZone, handleZoneInstant, getZones, syncZoneConfig } from './date-time-picker-time-zones.js';
import { type WarDateTimePickerRange } from './range-selection.js';
import { type WarDateTimePickerTimeViolation } from './range-time.js';
import { type WarDayMeta } from './range-annotations.js';
import { getNextDateTimePickerId } from './date-time-picker-render.js';
import { DateTimeModel } from '@warlockcode/warui-core/datetime/model';
import { getValue, setValue, handleClear, handleCommit, getResolvedValueType } from './date-time-picker-value.js';
import { getInputText } from './date-time-picker-text-input.js';
import { handleEnterParts } from './date-time-picker-segments.js';
import { getTime, setTime, focusColumn } from './date-time-picker-time-panel.js';
import { handleSelectDate } from './date-time-picker-day-selection.js';
import { handleSelection, type WarDateTimePickerSelectable, type WarDateTimePickerSelectOptions } from './date-time-picker-selection-api.js';
import { type ValueType } from '@warlockcode/warui-core/datetime/codec';
import { getValidity } from './date-time-picker-validation.js';
import { WarElement } from '../../base/war-element.js';

/** Presets, combined actions, display zone and emit-state behavior of the date-time picker. */
export class DateTimePickerPresetsZonesBase extends WarElement {
  protected timePanelPart: WarDateTimePickerTimePanel | undefined;

  protected getPresetContext() { return handlePresetContext(getDateTimePickerHost(this)); }

  protected getPresetLabel(preset: WarDateTimePickerPreset): string { return handlePresetLabel(getDateTimePickerHost(this), preset); }

  protected isPresetAllowed(range: { start: string; end: string }): boolean { return handlePresetAllowed(getDateTimePickerHost(this), range); }

  protected handleChoosePreset(id: string): void { handleChoosePreset(getDateTimePickerHost(this), id); }

  protected handlePreviewPreset(range: { start: string; end: string } | null | undefined,): void { handlePreviewPreset(getDateTimePickerHost(this), range); }

  protected formatDay(day: string | null): string { return formatDay(getDateTimePickerHost(this), day); }

  protected emitCombined(reason: string): void { emitCombined(getDateTimePickerHost(this), reason); }

  protected handleCommitCompareText(text: string): void { handleCommitCompareText(getDateTimePickerHost(this), text); }

  /** The IANA zone dates are shown in, after aliases and the fallback. */
  get resolvedDisplayTimeZone(): string { return getResolvedDisplayTimeZone(getDateTimePickerHost(this)); }

  /** The offset (minutes) kept from the inbound value in `offset` mode. */
  get preservedOffset(): number | null { return getPreservedOffset(getDateTimePickerHost(this)); }

  /** Commits a wall-clock time in the display zone under `gapPolicy` and `overlapPolicy`. */
  pickWallTime(wall: number): void { handlePickWallTime(getDateTimePickerHost(this), wall); }

  /** Answers the repeated-time prompt of `overlapPolicy="prompt"`. */
  chooseOverlap(which: 'earlier' | 'later'): void { handleChooseOverlap(getDateTimePickerHost(this), which); }

  setZoneInstant(instant: number, overlap?: 'earlier' | 'later'): void { setZoneInstant(getDateTimePickerHost(this), instant, overlap); }

  announceZone(text: string): void { handleAnnounceZone(getDateTimePickerHost(this), text); }

  zoneInstant(): number | null { return handleZoneInstant(getDateTimePickerHost(this)); }

  protected get zones() { return getZones(getDateTimePickerHost(this)); }

  protected syncZoneConfig(): void { syncZoneConfig(getDateTimePickerHost(this)); }

  protected readonly focusRingApplied = new Set<string>();

  protected lastEmitted: WarDateTimePickerRange | undefined;

  protected internalRange = false;

  protected holdTimer: ReturnType<typeof setTimeout> | undefined;

  protected autoTimer: ReturnType<typeof setInterval> | undefined;

  protected slideKey: string | undefined;

  protected slideCount = 0;

  protected timeProblem: WarDateTimePickerTimeViolation | undefined;

  protected presetPreviewRange: { start: string; end: string } | undefined;

  protected pinned: string[] = [];

  protected recent: string[] = [];

  protected narrowPresets = false;

  protected comparePicking: string | undefined;

  protected combinedSnapshot: string | undefined;

  protected loadedMeta = new Map<string, WarDayMeta>();

  protected metaMonths = new Set<string>();

  protected metaPending = false;

  protected metaAbort: AbortController | undefined;

  protected tipDay: string | undefined;

  protected tipText = new Map<string, string>();

  protected tipTimer: ReturnType<typeof setTimeout> | undefined;

  protected tipAbort: AbortController | undefined;

  protected resolved = new Map<
    string,
    { key: string; meta: WarDayMeta | undefined }
  >();

  protected holidayCache = new Map<number, Record<string, string>>();

  protected past: WarDateTimePickerRange[] = [];

  protected future: WarDateTimePickerRange[] = [];

  protected shiftAnchor: number | undefined;

  protected narrow = false;

  protected panelObserver: ResizeObserver | undefined;

  protected readonly internals =
    typeof this.attachInternals === 'function'
      ? this.attachInternals()
      : undefined;

  protected readonly uid = `war-date-time-picker-${getNextDateTimePickerId()}`;

  protected model: DateTimeModel | undefined;

  /** The committed value in the emitted type (never uncommitted text). */
  getValue(): unknown { return getValue(getDateTimePickerHost(this)); }

  getInputText(): string { return getInputText(getDateTimePickerHost(this)); }

  setValue(value: unknown, options: { silent?: boolean; commit?: boolean } = {},): boolean { return setValue(getDateTimePickerHost(this), value, options); }

  /**
   * Enters partial wall-clock parts as typing would. Missing parts come from the current value,
   * or from `referenceDate` (or now) while the picker is empty.
   */
  enterParts(parts: { year?: number; month?: number; day?: number; hour?: number; minute?: number; second?: number; millisecond?: number; }): boolean { return handleEnterParts(getDateTimePickerHost(this), parts); }

  /** Time of day of the value as HH:mm:ss, or null while empty. */
  getTime(): string | null { return getTime(getDateTimePickerHost(this)); }

  /** Sets the time of day from "HH:mm" or "HH:mm:ss". A bad time emits `invalid` and changes nothing. */
  setTime(time: string): boolean { return setTime(getDateTimePickerHost(this), time); }

  /** Moves focus to the Hours, Minutes or Seconds column. */
  focusColumn(name: 'hour' | 'minute' | 'second'): boolean { return focusColumn(getDateTimePickerHost(this), name); }

  /** Picks a calendar date as if the user chose it, applying `defaultTime` or the current time. */
  selectDate(date: { year: number; month: number; day: number }): boolean { return handleSelectDate(getDateTimePickerHost(this), date); }

  /** Selects a day, or both ends of a range, under the rules a click follows. A `Date` is its day on this machine. */
  select(value: WarDateTimePickerSelectable, options?: WarDateTimePickerSelectOptions): boolean { return handleSelection(getDateTimePickerHost(this), 'select', value, options); }

  /** Takes a day out of the selection. */
  deselect(value: WarDateTimePickerSelectable, options?: WarDateTimePickerSelectOptions): boolean { return handleSelection(getDateTimePickerHost(this), 'deselect', value, options); }

  /** Empties the selection of any mode. */
  clearSelection(options?: WarDateTimePickerSelectOptions): boolean { return handleSelection(getDateTimePickerHost(this), 'clear', undefined, options); }

  clear(options: { silent?: boolean } = {}): boolean { return handleClear(getDateTimePickerHost(this), options); }

  commit(): boolean { return handleCommit(getDateTimePickerHost(this)); }

  /** The resolved value type, once `auto` detection has seen a value. */
  get resolvedValueType(): ValueType | undefined { return getResolvedValueType(getDateTimePickerHost(this)); }

  get validity(): ValidityState | undefined { return getValidity(getDateTimePickerHost(this)); }
}
