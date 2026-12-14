import { check, choice } from '../../lib/element-example.js';
import { datalistExample } from '../../lib/data-list-example.js';
import { planScaffold } from '@warlockcode/warui';

const rows = (count = 12) =>
  Array.from({ length: count }, (_, i) => ({
    id: i + 1,
    name: `Item ${i + 1}`,
    group: ['Alpha', 'Beta', 'Gamma'][i % 3]!,
  }));

export default datalistExample({
  id: 'DATA-A14-F21',
  title: 'Starter templates and scaffolding CLI',
  expected:
    'The plan lists files and commands for the chosen template and binding.',
  controls: [
    choice('template', 'Template', 'basic', ['basic', 'virtualized', 'server']),
    check('tests', 'With tests', true),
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
        planScaffold({
          template: values.template as 'basic',
          binding: 'react',
          withTests: !!values.tests,
        }),
      ),
    );
  },
});
