import { dataviewExample } from '../../lib/data-view-example.js';
import { choice } from '../../lib/element-example.js';

export default dataviewExample({
  id: 'DATA-A10-F08',
  title: 'Relative time and localized durations',
  expected:
    'Relative cells say "3 hours ago" in the locale with the absolute date in the title, refresh text only, and pause while hidden. Durations use the locale unit names.',
  controls: [choice('locale', 'locale', 'en-US', ['en-US', 'es-ES', 'ja-JP'])],
  attributes: (values) => [
    ['layout', 'table'],
    ['locale', String(values.locale)],
  ],
  setup(element) {
    element.keyField = 'id';
    element.formatting = { relativeRefreshInterval: 30000 };
    element.rowColumns = [
      { field: 'name', header: 'Job' },
      { field: 'at', header: 'Finished', format: 'relative' },
      { field: 'took', header: 'Took', format: 'duration' },
    ];
    const now = Date.now();
    element.data = [
      {
        id: 1,
        name: 'Build',
        at: new Date(now - 3 * 3600_000).toISOString(),
        took: 3725,
      },
      {
        id: 2,
        name: 'Deploy',
        at: new Date(now + 2 * 86400_000).toISOString(),
        took: 59,
      },
    ];
  },
});
