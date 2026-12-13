import { check, choice } from '../../lib/element-example.js';
import { datalistExample } from '../../lib/data-list-example.js';
import { checkDevWarnings } from '@warlockcode/warui';

const rows = (count = 12) =>
  Array.from({ length: count }, (_, i) => ({
    id: i + 1,
    name: `Item ${i + 1}`,
    group: ['Alpha', 'Beta', 'Gamma'][i % 3]!,
  }));

export default datalistExample({
  id: 'DATA-A14-F07',
  title: 'Dev-mode misuse warnings',
  expected:
    'Misuse is reported with a stable code and can be filtered by code.',
  controls: [
    check('dup', 'Duplicate keys', true),
    check('virtual', 'Virtualize without height', true),
  ],
  setup(list, values, log, button) {
    void values;
    void log;
    void button;
    list.itemKey = 'id';
    list.textField = 'name';
    list.descriptionField = 'group';
    list.items = rows(12);
    log(
      JSON.stringify(
        checkDevWarnings({
          items: values.dup ? [{ id: 1 }, { id: 1 }] : [{ id: 1 }],
          itemKey: 'id',
          virtualize: !!values.virtual,
        }),
      ),
    );
  },
});
