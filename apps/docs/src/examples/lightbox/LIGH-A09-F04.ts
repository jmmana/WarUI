import { warLightboxExample } from '../../lib/lightbox-example.js';

export default warLightboxExample(
  'LIGH-A09-F04',
  'Dates, times and calendars',
  'Dates change calendar, format and time zone.',
  {
    attributes: [
      ['mode', 'dock'],
      ['info-panel', true],
    ],
    setup: ({ s, button }) => {
      s.items = [{ ...s.items[0], date: '2027-01-01T12:00:00Z' }];
      s.infoFields = ['date'];
      button('Long', () => {
        s.dateFormat = { dateStyle: 'full' };
        s.open();
      });
      button('Persian calendar', () => {
        s.locale = 'fa-IR';
        s.calendar = 'persian';
        s.open();
      });
      button('Auckland', () => {
        s.timeZone = 'Pacific/Auckland';
        s.open();
      });
    },
    code: "s.items = [{ ...s.items[0], date: '2027-01-01T12:00:00Z' }];\ns.infoFields = ['date'];\nbutton('Long', () => { s.dateFormat = { dateStyle: 'full' }; s.open(); });\nbutton('Persian calendar', () => { s.locale = 'fa-IR'; s.calendar = 'persian'; s.open(); });\nbutton('Auckland', () => { s.timeZone = 'Pacific/Auckland'; s.open(); });",
  },
);
