import { warRangeSliderExample } from '../../lib/range-slider-example.js';

export default warRangeSliderExample(
  'RANG-A09-F04',
  'Dates, times and calendars',
  'Dates change calendar, format and time zone.',
  {
    attributes: [
      ['label', 'Stay'],
      ['type', 'date'],
      ['min', '2026-01-01'],
      ['max', '2026-12-31'],
      ['value', '2026-03-01,2026-03-15'],
    ],
    setup: ({ s, button }) => {
      button('Long format', () => {
        s.dateFormat = 'long';
      });
      button('Persian calendar', () => {
        s.locale = 'fa-IR';
        s.calendar = 'persian';
      });
      button('Time zone Tokyo', () => {
        s.timeZone = 'Asia/Tokyo';
      });
    },
    code: "button('Long format', () => { s.dateFormat = 'long'; });\nbutton('Persian calendar', () => { s.locale = 'fa-IR'; s.calendar = 'persian'; });\nbutton('Time zone Tokyo', () => { s.timeZone = 'Asia/Tokyo'; });",
  },
);
