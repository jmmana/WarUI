import { dataviewExample } from '../../lib/data-view-example.js';
import { choice } from '../../lib/element-example.js';

export default dataviewExample({
  id: 'DATA-A10-F07',
  title: 'Intl date and time formatting with time zones',
  expected:
    'Dates format with Intl.DateTimeFormat for the locale, time zone and hour cycle. Date-only values are calendar dates and never shift between zones. Cells render <time datetime>.',
  controls: [
    choice('locale', 'locale', 'en-US', ['en-US', 'de-DE', 'ja-JP']),
    choice('zone', 'timeZone', 'UTC', [
      'UTC',
      'America/New_York',
      'Asia/Tokyo',
    ]),
  ],
  attributes: (values) => [
    ['layout', 'table'],
    ['locale', String(values.locale)],
  ],
  setup(element, values) {
    element.keyField = 'id';
    element.formatting = { timeZone: String(values.zone) };
    element.rowColumns = [
      { field: 'name', header: 'Event' },
      { field: 'when', header: 'When', format: 'date' },
      { field: 'day', header: 'Day', format: 'date', valueType: 'date' },
    ];
    element.data = [
      {
        id: 1,
        name: 'Launch',
        when: '2026-03-08T07:30:00Z',
        day: '2026-03-08',
      },
      { id: 2, name: 'Bad', when: 'nope', day: '2026-12-31' },
    ];
  },
});
