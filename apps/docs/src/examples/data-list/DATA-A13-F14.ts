import { check, choice } from '../../lib/element-example.js';
import { datalistExample } from '../../lib/data-list-example.js';
import { createHistoryAdapter, parseListState } from '@warlockcode/warui';

const rows = (count = 12) =>
  Array.from({ length: count }, (_, i) => ({
    id: i + 1,
    name: `Item ${i + 1}`,
    group: ['Alpha', 'Beta', 'Gamma'][i % 3]!,
  }));

export default datalistExample({
  id: 'DATA-A13-F14',
  title: 'Router integration with URL-synced state',
  expected:
    'State maps to a query string with a prefix; typing is debounced into one history entry.',
  controls: [
    choice('mode', 'History mode', 'push', ['push', 'replace']),
    choice('prefix', 'Prefix', 'l_', ['', 'l_', 'list.']),
  ],
  setup(list, values, log, button) {
    void values;
    list.itemKey = 'id';
    list.textField = 'name';
    list.descriptionField = 'group';
    list.items = rows(100);
    const adapter = createHistoryAdapter(
      { push: (q) => log(`push ?${q}`), replace: (q) => log(`replace ?${q}`) },
      {
        mode: values.mode as 'push' | 'replace',
        prefix: String(values.prefix),
      },
    );
    button('Page 2', () => adapter.update({ page: 2 }));
    button('Filter a', () => adapter.update({ filter: 'a' }));
    button('Parse ?page=3', () =>
      log(JSON.stringify(adapter.read(`${String(values.prefix)}page=3`))),
    );
    void parseListState;
  },
});
