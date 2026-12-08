import { warListBoxExample } from '../../lib/list-box-example.js';

export default warListBoxExample(
  'LIST-A09-F04',
  'Dates, times and calendars',
  'Dates change calendar, format and time zone.',
  {
    attributes: [['label', 'Holidays']],
    setup: ({ s, button }) => {
      s.items = [
        { value: 'n', text: 'New year', date: '2027-01-01T12:00:00Z' },
        { value: 'm', text: 'Labour day', date: '2027-05-01T12:00:00Z' },
      ];
      button('Long', () => {
        s.dateFormat = { dateStyle: 'long' };
      });
      button('Persian calendar', () => {
        s.locale = 'fa-IR';
        s.calendar = 'persian';
      });
      button('Time zone Auckland', () => {
        s.timeZone = 'Pacific/Auckland';
      });
    },
    code: "s.items = [{ value: 'n', text: 'New year', date: '2027-01-01T12:00:00Z' }, { value: 'm', text: 'Labour day', date: '2027-05-01T12:00:00Z' }];\nbutton('Long', () => { s.dateFormat = { dateStyle: 'long' }; });\nbutton('Persian calendar', () => { s.locale = 'fa-IR'; s.calendar = 'persian'; });\nbutton('Time zone Auckland', () => { s.timeZone = 'Pacific/Auckland'; });",
  },
);
