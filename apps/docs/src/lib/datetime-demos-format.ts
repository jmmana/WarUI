import type { Feature } from './datetime-feature.js';
import type { Harness } from './datetime-example.js';

const now = () => 1710496800000; // Friday 2024-03-15 10:00 UTC
const typed = (extra: Record<string, unknown> = {}) => ({
  now,
  viewDate: 1710460800000,
  ...extra,
});
const short = (extra: Record<string, unknown> = {}) =>
  typed({ shorthand: true, parsePreview: true, ...extra });

/** One button per option, setting a property on the picker. */
const choices = (h: Harness, property: string, values: readonly string[]) => {
  for (const value of values)
    h.button(value, () => {
      (h.el as unknown as Record<string, unknown>)[property] = value;
    });
};

export const formatDemos: Record<string, Feature> = {
  'DATE-A13-F01': {
    title: 'Custom display format',
    behaviour: 'The tokens EEE, d, MMM and yyyy build the text.',
    props: typed({ format: 'EEE d MMM yyyy' }),
  },
  'DATE-A13-F02': {
    title: 'Token playground',
    behaviour: 'Pick a pattern and see the same date rewritten.',
    props: typed(),
    setup: (h) => {
      choices(h, 'format', [
        'yyyy-MM-dd',
        'dd/MM/yy',
        'EEEE, MMMM d',
        "'Week' ww",
      ]);
    },
  },
  'DATE-A13-F03': {
    title: 'Display format and value format',
    behaviour: 'The field shows 15/03/2024 while the value stays ISO.',
    props: typed({ format: 'dd/MM/yyyy' }),
  },
  'DATE-A13-F04': {
    title: 'Locale default format',
    behaviour: 'With no format, each locale writes the date its own way.',
    props: typed({ format: undefined }),
    setup: (h) => {
      choices(h, 'locale', ['en-US', 'de-DE', 'ja-JP']);
    },
  },
  'DATE-A13-F05': {
    title: 'Named styles',
    behaviour: 'Switch between short, medium, long and full.',
    props: typed({ formatStyle: 'long' }),
    setup: (h) => {
      choices(h, 'formatStyle', ['short', 'medium', 'long', 'full']);
    },
  },
  'DATE-A13-F06': {
    title: 'Hour cycle and day period',
    behaviour: 'h and a give 12-hour text; HH gives 24-hour.',
    props: typed({
      mode: 'datetime',
      isoFormat: 'local',
      defaultValue: '2024-03-15T15:05',
      format: 'yyyy-MM-dd h:mm a',
    }),
    setup: (h) => {
      choices(h, 'format', ['yyyy-MM-dd h:mm a', 'yyyy-MM-dd HH:mm']);
    },
  },
  'DATE-A13-F07': {
    title: 'Quoted literal text',
    behaviour: "Text between quotes is shown as is: 'Day' d 'of' MMMM.",
    props: typed({ format: "'Day' d 'of' MMMM" }),
  },
  'DATE-A13-F08': {
    title: 'Header formats per view',
    behaviour: 'The calendar header uses its own pattern.',
    props: typed({ headerFormats: { day: 'MMM yy', month: "'Year' yyyy" } }),
  },
  'DATE-A13-F09': {
    title: 'Name forms',
    behaviour: 'Wide, short and narrow weekday names; MMM versus MMMM.',
    props: typed({ format: 'EEEE d MMMM' }),
    setup: (h) => {
      choices(h, 'weekdayFormat', ['long', 'short', 'narrow']);
      choices(h, 'format', ['EEE d MMM', 'EEEE d MMMM']);
    },
  },
  'DATE-A13-F10': {
    title: 'Strict parsing with feedback',
    behaviour: 'Only yyyy-MM-dd is accepted; other text shows an error.',
    props: typed({
      strictFormat: true,
      invalidOnBlur: 'keep',
      errorMessage: 'Use yyyy-MM-dd.',
      parsePreview: true,
    }),
  },
  'DATE-A13-F11': {
    title: 'Alternate formats',
    behaviour: '15/03/2024 and 15 Mar 2024 are also understood.',
    props: typed({ parseFormats: ['dd/MM/yyyy', 'd MMM yyyy'] }),
  },
  'DATE-A13-F12': {
    title: 'Words: today, tomorrow, yesterday, now',
    behaviour: 'Type "tomorrow" and leave the field.',
    props: short(),
  },
  'DATE-A13-F13': {
    title: 'Relative offsets',
    behaviour: 'Type +3d, -2w, +1m or +1y.',
    props: short(),
  },
  'DATE-A13-F14': {
    title: 'Weekday phrases',
    behaviour: 'Type "next fri", "last mon" or "this sat".',
    props: short(),
  },
  'DATE-A13-F15': {
    title: 'Own shorthand words',
    behaviour: '"payday" and "xmas" are registered words.',
    props: short({
      shorthands: {
        payday: () => new Date('2024-03-28T00:00Z'),
        xmas: () => new Date('2024-12-25T00:00Z'),
      },
    }),
  },
  'DATE-A13-F16': {
    title: 'Formatter callback',
    behaviour: 'A function decorates the standard text.',
    props: typed({
      formatValue: (date: Date, text: string) =>
        `${text}${date.getUTCDay() % 6 === 0 ? ' (weekend)' : ' (weekday)'}`,
    }),
  },
  'DATE-A13-F17': {
    title: 'Parser callback with fallback',
    behaviour: '"D75" means day 75 of 2024; other text parses as usual.',
    props: typed({
      parse: (text: string) => {
        const m = /^D(\d+)$/i.exec(text);
        return m ? Date.UTC(2024, 0, Number(m[1])) : undefined;
      },
    }),
  },
  'DATE-A13-F18': {
    title: 'Two-digit years',
    behaviour: 'With pivot 50, "49" is 2049 and "51" is 1951.',
    props: typed({
      format: 'dd/MM/yy',
      twoDigitYear: 'pivot',
      twoDigitYearPivot: 50,
    }),
  },
  'DATE-A13-F19': {
    title: 'ISO 8601 values',
    behaviour: 'The value is an ISO string with the offset of the zone.',
    props: typed({
      mode: 'datetime',
      isoFormat: 'offset',
      timeZone: 'Europe/Madrid',
      defaultValue: '2024-03-15T10:30+01:00',
      format: 'yyyy-MM-dd HH:mm',
    }),
  },
  'DATE-A13-F20': {
    title: 'Zone and offset in the text',
    behaviour: 'The field ends with the offset or the short zone name.',
    props: typed({
      mode: 'datetime',
      isoFormat: 'offset',
      timeZone: 'Asia/Tokyo',
      defaultValue: '2024-03-15T10:30+09:00',
      format: 'yyyy-MM-dd HH:mm',
      zoneDisplay: 'offset',
    }),
    setup: (h) => {
      choices(h, 'zoneDisplay', ['offset', 'name']);
    },
  },
  'DATE-A13-F21': {
    title: 'Placeholder and hint from the format',
    behaviour: 'Both come from the format in use.',
    props: typed({
      format: 'dd.MM.yyyy',
      defaultValue: undefined,
      placeholder: 'auto',
      showFormatHint: true,
    }),
  },
  'DATE-A13-F22': {
    title: 'Live parse preview',
    behaviour: 'While typing 03/04/2024, the reading and its doubt are shown.',
    props: typed({ parsePreview: true, parseFormats: ['dd/MM/yyyy'] }),
  },
  'DATE-A13-F23': {
    title: 'Locale digits',
    behaviour: 'Arabic-Indic digits are shown and accepted when typed.',
    props: typed({ numberingSystem: 'arab' }),
  },
  'DATE-A13-F24': {
    title: 'Normalise on blur',
    behaviour: 'Type 2024-3-5 or +1d: leaving the field rewrites it.',
    props: short({ parseFormats: ['yyyy-M-d'] }),
  },
  'DATE-A13-F25': {
    title: 'format and parse methods',
    behaviour: 'Use the picker as a formatter without touching the field.',
    props: typed({ format: 'dd/MM/yyyy', shorthand: true }),
    setup: (h) => {
      h.button('Format 1 May', () => {
        h.log(h.el.formatDate(new Date('2024-05-01T00:00Z')));
      });
      h.button('Parse +1w', () => {
        h.log(h.el.parseDate('+1w')?.toISOString() ?? 'null');
      });
    },
    script: "picker.formatDate(new Date()); picker.parseDate('+1w');",
  },
  'DATE-A13-F26': {
    title: 'Same text with every value type',
    behaviour:
      'Date objects, ISO strings and epoch numbers display identically.',
    props: typed({ format: 'd MMMM yyyy' }),
    setup: (h) => {
      const set = (type: 'date' | 'iso' | 'epoch', value: unknown) => {
        h.button(type, () => {
          h.el.valueType = type;
          h.el.value = value;
        });
      };
      set('date', new Date('2024-04-02T00:00Z'));
      set('iso', '2024-04-02');
      set('epoch', Date.UTC(2024, 3, 2));
    },
  },
};
