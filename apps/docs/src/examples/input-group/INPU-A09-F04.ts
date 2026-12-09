import { warInputGroupExample } from '../../lib/input-group-example.js';

export default warInputGroupExample(
  'INPU-A09-F04',
  'Dates, times and calendars',
  'Dates follow the calendar, time zone and format.',
  {
    attributes: [
      ['label', 'Date'],
      ['pattern', 'date'],
      ['locale', 'en-US'],
    ],
    setup: ({ g, button }) => {
      g.values = { text: '2026-03-09', picker: '2026-03-09' };
      g.dateFormat = { dateStyle: 'full' };
      for (const calendar of ['gregory', 'buddhist', 'islamic'])
        button(calendar, () => (g.calendar = calendar));
      button(
        'Time zone Pacific/Kiritimati',
        () => (g.timeZone = 'Pacific/Kiritimati'),
      );
    },
    code: "g.values = { text: '2026-03-09', picker: '2026-03-09' };\ng.dateFormat = { dateStyle: 'full' };\nfor (const calendar of ['gregory', 'buddhist', 'islamic']) button(calendar, () => (g.calendar = calendar));\nbutton('Time zone Pacific/Kiritimati', () => (g.timeZone = 'Pacific/Kiritimati'));",
  },
);
