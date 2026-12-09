import { warImageComparerExample } from '../../lib/image-comparer-example.js';

export default warImageComparerExample(
  'IMAGE-A09-F04',
  'Dates, times and calendars',
  'Dates follow the locale, calendar and time zone.',
  {
    setup: ({ s, log, button }) => {
      button('Format a date', () => {
        const date = new Date('2026-03-01T12:00:00Z');
        s.timeZone = 'UTC';
        for (const [locale, calendar] of [
          ['en-GB', ''],
          ['th-TH', 'buddhist'],
          ['ar-EG', 'islamic'],
        ] as const) {
          s.locale = locale;
          s.calendar = calendar;
          log(s.format(date));
        }
      });
    },
    code: "button('Format a date', () => { const date = new Date('2026-03-01T12:00:00Z'); s.timeZone = 'UTC'; for (const [locale, calendar] of [['en-GB', ''], ['th-TH', 'buddhist'], ['ar-EG', 'islamic']] as const) { s.locale = locale; s.calendar = calendar; log(s.format(date)); } });",
  },
);
