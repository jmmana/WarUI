import { check, choice } from '../../lib/element-example.js';
import { datalistExample } from '../../lib/data-list-example.js';
import { auditPackage } from '@warlockcode/warui';

const rows = (count = 12) =>
  Array.from({ length: count }, (_, i) => ({
    id: i + 1,
    name: `Item ${i + 1}`,
    group: ['Alpha', 'Beta', 'Gamma'][i % 3]!,
  }));

export default datalistExample({
  id: 'DATA-A13-F19',
  title: 'Zero-telemetry, dependency-light adapter audit',
  expected:
    'The audit flags telemetry-like and heavy dependency lists; interactions make no network requests.',
  controls: [check('bad', 'Add a telemetry dependency', false)],
  setup(list, values, log, button) {
    void values;
    list.itemKey = 'id';
    list.textField = 'name';
    list.descriptionField = 'group';
    list.items = rows(10);
    const result = auditPackage({
      sideEffects: false,
      exports: { '.': {} },
      dependencies: values.bad ? { 'analytics-sdk': '1' } : {},
    });
    log(JSON.stringify(result));
    button('Re-run audit', () => log(JSON.stringify(result)));
  },
});
