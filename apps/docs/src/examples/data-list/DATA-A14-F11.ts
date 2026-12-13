import { check, choice } from '../../lib/element-example.js';
import { datalistExample } from '../../lib/data-list-example.js';
import { WarDataListMockDataSource, createFixtures } from '@warlockcode/warui';

const rows = (count = 12) =>
  Array.from({ length: count }, (_, i) => ({
    id: i + 1,
    name: `Item ${i + 1}`,
    group: ['Alpha', 'Beta', 'Gamma'][i % 3]!,
  }));

export default datalistExample({
  id: 'DATA-A14-F11',
  title: 'Mock data sources and test fixtures',
  expected:
    'Seeded fixtures are reproducible and the mock source can fail on a chosen page.',
  controls: [choice('fail', 'Fail on page', '0', ['0', '2', '3'])],
  setup(list, values, log, button) {
    void values;
    void log;
    void button;
    list.itemKey = 'id';
    list.textField = 'name';
    list.descriptionField = 'group';
    list.items = rows(12);
    const data = createFixtures(
      { id: 'id', name: 'name', group: ['Alpha', 'Beta'] },
      50,
      7,
    );
    const source = new WarDataListMockDataSource(data, {
      failOnPage: Number(values.fail),
    });
    button('Load page 2', () => {
      source.load(2, 10).then(
        (r) => log(`items=${r.items.length} total=${r.total}`),
        (e: Error) => log(e.message),
      );
    });
  },
});
