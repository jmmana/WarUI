import { check, choice } from '../../lib/element-example.js';
import { datalistExample } from '../../lib/data-list-example.js';
import { runA11yAudit } from '@warlockcode/warui';

const rows = (count = 12) =>
  Array.from({ length: count }, (_, i) => ({
    id: i + 1,
    name: `Item ${i + 1}`,
    group: ['Alpha', 'Beta', 'Gamma'][i % 3]!,
  }));

export default datalistExample({
  id: 'DATA-A14-F13',
  title: 'Automated accessibility test suite',
  expected:
    'The audit reports missing names and roving tabindex problems in rendered markup.',
  controls: [check('broken', 'Break the markup', false)],
  setup(list, values, log, button) {
    void values;
    void log;
    void button;
    list.itemKey = 'id';
    list.textField = 'name';
    list.descriptionField = 'group';
    list.items = rows(12);
    button('Audit', () => {
      const root = document.createElement('div');
      root.innerHTML = values.broken
        ? '<ul role="listbox"><li role="option" tabindex="0"></li><li role="option" tabindex="0"></li></ul>'
        : '<ul role="listbox" aria-label="Items"><li role="option" tabindex="0"></li><li role="option" tabindex="-1"></li></ul>';
      log(JSON.stringify(runA11yAudit(root)));
    });
  },
});
