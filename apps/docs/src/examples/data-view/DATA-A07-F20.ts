import { dataviewExample } from '../../lib/data-view-example.js';
import { choice } from '../../lib/element-example.js';

export default dataviewExample({
  id: 'DATA-A07-F20',
  title: 'Selection limits and validation',
  expected:
    'At the limit the remaining checkboxes are disabled with "Limit of N reached"; replace-oldest drops the earliest selection; the validator rejects another category with a reason.',
  controls: [
    choice('maxSelection', 'Max selection', '4', ['1', '2', '4', '10']),
    choice('limitBehavior', 'Limit behavior', 'block', [
      'block',
      'replace-oldest',
    ]),
    choice('sameCategory', 'Require same category', 'off', ['on', 'off']),
  ],
  attributes: () => [['layout', 'list']],
  setup(element, values, log) {
    element.fieldMap = { title: 'name' };
    element.keyField = 'id';
    element.selectionMode = 'checkbox';
    const category = (key: number): number => key % 3;
    element.selectionOptions = {
      maxSelection: Number(values.maxSelection),
      limitBehavior: values.limitBehavior as 'block' | 'replace-oldest',
      validateSelection:
        values.sameCategory === 'on'
          ? (keys) =>
              new Set(keys.map((key) => category(Number(key)))).size <= 1 ||
              'Pick items from one category'
          : undefined,
      onSelectionRejected: (rejection) =>
        log(`${rejection.keys.length} rejected: ${rejection.reason}`),
    };
    element.data = Array.from({ length: 36 }, (_, id) => ({
      id,
      name: `Product ${id + 1}`,
    }));
  },
});
