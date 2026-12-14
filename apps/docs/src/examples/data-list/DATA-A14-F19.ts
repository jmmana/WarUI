import { check, choice } from '../../lib/element-example.js';
import { datalistExample } from '../../lib/data-list-example.js';
import { guardItem } from '@warlockcode/warui';

const rows = (count = 12) =>
  Array.from({ length: count }, (_, i) => ({
    id: i + 1,
    name: `Item ${i + 1}`,
    group: ['Alpha', 'Beta', 'Gamma'][i % 3]!,
  }));

export default datalistExample({
  id: 'DATA-A14-F19',
  title: 'Diagnostic error codes and boundaries',
  expected:
    'A failing item renders its fallback and reports a coded error without breaking the list.',
  controls: [check('throw', 'Throw while rendering', true)],
  setup(list, values, log, button) {
    void values;
    void log;
    void button;
    list.itemKey = 'id';
    list.textField = 'name';
    list.descriptionField = 'group';
    list.items = rows(12);
    button('Render item 3', () =>
      log(
        guardItem(
          () => {
            if (values.throw) throw new Error('bad');
            return 'rendered';
          },
          (e) => `fallback ${e.code}`,
          (e) => log(JSON.stringify({ code: e.code, key: e.itemKey })),
          3,
        ),
      ),
    );
  },
});
