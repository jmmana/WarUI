import { check, choice } from '../../lib/element-example.js';
import { datalistExample } from '../../lib/data-list-example.js';
import { createDeterministicScheduler } from '@warlockcode/warui';

const rows = (count = 12) =>
  Array.from({ length: count }, (_, i) => ({
    id: i + 1,
    name: `Item ${i + 1}`,
    group: ['Alpha', 'Beta', 'Gamma'][i % 3]!,
  }));

export default datalistExample({
  id: 'DATA-A14-F15',
  title: 'Deterministic test mode',
  expected:
    'Scheduled work runs only when flushed, so timing never makes tests flaky.',
  controls: [choice('advance', 'Advance ms', '10', ['10', '50', '1000'])],
  setup(list, values, log, button) {
    void values;
    void log;
    void button;
    list.itemKey = 'id';
    list.textField = 'name';
    list.descriptionField = 'group';
    list.items = rows(12);
    const scheduler = createDeterministicScheduler();
    scheduler.schedule(() => log('debounced filter'), 40);
    scheduler.schedule(() => log('animation end'), 200);
    button('Flush', () =>
      log(`ran ${scheduler.flushScheduled(Number(values.advance))}`),
    );
  },
});
