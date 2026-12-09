import { inForm, type Feature } from './datetime-feature.js';
import type { Harness } from './datetime-example.js';

const now = () => 1710496800000; // 2024-03-15 10:00 UTC
const time = (extra: Record<string, unknown> = {}) => ({
  mode: 'time',
  valueType: 'plain-time',
  hourCycle: 'h23',
  format: 'HH:mm',
  defaultValue: '10:30',
  now,
  ...extra,
});
const log = (h: Harness, ...names: string[]) => {
  for (const name of names)
    h.el.addEventListener(`war-${name}`, (e) => {
      h.log(`${name} ${JSON.stringify((e as CustomEvent).detail)}`);
    });
};
const toggle = (
  h: Harness,
  label: string,
  prop: string,
  a: unknown,
  b: unknown,
) =>
  h.button(label, () => {
    const el = h.el as unknown as Record<string, unknown>;
    el[prop] = el[prop] === a ? b : a;
    h.log(`${prop} = ${String(el[prop])}`);
  });
const options = (h: Harness, prop: string, values: readonly unknown[]) => {
  for (const value of values)
    h.button(`${prop} = ${String(value)}`, () => {
      (h.el as unknown as Record<string, unknown>)[prop] = value;
    });
};

export const timeDemos1: Record<string, Feature> = {
  'TIME-A01-F01': {
    title: 'Uncontrolled mode with defaultValue',
    behaviour:
      'defaultValue seeds the time once; typing changes it and later changes to defaultValue are ignored.',
    props: time(),
    setup: (h) => {
      log(h, 'value-change');
      h.button('Change defaultValue to 08:00', () => {
        h.el.defaultValue = '08:00';
        h.log('defaultValue changed; the display keeps its value');
      });
    },
  },
  'TIME-A01-F02': {
    title: 'Controlled mode with value and onValueChange',
    behaviour:
      'Controlled: the buttons act as the parent and set value from outside.',
    props: time({ defaultValue: undefined, value: '09:15' }),
    setup: (h) => {
      log(h, 'value-change');
      h.button('Parent sets 14:45', () => {
        h.el.value = '14:45';
      });
      h.button('Parent sets 23:00', () => {
        h.el.value = '23:00';
      });
    },
  },
  'TIME-A01-F03': {
    title: 'Null and empty state with clearing',
    behaviour: 'An empty picker has no value; clear returns to it.',
    props: time({ defaultValue: undefined, clearable: true }),
    setup: (h) => h.button('clear()', () => h.el.clear()),
  },
  'TIME-A01-F04': {
    title: 'Native Date adapter (default)',
    behaviour: 'With emitAs date the committed value is a native Date.',
    props: time({
      defaultValue: '2024-03-15T10:30:00Z',
      valueType: 'iso',
      isoFormat: 'utc',
      emitAs: 'date',
    }),
    setup: (h) => log(h, 'value-change'),
  },
  'TIME-A01-F05': {
    title: 'ISO 8601 string adapter',
    behaviour: 'With valueType iso the value is a string.',
    props: time({
      defaultValue: '2024-03-15T10:30',
      valueType: 'iso',
      isoFormat: 'local',
    }),
    setup: (h) => log(h, 'value-change'),
  },
  'TIME-A01-F06': {
    title: 'Plain time-object adapter',
    behaviour:
      'With valueType plain-time the value is a time of day without a date.',
    props: time({ valueType: 'plain-time' }),
    setup: (h) => log(h, 'value-change'),
  },
  'TIME-A01-F07': {
    title: 'Precision: hour, minute, second, millisecond',
    behaviour: 'Precision of the displayed and emitted value.',
    props: time({
      showSeconds: true,
      format: 'HH:mm:ss',
      defaultValue: '10:30:45',
    }),
    setup: (h) => options(h, 'precision', ['minute', 'second']),
  },
  'TIME-A01-F08': {
    title: 'Strict versus lenient text parsing',
    behaviour:
      'Type a time such as "9" or "930" and press Enter; strict mode refuses text that does not match the format.',
    props: time({ inputMode: 'freeText' }),
    setup: (h) => toggle(h, 'Toggle strictFormat', 'strictFormat', true, false),
  },
  'TIME-A01-F09': {
    title: 'Reference value for missing date parts',
    behaviour:
      'Typing only a time uses the reference date for the missing date parts.',
    props: time({
      defaultValue: undefined,
      referenceDate: Date.UTC(2024, 0, 1),
      valueType: 'date',
    }),
    setup: (h) => log(h, 'value-change'),
  },
  'TIME-A01-F10': {
    title: 'Value-change events with source metadata',
    behaviour: 'Each change event names its source.',
    props: time(),
    setup: (h) => log(h, 'value-change', 'value-input'),
  },
  'TIME-A01-F11': {
    title: 'Live change versus commit events',
    behaviour:
      'value-input fires on each edit while value-change fires on commit.',
    props: time({ inputMode: 'freeText' }),
    setup: (h) => log(h, 'value-input', 'value-change'),
  },
  'TIME-A01-F12': {
    title: 'Invalid value handling and error reporting',
    behaviour:
      'Type text that is not a time and see the invalid state and event.',
    props: time({ inputMode: 'freeText' }),
    setup: (h) => log(h, 'invalid', 'parse-error'),
  },
  'TIME-A01-F15': {
    title: 'Display time zone (IANA)',
    behaviour: 'The same instant shown in different IANA zones.',
    props: time({
      defaultValue: '2024-03-15T10:30:00Z',
      valueType: 'iso',
      isoFormat: 'utc',
    }),
    setup: (h) =>
      options(h, 'timeZone', ['UTC', 'America/New_York', 'Asia/Tokyo']),
  },
  'TIME-A01-F16': {
    title: 'UTC mode',
    behaviour: 'UTC mode: the displayed time is the UTC time.',
    props: time({
      defaultValue: '2024-03-15T10:30:00Z',
      valueType: 'iso',
      isoFormat: 'utc',
      timeZone: 'UTC',
    }),
    setup: (h) => log(h, 'value-change'),
  },
  'TIME-A01-F19': {
    title: 'Output type control and type mirroring',
    behaviour: 'The emitted type follows emitAs.',
    props: time({
      defaultValue: '2024-03-15T10:30:00Z',
      valueType: 'iso',
      isoFormat: 'utc',
    }),
    setup: (h) => options(h, 'emitAs', ['iso', 'date', 'epoch']),
  },
  'TIME-A01-F20': {
    title: 'Native form integration and serialization',
    behaviour:
      'Inside a form the time is submitted under the field name; Reset restores the default.',
    props: time(),
    setup: (h) => {
      inForm(h);
    },
  },
  'TIME-A02-F01': {
    title: 'Segmented masked input basics',
    behaviour:
      'Hours and minutes are separate segments; type digits and focus moves on.',
    props: time({ inputMode: 'segments' }),
  },
  'TIME-A02-F02': {
    title: 'Placeholder and format hint',
    behaviour: 'The empty field shows a placeholder and a format hint.',
    props: time({
      defaultValue: undefined,
      inputMode: 'segments',
      showFormatHint: true,
    }),
  },
  'TIME-A02-F03': {
    title: '12-hour and 24-hour hour cycles',
    behaviour: 'Switch between a 12-hour and a 24-hour clock.',
    props: time({ format: 'hh:mm a', hourCycle: 'h12', inputMode: 'segments' }),
    setup: (h) => options(h, 'hourCycle', ['h12', 'h23']),
  },
  'TIME-A02-F04': {
    title: 'Configurable segments including seconds',
    behaviour: 'A seconds segment can be shown.',
    props: time({
      showSeconds: true,
      format: 'HH:mm:ss',
      inputMode: 'segments',
      defaultValue: '10:30:15',
    }),
    setup: (h) => toggle(h, 'Toggle showSeconds', 'showSeconds', true, false),
  },
  'TIME-A02-F05': {
    title: 'Keyboard navigation between segments',
    behaviour: 'Left and right arrows move between segments.',
    props: time({ inputMode: 'segments' }),
  },
  'TIME-A02-F06': {
    title: 'Digit typing with auto-advance',
    behaviour: 'Typing two digits fills a segment and moves to the next.',
    props: time({
      defaultValue: undefined,
      inputMode: 'segments',
      autoAdvance: true,
    }),
    setup: (h) => toggle(h, 'Toggle autoAdvance', 'autoAdvance', true, false),
  },
  'TIME-A02-F07': {
    title: 'Arrow-key increment and decrement with wrap or clamp',
    behaviour:
      'Up and down arrows step a segment; the policy decides what happens at the ends.',
    props: time({ inputMode: 'segments', defaultValue: '23:59' }),
    setup: (h) => options(h, 'segmentWrap', ['wrap', 'clamp', 'roll']),
  },
  'TIME-A02-F08': {
    title: 'Step sizes and large-step keys',
    behaviour: 'Minutes step by the configured amount.',
    props: time({ inputMode: 'segments', minuteStep: 15 }),
    setup: (h) => options(h, 'minuteStep', [5, 15, 30]),
  },
  'TIME-A02-F09': {
    title: 'AM/PM segment entry and localized designators',
    behaviour: 'The AM/PM segment accepts a or p.',
    props: time({ format: 'hh:mm a', hourCycle: 'h12', inputMode: 'segments' }),
  },
  'TIME-A02-F10': {
    title: 'Backspace and Delete clearing per segment',
    behaviour: 'Backspace and Delete clear the active segment.',
    props: time({ inputMode: 'segments' }),
  },
  'TIME-A02-F11': {
    title: 'Clear button',
    behaviour: 'The clear button empties the field.',
    props: time({ clearable: true }),
  },
  'TIME-A02-F12': {
    title: 'Read-only state',
    behaviour: 'Read-only: focusable and copyable, not editable.',
    props: time({ readonly: true }),
    setup: (h) => toggle(h, 'Toggle readonly', 'readonly', true, false),
  },
  'TIME-A02-F13': {
    title: 'Disabled state',
    behaviour: 'Disabled: not focusable and not editable.',
    props: time({ disabled: true }),
    setup: (h) => toggle(h, 'Toggle disabled', 'disabled', true, false),
  },
  'TIME-A02-F14': {
    title: 'Free-typing mode with lenient parsing',
    behaviour: 'Free typing accepts forms such as "9", "930" and "9:30 pm".',
    props: time({ inputMode: 'freeText', lenient: true }),
    setup: (h) => log(h, 'value-change'),
  },
  'TIME-A02-F16': {
    title: 'Paste handling',
    behaviour: 'Paste a time such as 14:45 into the field.',
    props: time({ inputMode: 'freeText', pasteMode: 'parse' }),
    setup: (h) => options(h, 'pasteMode', ['parse', 'disabled']),
  },
  'TIME-A02-F17': {
    title: 'Invalid and incomplete entry feedback',
    behaviour: 'An incomplete or invalid entry marks the field invalid.',
    props: time({ inputMode: 'freeText' }),
    setup: (h) => log(h, 'invalid', 'parse-error'),
  },
  'TIME-A02-F18': {
    title: 'Min/max constraints during keyboard entry',
    behaviour: 'Typing outside minTime and maxTime is refused.',
    props: time({ minTime: '09:00', maxTime: '17:00', inputMode: 'freeText' }),
    setup: (h) => log(h, 'invalid', 'value-change'),
  },
  'TIME-A02-F19': {
    title: 'Locale-aware separators, digits and segment order',
    behaviour: 'Separators and digits follow the locale.',
    props: time({ format: undefined }),
    setup: (h) => options(h, 'locale', ['en-US', 'de-DE', 'ar-EG', 'ja-JP']),
  },
  'TIME-A02-F20': {
    title: 'Commit timing and change events',
    behaviour: 'commitOn decides when value-change fires.',
    props: time({ inputMode: 'freeText', commitOn: 'explicit' }),
    setup: (h) => {
      log(h, 'value-input', 'value-change');
      options(h, 'commitOn', ['input', 'explicit']);
    },
  },
  'TIME-A04-F01': {
    title: 'Display format tokens',
    behaviour: 'The display format is a pattern of tokens.',
    props: time(),
    setup: (h) =>
      options(h, 'format', ['HH:mm', 'H:mm', 'hh:mm a', 'HH:mm:ss']),
  },
  'TIME-A04-F02': {
    title: 'Explicit 12-hour vs 24-hour clock',
    behaviour: 'Explicit 12-hour or 24-hour clock.',
    props: time({ format: 'hh:mm a' }),
    setup: (h) => options(h, 'hourCycle', ['h12', 'h23']),
  },
  'TIME-A04-F03': {
    title: 'Locale-driven default clock and format',
    behaviour: 'Without an explicit format the locale chooses the clock.',
    props: time({ format: undefined, hourCycle: undefined }),
    setup: (h) => options(h, 'locale', ['en-US', 'en-GB', 'fr-FR']),
  },
  'TIME-A04-F04': {
    title: 'Leading-zero rules per segment',
    behaviour: 'HH pads the hour with a zero, H does not.',
    props: time(),
    setup: (h) => options(h, 'format', ['HH:mm', 'H:mm']),
  },
  'TIME-A04-F06': {
    title: 'Seconds and fractional precision display',
    behaviour: 'Seconds are shown with the format.',
    props: time({
      showSeconds: true,
      format: 'HH:mm:ss',
      defaultValue: '10:30:45',
    }),
    setup: (h) => toggle(h, 'Toggle showSeconds', 'showSeconds', true, false),
  },
  'TIME-A04-F07': {
    title: 'Locale-aware meridiem labels',
    behaviour: 'The AM/PM labels follow the locale.',
    props: time({ format: 'hh:mm a', hourCycle: 'h12' }),
    setup: (h) => options(h, 'locale', ['en-US', 'es-ES', 'ja-JP']),
  },
  'TIME-A04-F10': {
    title: 'Non-Latin numerals',
    behaviour: 'Digits in a non-Latin numbering system.',
    props: time({ numberingSystem: 'arab', locale: 'ar-EG' }),
    setup: (h) => options(h, 'numberingSystem', ['latn', 'arab']),
  },
  'TIME-A04-F14': {
    title: 'Hour cycle variants h11/h12/h23/h24',
    behaviour: 'Hour cycles h11, h12, h23 and h24 differ at midnight and noon.',
    props: time({
      defaultValue: '00:30',
      format: undefined,
      hourCycle: 'h11',
      locale: 'en-US',
    }),
    setup: (h) => options(h, 'hourCycle', ['h11', 'h12', 'h23', 'h24']),
  },
  'TIME-A04-F19': {
    title: 'Runtime locale switching',
    behaviour:
      'Switching the locale at runtime re-renders the field without losing the value.',
    props: time({ format: undefined, hourCycle: undefined }),
    setup: (h) => options(h, 'locale', ['en-US', 'de-DE', 'fr-FR', 'ja-JP']),
  },
  'TIME-A04-F20': {
    title: 'RTL layout and bidi-safe time rendering',
    behaviour:
      'Right-to-left layout keeps the digits of the time in reading order.',
    props: time({ locale: 'ar-EG' }),
    setup: (h) => {
      h.el.setAttribute('dir', 'rtl');
    },
  },
};
