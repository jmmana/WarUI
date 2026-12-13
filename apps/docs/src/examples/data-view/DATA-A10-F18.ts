import { dataviewExample } from '../../lib/data-view-example.js';
import { choice } from '../../lib/element-example.js';
import {
  calendarMonthDays,
  displayDate,
  shiftCalendarMonth,
} from '@warlockcode/warui';

export default dataviewExample({
  id: 'DATA-A10-F18',
  title: 'Alternative calendar systems in date facets',
  expected:
    'Dates display in the chosen calendar while filter values stay ISO 8601. Month navigation follows the calendar month lengths; an unsupported calendar falls back to gregory.',
  controls: [
    choice('calendar', 'calendar', 'islamic-umalqura', [
      'gregory',
      'islamic-umalqura',
      'hebrew',
      'buddhist',
      'japanese',
      'persian',
    ]),
  ],
  attributes: () => [['layout', 'list']],
  setup(element, values, log) {
    const calendar = String(values.calendar);
    element.keyField = 'id';
    element.data = [{ id: 1, name: 'Event', date: '2026-12-09' }];
    log(`display: ${displayDate('2026-12-09', 'en', calendar)}`);
    log(`ISO filter value: 2026-12-09`);
    log(
      `days in month: ${calendarMonthDays('2026-12-09', 'en', calendar).length}`,
    );
    log(
      `next month starts: ${shiftCalendarMonth('2026-12-09', 1, 'en', calendar)}`,
    );
  },
});
