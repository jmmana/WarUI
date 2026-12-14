import { dataviewExample } from '../../lib/data-view-example.js';
import { choice } from '../../lib/element-example.js';

export default dataviewExample({
  id: 'DATA-A09-F17',
  title: 'Set size and position semantics for large data',
  expected:
    'Every rendered item exposes aria-posinset and aria-setsize for its logical position, or aria-setsize -1 when the total is unknown.',
  controls: [choice('total', 'totalCount', 'known', ['known', 'unknown'])],
  attributes: () => [['layout', 'list']],
  setup(element, values, log) {
    element.fieldMap = { title: 'name' };
    element.keyField = 'id';
    element.a11y = {
      label: 'Orders',
      announcer: 'off',
      totalCount: values.total === 'unknown' ? 'unknown' : 5000,
    };
    element.data = Array.from({ length: 5000 }, (_, id) => ({
      id,
      name: `Order ${id + 1}`,
    }));
    element.addEventListener('focusin', (event) => {
      const row = (
        event.composedPath()[0] as HTMLElement | undefined
      )?.closest?.('[data-war-row]');
      if (row)
        log(
          `${row.getAttribute('aria-posinset')} of ${row.getAttribute('aria-setsize')}`,
        );
    });
  },
});
