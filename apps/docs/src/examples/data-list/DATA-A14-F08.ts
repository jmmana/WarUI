import { check, choice } from '../../lib/element-example.js';
import { datalistExample } from '../../lib/data-list-example.js';
import { debugLines } from '@warlockcode/warui';

const rows = (count = 12) =>
  Array.from({ length: count }, (_, i) => ({
    id: i + 1,
    name: `Item ${i + 1}`,
    group: ['Alpha', 'Beta', 'Gamma'][i % 3]!,
  }));

export default datalistExample({
  id: 'DATA-A14-F08',
  title: 'Debug overlay inspector',
  expected: 'Each debug option adds a line to the overlay output.',
  controls: [
    check('keys', 'Show keys', true),
    check('range', 'Show virtual range', true),
  ],
  setup(list, values, log, button) {
    void values;
    void log;
    void button;
    list.itemKey = 'id';
    list.textField = 'name';
    list.descriptionField = 'group';
    list.items = rows(12);
    for (const line of debugLines(
      { keys: [1, 2, 3], renders: { row: 3 }, range: [0, 10], focus: 1 },
      { showKeys: !!values.keys, showVirtualRange: !!values.range },
    ))
      log(line);
  },
});
