import { check, choice } from '../../lib/element-example.js';
import { datalistExample } from '../../lib/data-list-example.js';
import { createDeprecationNotifier } from '@warlockcode/warui';

const rows = (count = 12) =>
  Array.from({ length: count }, (_, i) => ({
    id: i + 1,
    name: `Item ${i + 1}`,
    group: ['Alpha', 'Beta', 'Gamma'][i % 3]!,
  }));

export default datalistExample({
  id: 'DATA-A14-F05',
  title: 'Deprecation policy with runtime notices',
  expected:
    'Deprecated members warn once, always or never according to the policy.',
  controls: [choice('mode', 'Warnings', 'once', ['once', 'always', 'off'])],
  setup(list, values, log, button) {
    void values;
    void log;
    void button;
    list.itemKey = 'id';
    list.textField = 'name';
    list.descriptionField = 'group';
    list.items = rows(12);
    const notify = createDeprecationNotifier(values.mode as 'once', (d) =>
      log(`${d.code} ${d.message}`),
    );
    button('Use onSelect', () => notify('onSelect', 'onSelectionChange'));
  },
});
