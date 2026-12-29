import { choice } from '../../lib/element-example.js';
import { createLanguageExample } from '../../lib/property-grid-language-example.js';

export default createLanguageExample({
  id: 'PROP-A24-F12',
  title: 'Dates as the locale writes them',
  expected:
    'The pattern and digits follow the locale; the stored value stays ISO. Dates of the Gregorian calendar open the date picker of the library.',
  code: "grid.timeZone = 'UTC';\ngrid.calendar = 'buddhist';",
  locales: ['en-GB', 'en-US', 'ja-JP', 'ar-SA', 'fa-IR', 'th-TH'],
  controls: [
    choice('zone', 'Time zone', 'UTC', ['UTC', 'America/Bogota', 'Asia/Tokyo']),
    choice('calendar', 'Calendar', 'gregory', [
      'gregory',
      'islamic-umalqura',
      'persian',
      'buddhist',
    ]),
    choice('first', 'First day of week', '1', ['0', '1', '6']),
  ],
  grid: (values) => ({
    value: { publishAt: '2024-12-31T23:30:00.000Z', expires: '2025-01-15' },
    descriptors: {
      publishAt: { type: 'datetime' },
      expires: { type: 'date' },
    },
    timeZone: String(values['zone']),
    firstDayOfWeek: Number(values['first']),
    calendar: String(values['calendar']),
  }),
});
