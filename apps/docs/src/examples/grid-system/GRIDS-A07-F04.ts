import { warGridSystemExample } from '../../lib/grid-system-example.js';

export default warGridSystemExample(
  'GRIDS-A07-F04',
  'Dates, times and calendars',
  "Formats dates and times, with relative and absolute forms, in the user's locale and time zone, and supports non-Gregorian calendars where the the rows, columns and breakpoints contains dates.",
  {
    setup: async (demo) => {
      const { s, log, button } = demo;
      const day = new Date(Date.UTC(2026, 11, 8, 15, 30));
      button('en-US', () => {
        s.locale = 'en-US';
        log(s.format(day));
      });
      button('Japanese calendar', () => {
        s.locale = 'ja-JP';
        s.calendar = 'japanese';
        log(s.format(day));
      });
      button('Time zone Tokyo', () => {
        s.timeZone = 'Asia/Tokyo';
        s.dateFormat = { dateStyle: 'full', timeStyle: 'short' };
        log(s.format(day));
      });
    },
    code: "const day = new Date(Date.UTC(2026, 11, 8, 15, 30));\nbutton('en-US', () => { s.locale = 'en-US'; log(s.format(day)); });\nbutton('Japanese calendar', () => { s.locale = 'ja-JP'; s.calendar = 'japanese'; log(s.format(day)); });\nbutton('Time zone Tokyo', () => { s.timeZone = 'Asia/Tokyo'; s.dateFormat = { dateStyle: 'full', timeStyle: 'short' }; log(s.format(day)); });",
  },
);
