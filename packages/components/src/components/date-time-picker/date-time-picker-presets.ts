import { startOfDay } from '@warlockcode/warui-core/datetime/period';
import type { DateTimePickerHost } from './date-time-picker-host.js';
import { DAY_MS, dayProblem, dayWall, isoDay } from './day-rules.js';
import { swipeDirection } from './gestures.js';
import { html, nothing } from 'lit';
import { resolvePreset, sameRange, toPresets } from './presets.js';
import type { WarDateTimePickerPreset } from './presets.js';
import { rangeViolation } from './range-selection.js';
import { constraintPreset } from './time-rules.js';
import type { WarDateTimePickerConstraintPreset } from './time-rules.js';
import { handleWarnOnce } from './date-time-picker-validation.js';
import { handleRangeRules } from './date-time-picker-range-validation.js';
import { handleRules } from './date-time-picker-constraints.js';
import { handleSelectedDay } from './date-time-picker-day-selection.js';
import { handleWriteRange } from './date-time-picker-range-values.js';
import { handleWriteUrl } from './date-time-picker-url-state.js';
import { handleRtlSign } from './date-time-picker-popup-position.js';
import { formatTodayWall } from './date-time-picker-formatting.js';
import { handleSystem } from './date-time-picker-api-events.js';

/** Executes presetValues for WarDateTimePicker. */
export function handlePresetValues(host: DateTimePickerHost): WarDateTimePickerConstraintPreset | undefined {
  const name = host.constraintPreset;
  const found = constraintPreset(name);
  if (name && name !== 'none' && name !== 'custom' && !found)
    handleWarnOnce(host, `preset-${name}`, `WarDateTimePicker: unknown constraintPreset "${name}"; no constraints applied.`);
  return found;
}

/** Executes presetAllowed for WarDateTimePicker. */
export function handlePresetAllowed(host: DateTimePickerHost, range: { start: string; end: string }): boolean {
  const first = dayWall(range.start) ?? 0;
  if (host.selection === 'range')
    return rangeViolation(range, handleRangeRules(host)) === undefined &&
      !dayProblem(first, handleRules(host)) &&
      !dayProblem(dayWall(range.end) ?? 0, handleRules(host))
      ? true
      : false;
  return (
    !dayProblem(first, handleRules(host)) &&
    !host.blocked(first, first + DAY_MS - 1)
  );
}

/** Executes getActivePreset for WarDateTimePicker. */
export function getActivePreset(host: DateTimePickerHost): string | undefined {
  if (host.relativeValue) return host.relativeValue;
  const day = handleSelectedDay(host);
  const current =
    host.selection === 'range'
      ? host.rangeValue
      : day
        ? { start: day, end: day }
        : undefined;
  return host.getPresetList().find((p) => {
    const range = resolvePreset(p, handlePresetContext(host));
    return range && sameRange(current, range);
  })?.id;
}

/** Executes applyPreset for WarDateTimePicker. */
export function applyPreset(host: DateTimePickerHost, id: string): boolean {
  let range = host.getPresetRange(id);
  if (range && host.presetInvalidBehavior === 'clamp')
    range = handleClampPresetRange(host, range);
  if (!range || host.locked || !handlePresetAllowed(host, range)) return false;
  if (host.recentPresets) {
    host.recent = [id, ...host.recent.filter((r) => r !== id)].slice(
      0,
      host.recentLimit ?? 3,
    );
    handleSavePresetState(host);
  }
  if (!host.emit('before-preset', { id, ...range }, { cancelable: true }))
    return false;
  host.staged = undefined;
  if (host.presetValueMode === 'relative') host.relativeValue = id;
  handleWriteRange(host, range);
  host.emit('preset-select', { id, ...range });
  handleWriteUrl(host);
  return true;
}

