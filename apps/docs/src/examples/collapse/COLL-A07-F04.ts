import { collapseExample } from '../../lib/collapse-example.js';

export default collapseExample(
  'COLL-A07-F04',
  'Dates, times and calendars',
  'The date changes calendar and format; the spoken description uses the same text.',
  {
    name: 'calendar',
    label: 'Calendar',
    type: 'select',
    default: 'islamic-umalqura',
    options: [
      { value: 'gregory', label: 'Gregorian' },
      { value: 'islamic-umalqura', label: 'Hijri (Umm al-Qura)' },
      { value: 'buddhist', label: 'Buddhist' },
      { value: 'japanese', label: 'Japanese' },
    ],
  },
  {
    date: '2024-03-15T23:30:00Z',
    'format-locale': 'ar-SA',
    'time-zone': 'Asia/Riyadh',
  },
  (panel, value) => {
    panel.setAttribute('calendar', String(value));
    panel.dateFormat = { dateStyle: 'long' };
  },
);
