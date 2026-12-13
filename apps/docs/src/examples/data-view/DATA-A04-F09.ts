import { dataviewExample } from '../../lib/data-view-example.js';
import { check, choice } from '../../lib/element-example.js';

export default dataviewExample({
  id: 'DATA-A04-F09',
  title: 'Checkbox facet with counts',
  expected:
    'Checking several brands shows items from any of them. Counts sit next to each label and Show more reveals hidden options.',
  controls: [
    check('counts', 'showCounts', true),
    choice('order', 'sortOptionsBy', 'count', ['count', 'label']),
    choice('limit', 'limit', '5', ['3', '5', '8']),
  ],
  attributes: () => [['layout', 'list']],
  setup(element, values) {
    void values;
    element.fieldMap = { title: 'name', subtitle: 'brand' };
    element.facets = [
      {
        field: 'brand',
        label: 'Brand',
        type: 'checkbox',
        showCounts: values.counts !== false,
        sortOptionsBy: String(values.order ?? 'count') as 'count',
        limit: Number(values.limit ?? 5),
        includeEmpty: true,
      },
    ];
    const brands = [
      'Acme',
      'Globex',
      'Initech',
      'Umbrella',
      'Hooli',
      'Stark',
      'Wayne',
      'Wonka',
    ];
    element.data = Array.from({ length: 80 }, (_, id) => ({
      id,
      name: `Item ${id}`,
      brand: id % 17 === 0 ? null : brands[(id * 3) % 8],
    }));
  },
});
