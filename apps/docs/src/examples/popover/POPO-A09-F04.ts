import { warPopoverExample } from '../../lib/popover-example.js';

export default warPopoverExample(
  'POPO-A09-F04',
  'Dates, times and calendars',
  'Change calendar and time zone.',
  {
    attributes: [
      ['time-zone', 'UTC'],
      ['close-on-outside', 'false'],
    ],
    setup: ({ pop, button }) => {
      pop.template = (_data, format) =>
        format.date(new Date('2026-03-21T12:00:00Z'), { dateStyle: 'full' });
      for (const calendar of ['gregory', 'persian', 'buddhist'])
        button(calendar, () => {
          pop.calendar = calendar;
          void pop.show();
        });
    },
    code: "pop.template = (_data, format) => format.date(new Date('2026-03-21T12:00:00Z'), { dateStyle: 'full' });\nfor (const calendar of ['gregory', 'persian', 'buddhist']) button(calendar, () => { pop.calendar = calendar; void pop.show(); });",
  },
);
