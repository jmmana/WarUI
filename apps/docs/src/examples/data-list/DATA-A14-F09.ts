import { check, choice } from '../../lib/element-example.js';
import { datalistExample } from '../../lib/data-list-example.js';
import { createDevtoolsHook } from '@warlockcode/warui';

const rows = (count = 12) =>
  Array.from({ length: count }, (_, i) => ({
    id: i + 1,
    name: `Item ${i + 1}`,
    group: ['Alpha', 'Beta', 'Gamma'][i % 3]!,
  }));

export default datalistExample({
  id: 'DATA-A14-F09',
  title: 'State snapshot and event log devtools hook',
  expected:
    'Snapshots round trip through JSON and every event reaches the hook.',
  controls: [check('hook', 'Enable hook', true)],
  setup(list, values, log, button) {
    void values;
    void log;
    void button;
    list.itemKey = 'id';
    list.textField = 'name';
    list.descriptionField = 'group';
    list.items = rows(12);
    const tools = createDevtoolsHook(
      values.hook ? (e) => log(`hook: ${e.type}`) : undefined,
    );
    list.addEventListener('war-selection-change', () =>
      tools.emit('selection'),
    );
    button('Snapshot', () =>
      log(tools.snapshot({ keys: list.getSelectedKeys() })),
    );
  },
});
