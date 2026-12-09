import { warSplitterExample } from '../../lib/splitter-example.js';

export default warSplitterExample(
  'SPLI-A09-F04',
  'Dates, times and calendars',
  'format() renders dates for the locale and calendar, for pane content.',
  {
    setup: ({ s, log, button }) => {
      const when = new Date(2027, 2, 14);
      const pane = s.lastElementChild!;
      for (const [locale, calendar] of [
        ['en', 'gregory'],
        ['th', 'buddhist'],
        ['ar-SA', 'islamic-umalqura'],
      ] as const)
        button(calendar, async () => {
          s.locale = locale;
          s.calendar = calendar;
          await s.updateComplete;
          pane.textContent = s.format(when);
          log(pane.textContent);
        });
    },
    code: "const when = new Date(2027, 2, 14);\nconst pane = s.lastElementChild!;\nfor (const [locale, calendar] of [['en', 'gregory'], ['th', 'buddhist'], ['ar-SA', 'islamic-umalqura']] as const) button(calendar, async () => { s.locale = locale; s.calendar = calendar; await s.updateComplete; pane.textContent = s.format(when); log(pane.textContent); });",
  },
);