/** Handles onPresetKey callback for WarDateTimePicker. */
export function handlePresetKey(host: DateTimePickerHost, event: KeyboardEvent): void {
  const buttons = [
    ...(event.currentTarget as HTMLElement).querySelectorAll<HTMLElement>(
      'button[data-preset]',
    ),
  ];
  const at = buttons.indexOf(event.target as HTMLElement);
  const step = ['ArrowDown', 'ArrowRight'].includes(event.key)
    ? 1
    : ['ArrowUp', 'ArrowLeft'].includes(event.key)
      ? -1
      : 0;
  if (step && at >= 0) {
    event.preventDefault();
    buttons[(at + step + buttons.length) % buttons.length]?.focus();
    return;
  }
  const hit = host.getPresetList().find((p) => p.key === event.key);
  if (hit) {
    event.preventDefault();
    host.applyPreset(hit.id);
  }
}

/** Executes choosePreset for WarDateTimePicker. */
export function handleChoosePreset(host: DateTimePickerHost, id: string): void {
  if (host.presetApply !== 'staged') {
    if (host.applyPreset(id) && host.closeOnSelect) host.hide();
    return;
  }
  host.staged = id;
  const range = host.getPresetRange(id);
  if (range) host.cursor = dayWall(range.end) ?? host.cursor;
}

/** Executes previewPreset for WarDateTimePicker. */
export function handlePreviewPreset(host: DateTimePickerHost, range: { start: string; end: string } | null | undefined,): void {
  if (!host.presetPreview) return;
  host.presetPreviewRange = range ?? undefined;
  host.emit('preset-preview', { range: range ?? null });
  host.requestUpdate();
}

/** Executes renderPresetDropdown for WarDateTimePicker. */
export function renderPresetDropdown(host: DateTimePickerHost) {
  return host.renderFeature('presets', 'dropdown');
}

/** Executes renderPresets for WarDateTimePicker. */
export function renderPresets(host: DateTimePickerHost) {
  return host.renderFeature('presets');
}

/** Executes withPresets for WarDateTimePicker. */
export function handleWithPresets(host: DateTimePickerHost, body: unknown) {
  const placement = host.presetPlacement ?? host.presetLayout ?? 'side';
  const layout =
    host.narrowPresets && host.presetBreakpoint ? 'dropdown' : placement;
  if (!host.presets?.length || layout === 'hidden') return body;
  if (layout === 'dropdown' || layout === 'top')
    return html`<div class="with-presets" data-preset-layout=${layout}>
      ${layout === 'dropdown' ? renderPresetDropdown(host) : host.renderPresets()}${body}
    </div>`;
  const calendar = host.presetCompact && !host.customOpen ? nothing : body;
  return html`<div class="with-presets" data-preset-layout=${layout}>
    ${layout === 'side' ? host.renderPresets() : nothing}${calendar}${
      layout === 'footer' ? host.renderPresets() : nothing
    }
  </div>`;
}

/** Handles onPanelDown callback for WarDateTimePicker. */
export function handlePanelDown(host: DateTimePickerHost, event: PointerEvent): void {
  host.pointerStart = { x: event.clientX, y: event.clientY };
}

/** Handles onPanelUp callback for WarDateTimePicker. */
export function handlePanelUp(host: DateTimePickerHost, event: PointerEvent): void {
  const start = host.pointerStart;
  host.pointerStart = undefined;
  if (!start || event.pointerType === 'mouse') return;
  const way = swipeDirection(
    event.clientX - start.x,
    event.clientY - start.y,
  );
  const fromGrabber = (event.target as Element).matches?.('[part=grabber]');
  if (way === 'down' && host.swipeDismiss && fromGrabber) host.hide();
  else if (host.swipeNavigation && (way === 'left' || way === 'right'))
    host.navigate(
      (way === 'left') !== handleRtlSign(host) < 0 ? 'next' : 'previous',
    );
}

/** Executes presetContext for WarDateTimePicker. */
export function handlePresetContext(host: DateTimePickerHost) {
  return {
    today: isoDay(formatTodayWall(host)),
    weekStartsOn: handleSystem(host).weekStartsOn,
    fiscalStart: host.fiscalYearStartMonth,
    includeToday: !host.presetExcludeToday,
  };
}

