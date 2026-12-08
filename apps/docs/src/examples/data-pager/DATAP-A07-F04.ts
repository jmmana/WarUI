import {
  choice,
  dataPager,
  dataPagerExample,
  dataPagerSource,
} from '../../lib/data-pager-example.js';

export default dataPagerExample(
  {
    featureId: 'DATAP-A07-F04',
    title: 'Dates, times and calendars',
    description:
      'The last-updated time follows calendar, time zone and date format.',
    expectedBehavior: 'Dates change calendar and format.',
    controls: [
      choice('calendar', 'Calendar', 'gregory', [
        'gregory',
        'buddhist',
        'islamic',
        'japanese',
      ]),
      choice('zone', 'Time zone', 'UTC', [
        'UTC',
        'Asia/Tokyo',
        'America/Bogota',
      ]),
    ],
    render(target, values) {
      dataPager(target, [
        ['total', '95'],
        ['updated-at', '2026-03-01T12:00:00Z'],
        ['calendar', String(values.calendar)],
        ['time-zone', String(values.zone)],
        ['date-format', 'long'],
      ]);
    },
  },
  (frame) =>
    dataPagerSource(frame, [
      ['total', '95'],
      ['updated-at', '2026-03-01T12:00:00Z'],
      ['calendar', 'buddhist'],
    ]),
);
