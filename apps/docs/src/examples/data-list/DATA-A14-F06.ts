import { check, choice } from '../../lib/element-example.js';
import { datalistExample } from '../../lib/data-list-example.js';
import { migrateConfig } from '@warlockcode/warui';

const rows = (count = 12) =>
  Array.from({ length: count }, (_, i) => ({
    id: i + 1,
    name: `Item ${i + 1}`,
    group: ['Alpha', 'Beta', 'Gamma'][i % 3]!,
  }));

export default datalistExample({
  id: 'DATA-A14-F06',
  title: 'Migration guides with codemods',
  expected:
    'A dry run reports renames without changing the config; applying changes it.',
  controls: [check('dry', 'Dry run', true)],
  setup(list, values, log, button) {
    void values;
    void log;
    void button;
    list.itemKey = 'id';
    list.textField = 'name';
    list.descriptionField = 'group';
    list.items = rows(12);
    button('Migrate', () =>
      log(
        JSON.stringify(
          migrateConfig(
            { onSelect: 1, rowKey: 'id' },
            { dryRun: !!values.dry },
          ),
        ),
      ),
    );
  },
});
