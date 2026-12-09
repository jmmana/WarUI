import { warDropdownButtonExample } from '../../lib/dropdown-button-example.js';

export default warDropdownButtonExample(
  'DROPD-A07-F04',
  'Dates, times and calendars',
  'Entry dates use the chosen calendar, time zone and format.',
  {
    setup: ({ d, button }) => {
      d.items = [{ id: 'a', label: 'Due', date: Date.UTC(2027, 0, 15, 12) }];
      d.dateFormat = { dateStyle: 'long' };
      button('Gregorian', () => {
        d.lang = 'en-US';
        d.calendar = '';
        d.requestUpdate();
        void d.show();
      });
      button('Islamic (Umm al-Qura)', () => {
        d.lang = 'en-US';
        d.calendar = 'islamic-umalqura';
        d.requestUpdate();
        void d.show();
      });
    },
    code: "d.items = [{ id: 'a', label: 'Due', date: Date.UTC(2027, 0, 15, 12) }];\nd.dateFormat = { dateStyle: 'long' };\nbutton('Gregorian', () => { d.lang = 'en-US'; d.calendar = ''; d.requestUpdate(); void d.show(); });\nbutton('Islamic (Umm al-Qura)', () => { d.lang = 'en-US'; d.calendar = 'islamic-umalqura'; d.requestUpdate(); void d.show(); });",
  },
);
