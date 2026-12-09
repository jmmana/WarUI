import { warRangeSliderExample } from '../../lib/range-slider-example.js';

export default warRangeSliderExample(
  'RANG-A06-F10',
  'Multi-locale numbers and calendars',
  'Locale and calendar change numbers and dates.',
  {
    attributes: [
      ['label', 'Dates'],
      ['type', 'date'],
      ['min', '2026-01-01'],
      ['max', '2026-12-31'],
      ['value', '2026-03-01,2026-06-30'],
    ],
    setup: ({ s, button }) => {
      button('German', () => {
        s.locale = 'de-DE';
        s.calendar = '';
      });
      button('Japanese calendar', () => {
        s.locale = 'ja-JP';
        s.calendar = 'japanese';
      });
      button('Islamic calendar', () => {
        s.locale = 'ar-SA';
        s.calendar = 'islamic-umalqura';
      });
    },
    code: "button('German', () => { s.locale = 'de-DE'; s.calendar = ''; });\nbutton('Japanese calendar', () => { s.locale = 'ja-JP'; s.calendar = 'japanese'; });\nbutton('Islamic calendar', () => { s.locale = 'ar-SA'; s.calendar = 'islamic-umalqura'; });",
  },
);
