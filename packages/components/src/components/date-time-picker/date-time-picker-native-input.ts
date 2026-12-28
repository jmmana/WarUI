import { formatTokens } from '@warlockcode/warui-core/datetime/format';
import type { DateTimePickerHost } from './date-time-picker-host.js';
import { parseIsoParts } from './date-time-picker-text-parsing.js';
import { styledText } from './text-formats.js';
import { getFormatLocale, getTextLocale, getTranslated } from './date-time-picker-locale.js';
import { getMultiple, getSelectionMode } from './date-time-picker-multi-select.js';
import { parseText } from './date-time-picker-text-parsing.js';
import { handleWallFromParts } from './date-time-picker-wall-time.js';
import { syncRefresh } from './date-time-picker-form-state.js';

/** Executes nativeType for WarDateTimePicker. */
export function handleNativeType(host: DateTimePickerHost): string {
  return host.mode === 'time'
    ? 'time'
    : host.mode === 'date'
      ? 'date'
      : 'datetime-local';
}

/** Executes nativeValue for WarDateTimePicker. */
export function handleNativeValue(host: DateTimePickerHost, ms: number | null): string {
  if (ms === null || !host.model) return '';
  const pattern =
    host.mode === 'time'
      ? 'HH:mm'
      : host.mode === 'date'
        ? 'yyyy-MM-dd'
        : "yyyy-MM-dd'T'HH:mm";
  return formatTokens(host.model.toWall(ms), pattern);
}

/** Executes autoPlaceholder for WarDateTimePicker. */
export function handleAutoPlaceholder(host: DateTimePickerHost): string {
  const year = getTextLocale(host).startsWith('es') ? 'a' : undefined;
  const pattern =
    year && getTranslated(host)
      ? host.effectiveFormat.replace(/y/g, year)
      : host.effectiveFormat;
  return pattern.replace(/'([^']*)'/g, '$1').replace(/\{q\}/g, 'q');
}

/** Executes hintText for WarDateTimePicker. */
export function handleHintText(host: DateTimePickerHost): string {
  const format = handleAutoPlaceholder(host).toUpperCase();
  return (
    host.formatHint ?? host.getUi('format', `Format: ${format}`, { format })
  );
}

/** Text of the elements an attribute of the picker points at, outside its shadow root. */
function getReferencedText(host: DateTimePickerHost, attribute: string): string {
  const root = host.getRootNode() as Document | ShadowRoot;
  return (host.getAttribute(attribute) ?? '')
    .split(/\s+/)
    .map((id) => (id && root.getElementById?.(id)?.textContent.trim()) || '')
    .filter(Boolean)
    .join(' ');
}

/** Name of the field: `aria-labelledby`, `aria-label`, `label`, else what it asks for. */
export function handleAccessibleName(host: DateTimePickerHost): string {
  return (
    getReferencedText(host, 'aria-labelledby') ||
    host.getAttribute('aria-label')?.trim() ||
    host.label ||
    (host.mode === 'time'
      ? host.getUi('time', 'Time')
      : host.getUi('date', 'Date'))
  );
}

/** The app's own description of the picker, from its `aria-describedby`. */
export function getExternalDescription(host: DateTimePickerHost): string {
  return getReferencedText(host, 'aria-describedby');
}

/** True when the page asked for the browser's own field and the mode has one. */
function isNativeAsked(host: DateTimePickerHost): boolean {
  if (!host.useNativeInput && host.mobileMode !== 'native') return false;
  const selection = getSelectionMode(host);
  return selection !== 'range' && selection !== 'multiple' && ['date', 'time', 'datetime'].includes(host.mode);
}

/** A date or date-time limit as the browser's field writes it; a day alone covers the whole day. */
function getNativeBound(host: DateTimePickerHost, raw: unknown, ms: number | undefined, dayTime: string): string | undefined {
  if (host.mode === 'datetime' && typeof raw === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(raw)) return `${raw}T${dayTime}`;
  return handleNativeValue(host, ms ?? null) || undefined;
}

/** The `min`, `max` and `step` the browser's own field gets. */
export function getNativeLimits(host: DateTimePickerHost): { min?: string; max?: string; step?: number } {
  const limits = host.model?.limits ?? {};
  const rules = host.mode === 'time' ? host.getConstraints() : undefined;
  const least = rules ? (rules.minTime ?? (handleNativeValue(host, limits.min ?? null) || undefined)) : getNativeBound(host, host.min, limits.min, '00:00');
  const most = rules ? (rules.maxTime ?? (handleNativeValue(host, limits.max ?? null) || undefined)) : getNativeBound(host, host.max, limits.max, '23:59');
  const seconds = host.showSeconds ? (host.secondStep || 1) : host.minuteStep ? host.minuteStep * 60 : undefined;
  return {
    ...(least === undefined ? {} : { min: least }),
    ...(most === undefined ? {} : { max: most }),
    ...(host.mode === 'date' || seconds === undefined ? {} : { step: seconds }),
  };
}

/** Computes native for WarDateTimePicker. */
export function getNative(host: DateTimePickerHost): boolean {
  if (isNativeAsked(host)) return true;
  if (
    host.nativeFallback === 'auto' &&
    host.coarse &&
    getSelectionMode(host) !== 'range' &&
    getSelectionMode(host) !== 'multiple' &&
    !host.disabledDates?.length &&
    !host.disabledWeekdays?.length &&
    !host.isDateDisabled &&
    !host.presets?.length &&
    ['date', 'time', 'datetime'].includes(host.mode)
  )
    return true;
  return (
    host.resolvedVariant === 'mobile' &&
    host.useNativeOnMobile &&
    !getMultiple(host) &&
    (host.mode === 'date' || host.mode === 'time' || host.mode === 'datetime')
  );
}

/** Executes previewText for WarDateTimePicker. */
export function handlePreviewText(host: DateTimePickerHost): string {
  const text = host.editing?.trim();
  if (!text) return '';
  const parsed = parseText(host, text);
  if (parsed === 'empty') return '';
  if ('reason' in parsed) return host.getUi('notADateYet', 'Not a date yet');
  const how = host.parsedWith;
  const long = styledText(
    parsed.wall,
    'full',
    getFormatLocale(host),
    host.mode === 'datetime',
  );
  const swap = /^(\d{1,2})[/.-](\d{1,2})[/.-]/.exec(text);
  const unclear =
    swap && Number(swap[1]) <= 12 && Number(swap[2]) <= 12
      ? host.getUi(
          'couldSwap',
          `, day and month could be swapped (read as ${how})`,
          { how: how ?? '' },
        )
      : '';
  return `${long}${unclear}`;
}

/** Handles onNativeChange callback for WarDateTimePicker. */
export function handleNativeChange(host: DateTimePickerHost, event: Event): void {
  if (host.locked || !host.model) return;
  const raw = (event.target as HTMLInputElement).value.replace('T', ' ');
  if (raw === '') {
    host.model.input(null, { source: 'typing', text: '' });
  } else {
    const parts = parseIsoParts(raw);
    const wall = parts === undefined ? 'bad' : handleWallFromParts(host, parts);
    if (wall === 'bad' || wall === undefined)
      host.model.inputInvalid(raw, 'unparseable');
    else host.applyWall(wall, 'typing', raw);
  }
  host.model.commit();
  syncRefresh(host);
}
