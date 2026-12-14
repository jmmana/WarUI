import { dataviewExample } from '../../lib/data-view-example.js';
import { check, choice } from '../../lib/element-example.js';

const PRIORITY = ['Critical', 'High', 'Medium', 'Low'];
const SIZE = ['XS', 'S', 'M', 'L', 'XL', 'XXL'];
const rank = (order: string[], value: unknown): number => {
  const at = order.indexOf(String(value));
  return at < 0 ? order.length : at;
};
const version = (a: unknown, b: unknown): number => {
  const x = String(a).split('.').map(Number);
  const y = String(b).split('.').map(Number);
  for (let i = 0; i < Math.max(x.length, y.length); i += 1) {
    const delta = (x[i] ?? 0) - (y[i] ?? 0);
    if (delta) return delta;
  }
  return 0;
};

export default dataviewExample({
  id: 'DATA-A04-F03',
  title: 'Custom comparators',
  expected:
    'With the custom comparator on, Priority sorts by severity, Size by garment order and Version by segment. Off shows the naive alphabetical order.',
  controls: [
    choice('field', 'Sort field', 'priority', ['priority', 'size', 'version']),
    check('custom', 'Use the custom comparator', true),
    check('accessor', 'Use sortValue accessor mode', false),
  ],
  attributes: () => [['layout', 'list']],
  setup(element, values) {
    const custom = values.custom !== false;
    const accessor = values.accessor === true;
    const field = String(values.field ?? 'priority');
    const pick = (name: string) => ({
      comparator:
        custom && !accessor
          ? (a: unknown, b: unknown) =>
              name === 'priority'
                ? rank(PRIORITY, a) - rank(PRIORITY, b)
                : name === 'size'
                  ? rank(SIZE, a) - rank(SIZE, b)
                  : version(a, b)
          : undefined,
      sortValue:
        custom && accessor
          ? (item: Record<string, unknown>) =>
              name === 'priority'
                ? rank(PRIORITY, item[name])
                : name === 'size'
                  ? rank(SIZE, item[name])
                  : String(item[name])
                      .split('.')
                      .map((part) => part.padStart(4, '0'))
                      .join('.')
          : undefined,
    });
    element.sortOptions = ['priority', 'size', 'version'].map((name) => ({
      field: name,
      label: name,
      ...pick(name),
    }));
    element.sortDescriptors = [{ field, direction: 'asc' }];
    element.fieldMap = { title: field, subtitle: 'id' };
    element.data = Array.from({ length: 24 }, (_, id) => ({
      id,
      priority: PRIORITY[(id * 5) % 4],
      size: SIZE[(id * 7) % 6],
      version: `1.${(id * 3) % 12}.${id % 4}`,
    }));
  },
});
