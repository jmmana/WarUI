import { dataviewExample } from '../../lib/data-view-example.js';
import { check, choice } from '../../lib/element-example.js';

export default dataviewExample({
  id: 'DATA-A04-F10',
  title: 'Range facet',
  expected:
    'Entering a minimum and maximum filters the items. The histogram dims buckets outside the range and an invalid range shows an inline error.',
  controls: [
    check('histogram', 'showHistogram', true),
    choice('buckets', 'bucketCount', '20', ['5', '10', '20']),
    check('inclusive', 'inclusive bounds', true),
  ],
  attributes: () => [['layout', 'list']],
  setup(element, values) {
    void values;
    element.fieldMap = { title: 'name', subtitle: 'price' };
    element.facets = [
      {
        field: 'price',
        label: 'Price',
        type: 'range',
        showHistogram: values.histogram !== false,
        bucketCount: Number(values.buckets ?? 20),
        inclusive: values.inclusive !== false,
      },
    ];
    element.data = Array.from({ length: 120 }, (_, id) => ({
      id,
      name: `Item ${id}`,
      price: 3 + ((id * 97) % 978),
    }));
  },
});
