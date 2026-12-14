import { check, choice } from '../../lib/element-example.js';
import { datalistExample } from '../../lib/data-list-example.js';
import { parseBehaviourSpec, verifiedBadge } from '@warlockcode/warui';

const rows = (count = 12) =>
  Array.from({ length: count }, (_, i) => ({
    id: i + 1,
    name: `Item ${i + 1}`,
    group: ['Alpha', 'Beta', 'Gamma'][i % 3]!,
  }));

export default datalistExample({
  id: 'DATA-A14-F18',
  title: 'Expected-behaviour notes backed by tests',
  expected:
    'Each statement is parsed and shows a verified badge only when its test passes.',
  controls: [check('pass', 'Linked test passes', true)],
  setup(list, values, log, button) {
    void values;
    void log;
    void button;
    list.itemKey = 'id';
    list.textField = 'name';
    list.descriptionField = 'group';
    list.items = rows(12);
    const spec = parseBehaviourSpec(
      'Given a list, when I press Space, then the item is selected',
      'select-space',
    )!;
    log(
      JSON.stringify(
        verifiedBadge([spec], new Set(values.pass ? ['select-space'] : [])),
      ),
    );
  },
});
