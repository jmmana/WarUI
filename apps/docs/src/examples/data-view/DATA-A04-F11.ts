import { dataviewExample } from '../../lib/data-view-example.js';
import { check, choice } from '../../lib/element-example.js';

export default dataviewExample({
  id: 'DATA-A04-F11',
  title: 'Date facet',
  expected:
    'A preset filters to its computed range in the chosen time zone. A custom range with a start after the end is rejected.',
  controls: [
    choice('zone', 'timeZone', 'UTC', [
      'UTC',
      'America/New_York',
      'Asia/Tokyo',
    ]),
    choice('granularity', 'granularity', 'day', ['day', 'month']),
  ],
  attributes: () => [['layout', 'list']],
  setup(element, values) {
    void values;
    element.fieldMap = { title: 'name', subtitle: 'ordered' };
    element.now = () => new Date('2026-03-11T12:00:00Z');
    element.facets = [
      {
        field: 'ordered',
        label: 'Order date',
        type: 'date',
        timeZone: String(values.zone ?? 'UTC'),
        granularity: String(values.granularity ?? 'day') as 'day',
      },
    ];
    element.data = Array.from({ length: 90 }, (_, id) => ({
      id,
      name: `Order ${id}`,
      ordered: new Date(
        Date.UTC(2026, 1, 1) + id * 86400000 + 3600000 * 23,
      ).toISOString(),
    }));
  },
});
