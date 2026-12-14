import { check, choice } from '../../lib/element-example.js';
import { datalistExample } from '../../lib/data-list-example.js';
import { WarDataListHarness } from '@warlockcode/warui';

const rows = (count = 12) =>
  Array.from({ length: count }, (_, i) => ({
    id: i + 1,
    name: `Item ${i + 1}`,
    group: ['Alpha', 'Beta', 'Gamma'][i % 3]!,
  }));

export default datalistExample({
  id: 'DATA-A14-F10',
  title: 'Unit test harness',
  expected:
    'The harness exposes queries and actions with stable, framework-free names.',
  controls: [check('ready', 'Wait for stable', true)],
  setup(list, values, log, button) {
    void values;
    void log;
    void button;
    list.itemKey = 'id';
    list.textField = 'name';
    list.descriptionField = 'group';
    list.items = rows(12);
    const harness = WarDataListHarness.create({
      getItemKeys: () => list.items.map((i) => (i as { id: number }).id),
      select: (key) => list.toggleKey(key as number),
      pressKey: () => undefined,
      getSelectedKeys: () => list.getSelectedKeys(),
      getFocusedKey: () => undefined,
      settled: () => list.updateComplete,
    });
    button('Select 3', async () => {
      harness.select(3);
      if (values.ready) await harness.waitForStable();
      log(JSON.stringify(harness.getSelectedKeys()));
    });
  },
});
