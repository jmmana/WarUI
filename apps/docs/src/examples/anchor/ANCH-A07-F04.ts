import { warAnchorExample } from '../../lib/anchor-example.js';

export default warAnchorExample(
  'ANCH-A07-F04',
  'Dates, times and calendars',
  'Dates use the chosen calendar, time zone and format.',
  {
    setup: ({ d, button }) => {
      d.items = [
        {
          id: 'introduction',
          label: 'Release',
          date: Date.UTC(2027, 0, 15, 12),
        },
      ];
      d.dateFormat = { dateStyle: 'long' };
      d.timeZone = 'UTC';
      button('Gregorian', () => {
        d.lang = 'en';
        d.calendar = '';
      });
      button('Islamic (Umm al-Qura)', () => {
        d.lang = 'en';
        d.calendar = 'islamic-umalqura';
      });
    },
    code: "d.items = [{ id: 'introduction', label: 'Release', date: Date.UTC(2027, 0, 15, 12) }];\nd.dateFormat = { dateStyle: 'long' };\nd.timeZone = 'UTC';\nbutton('Gregorian', () => { d.lang = 'en'; d.calendar = ''; });\nbutton('Islamic (Umm al-Qura)', () => { d.lang = 'en'; d.calendar = 'islamic-umalqura'; });",
  },
);
