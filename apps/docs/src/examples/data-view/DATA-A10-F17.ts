import { dataviewExample } from '../../lib/data-view-example.js';
import { choice } from '../../lib/element-example.js';
import { resolveFirstDay, weekBounds, weekdayNames } from '@warlockcode/warui';

export default dataviewExample({
  id: 'DATA-A10-F17',
  title: 'Configurable first day of week in date facets',
  expected:
    'The first day follows the locale (Intl week info) unless overridden. Weekday names, the this-week preset and week numbers all use the same first day.',
  controls: [
    choice('locale', 'locale', 'en-US', [
      'en-US',
      'de-DE',
      'ar-EG',
      'he-IL',
      'ja-JP',
    ]),
    choice('first', 'firstDayOfWeek', 'auto', ['auto', '1', '6', '7']),
  ],
  attributes: (values) => [
    ['layout', 'list'],
    ['locale', String(values.locale)],
  ],
  setup(element, values, log) {
    const first = resolveFirstDay(
      String(values.locale),
      values.first === 'auto' ? 'auto' : Number(values.first),
    );
    element.keyField = 'id';
    element.facets = [
      {
        type: 'date',
        field: 'due',
        label: 'Due',
        firstDayOfWeek:
          values.first === 'auto' ? 'auto' : (Number(values.first) as 1),
        weekLocale: String(values.locale),
        presets: [{ id: 'thisWeek', label: 'This week' }],
      } as never,
    ];
    element.data = [{ id: 1, name: 'Task', due: '2026-12-09' }];
    log(
      `first day ${first}: ${weekdayNames(String(values.locale), first, 'short').join(' ')}`,
    );
    log(JSON.stringify(weekBounds('2026-12-09', first)));
  },
});
