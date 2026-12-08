import { warSearchBoxDemo } from '../../lib/search-box-demo.js';

export default warSearchBoxDemo(
  'SEAR-A09-F04',
  'Dates, times and calendars',
  'Suggestion dates follow locale, calendar and time zone.',
  {
    attributes: [
      ['label', 'Type "r"'],
      ['lang', 'ar-SA'],
      ['calendar', 'islamic-umalqura'],
      ['time-zone', 'Asia/Riyadh'],
    ],
    setup: (box) => {
      box.suggestions = [
        { label: 'Report', date: '2026-03-01T22:00:00Z' },
        { label: 'Review', date: '2026-06-15T12:00:00Z' },
      ];
    },
    actions: [
      [
        'Gregorian, en-GB',
        (box) => {
          box.lang = 'en-GB';
          box.calendar = 'gregory';
        },
      ],
      [
        'Hijri, ar-SA',
        (box) => {
          box.lang = 'ar-SA';
          box.calendar = 'islamic-umalqura';
        },
      ],
      [
        'Relative',
        (box) => {
          box.dateFormat = 'relative';
        },
      ],
    ],
    readout: (box) => `${box.lang} · ${box.calendar} · ${box.timeZone}`,
  },
);
