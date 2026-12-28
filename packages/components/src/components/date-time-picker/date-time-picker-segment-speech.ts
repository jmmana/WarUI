import { setLive } from './announcement.js';
import { dayPeriods } from '@warlockcode/warui-core/datetime/format';
import type { SegmentKind } from '@warlockcode/warui-core/datetime/segments';
import { wallParts } from '@warlockcode/warui-core/datetime/zone';
import type { DateTimePickerHost } from './date-time-picker-host.js';
import { handleSelectedWall } from './date-time-picker-formatting.js';
import { getFormatLocale, handleMeridiemLabelsValid } from './date-time-picker-locale.js';

/** Executes say for WarDateTimePicker. */
export function handleSay(host: DateTimePickerHost, kind: 'segment' | 'commit' | 'error' | 'cleared' | 'reverted', context: Record<string, string> = {},): void {
  if (!host.announce) return;
  const defaults: Record<string, string> = {
    segment: host.announceVerbosity === 'full' ? '{name} {value}' : '{value}',
    commit:
      host.announceVerbosity === 'full'
        ? host.getUi('valueSet', 'Value set to {text}', { text: '{text}' })
        : '{text}',
    error: host.getUi('invalidDate', 'Invalid date: {text}', { text: '{text}' }),
    cleared: host.getUi('valueCleared', 'Value cleared'),
    reverted: host.getUi('editsReverted', 'Edits reverted'),
  };
  const template = host.announcementMessages?.[kind] ?? defaults[kind] ?? '';
  const wall = handleSelectedWall(host);
  const parts = wall === undefined ? undefined : wallParts(wall);
  const periods = dayPeriods(
    getFormatLocale(host),
    handleMeridiemLabelsValid(host)
      ? (host.dayPeriodLabels ?? host.meridiemLabels)
      : undefined,
  );
  const known: Record<string, string> = {
    time: context.text ?? '',
    ...(parts
      ? {
          hour: host.getDigits(String(parts.hour)),
          minute: host.getDigits(String(parts.minute).padStart(2, '0')),
          meridiem: parts.hour < 12 ? periods.am : periods.pm,
        }
      : {}),
    ...context,
  };
  const message = template.replace(
    /\{(\w+)\}/g,
    (_, key: string) => known[key] ?? '',
  );
  // A listener may cancel the event to keep the message out of the live region.
  if (!host.emit('announce', { kind, message }, { cancelable: true })) return;
  setLive(host, 'segment', message);
}

/** Executes spokenSegment for WarDateTimePicker. */
export function handleSpokenSegment(host: DateTimePickerHost, kind: SegmentKind | undefined, value: number | undefined, text: string, segments: readonly { kind?: SegmentKind | undefined }[], textAt: (index: number) => string,): string {
  if (value === undefined && kind !== undefined)
    return host.getUi('emptySegment', 'Empty');
  const fill = (key: string, fallback: string, n: string): string => {
    const template = host.getUi(key, fallback, { n });
    return template.replace('{n}', n);
  };
  const amount = String(Number.parseInt(text, 10));
  if (kind === 'hour') {
    const at = segments.findIndex((x) => x.kind === 'period');
    return at >= 0
      ? `${amount} ${textAt(at)}`
      : fill('hoursSpoken', '{n} hours', amount);
  }
  if (kind === 'minute') return fill('minutesSpoken', '{n} minutes', amount);
  if (kind === 'second') return fill('secondsSpoken', '{n} seconds', amount);
  return text;
}

/** Executes segmentName for WarDateTimePicker. */
export function handleSegmentName(host: DateTimePickerHost, kind: SegmentKind | undefined): string {
  const names: Record<string, string> = {
    year: 'Year',
    month: 'Month',
    monthName: 'Month',
    day: 'Day',
    hour: 'Hour',
    minute: 'Minute',
    second: 'Second',
    millisecond: 'Millisecond',
    period: 'AM/PM',
    quarter: 'Quarter',
    week: 'Week',
    weekYear: 'Week year',
  };
  if (!kind) return '';
  return names[kind] ? host.getUi(`segment.${kind}`, names[kind]) : kind;
}
