import { check, choice } from '../../lib/element-example.js';
import { datalistExample } from '../../lib/data-list-example.js';
import { restoreSnapshot, serializeSnapshot } from '@warlockcode/warui';

const rows = (count = 12) =>
  Array.from({ length: count }, (_, i) => ({
    id: i + 1,
    name: `Item ${i + 1}`,
    group: ['Alpha', 'Beta', 'Gamma'][i % 3]!,
  }));

export default datalistExample({
  id: 'DATA-A13-F16',
  title: 'Server data prefetch and state transfer',
  expected:
    'A transferred snapshot hydrates with zero client requests; staleness triggers one refetch.',
  controls: [check('transfer', 'State transfer', true)],
  setup(list, values, log, button) {
    void values;
    list.itemKey = 'id';
    list.textField = 'name';
    list.descriptionField = 'group';
    let requests = 0;
    const json = serializeSnapshot(rows(20), { page: 1 }, 0);
    const restored = values.transfer
      ? restoreSnapshot(json, 1000, 500)
      : undefined;
    if (!restored) requests += 1;
    list.items = [...(restored?.items ?? rows(20))];
    log(`client requests: ${requests}`);
    button('Refetch after staleTime', () => {
      const again = restoreSnapshot(json, 1000, 5000);
      if (again?.stale) requests += 1;
      log(`client requests: ${requests}`);
    });
  },
});
