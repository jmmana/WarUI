import { warTourExample } from '../../lib/tour-example.js';

export default warTourExample(
  'TOUR-A09-F04',
  'Dates, times and calendars',
  'Dates follow the locale, time zone and calendar.',
  {
    setup: ({ s, log, button }) => {
      const when = new Date('2027-03-05T23:30:00Z');
      for (const [name, locale, zone, calendar] of [
        ['US', 'en-US', 'UTC', ''],
        ['Japan', 'ja-JP', 'Asia/Tokyo', ''],
        ['Persian', 'fa-IR', 'UTC', 'persian'],
      ] as const)
        button(name, () => {
          s.locale = locale;
          s.timeZone = zone;
          s.calendar = calendar;
          log(s.format(when));
        });
    },
    code: "const when = new Date('2027-03-05T23:30:00Z');\nfor (const [name, locale, zone, calendar] of [['US', 'en-US', 'UTC', ''], ['Japan', 'ja-JP', 'Asia/Tokyo', ''], ['Persian', 'fa-IR', 'UTC', 'persian']] as const) button(name, () => { s.locale = locale; s.timeZone = zone; s.calendar = calendar; log(s.format(when)); });",
  },
);