/** Executes presetList for WarDateTimePicker. */
export function handlePresetList(host: DateTimePickerHost): WarDateTimePickerPreset[] {
  const today = isoDay(formatTodayWall(host));
  const all = toPresets(host.presets ?? []).filter(
    (p) => !p.hidden && (!p.when || p.when(today)),
  );
  if (!host.pinnablePresets && !host.recentPresets) return all;
  const rank = (p: WarDateTimePickerPreset): number => {
    const pin = host.pinned.indexOf(p.id);
    if (pin >= 0) return pin;
    const rec = host.recent.indexOf(p.id);
    return rec >= 0 && host.recentPresets ? 1000 + rec : 5000;
  };
  return [...all].sort((a, b) => rank(a) - rank(b));
}

/** Executes togglePinnedPreset for WarDateTimePicker. */
export function togglePinnedPreset(host: DateTimePickerHost, id: string): void {
  host.pinned = host.pinned.includes(id)
    ? host.pinned.filter((p) => p !== id)
    : [...host.pinned, id];
  handleSavePresetState(host);
  host.emit('pinned-change', { pinned: [...host.pinned] });
  host.requestUpdate();
}

/** Executes savePresetState for WarDateTimePicker. */
export function handleSavePresetState(host: DateTimePickerHost): void {
  if (!host.presetStorage) return;
  try {
    localStorage.setItem(
      host.presetStorage,
      JSON.stringify({ pinned: host.pinned, recent: host.recent }),
    );
  } catch {
    /* storage unavailable: stay in memory */
  }
}

/** Executes loadPresetState for WarDateTimePicker. */
export function loadPresetState(host: DateTimePickerHost): void {
  if (!host.presetStorage) return;
  try {
    const data = JSON.parse(
      localStorage.getItem(host.presetStorage) ?? '{}',
    ) as {
      pinned?: string[];
      recent?: string[];
    };
    host.pinned = data.pinned ?? [];
    host.recent = data.recent ?? [];
  } catch {
    /* ignore corrupt storage */
  }
}

/** Executes validatePreset for WarDateTimePicker. */
export function handleValidatePreset(host: DateTimePickerHost, id: string): string | undefined {
  const range = host.getPresetRange(id);
  if (!range) return 'unresolved';
  if (host.selection === 'range') {
    const v = rangeViolation(range, handleRangeRules(host));
    if (v) return v;
  }
  return handlePresetAllowed(host, range) ? undefined : 'disabled-inside';
}

/** Executes presetRange for WarDateTimePicker. */
export function handlePresetRange(host: DateTimePickerHost, id: string) {
  const preset = host.getPresetList().find((p) => p.id === id) ?? {
    id,
    expression: id,
  };
  return resolvePreset(preset, handlePresetContext(host));
}

/** Executes presetLabel for WarDateTimePicker. */
export function handlePresetLabel(host: DateTimePickerHost, preset: WarDateTimePickerPreset): string {
  if (preset.label) return preset.label;
  const [head, count, unit] = (preset.expression ?? preset.id).split(':');
  if (head === 'last' && unit)
    return host.text(`last:${unit}`, { count: Number(count) });
  return host.text(preset.expression ?? preset.id);
}

/** Executes clampPresetRange for WarDateTimePicker. */
export function handleClampPresetRange(host: DateTimePickerHost, range: { start: string; end: string }): { start: string; end: string; } {
  const limits = host.model?.limits;
  let { start, end } = range;
  if (limits?.min !== undefined) {
    const lo = isoDay(startOfDay(host.model!.toWall(limits.min)));
    if (start < lo) start = lo;
    if (end < lo) end = lo;
  }
  if (limits?.max !== undefined) {
    const hi = isoDay(startOfDay(host.model!.toWall(limits.max)));
    if (end > hi) end = hi;
    if (start > hi) start = hi;
  }
  return { start, end };
}
