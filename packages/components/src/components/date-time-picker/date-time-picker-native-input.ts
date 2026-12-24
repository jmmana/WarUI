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

/** Executes accessibleName for WarDateTimePicker. */
export function handleAccessibleName(host: DateTimePickerHost): string | undefined {
  const ids = host.getAttribute('aria-labelledby')
    ?.split(/\s+/)
    .filter(Boolean);
  if (ids?.length) {
    const root = host.getRootNode() as Document | ShadowRoot;
    const text = ids
      .map((id) => root.getElementById?.(id)?.textContent.trim() ?? '')
      .filter(Boolean)
      .join(' ');
    if (text) return text;
  }
  return host.label || undefined;
}

/** Computes native for WarDateTimePicker. */
export function getNative(host: DateTimePickerHost): boolean {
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
  if ('reason' in parsed) return 'Not a date yet';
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
      ? `, day and month could be swapped (read as ${how})`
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
