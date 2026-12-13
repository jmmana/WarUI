import { dataviewExample } from '../../lib/data-view-example.js';
import { choice } from '../../lib/element-example.js';

export default dataviewExample({
  id: 'DATA-A05-F09',
  title: 'Group aggregates in header and footer summaries',
  expected:
    'Each group shows its sum and average of the leaf values, in the header, the footer or both. The grand total follows the last group.',
  controls: [
    choice('position', 'groupSummaryPosition', 'header', [
      'header',
      'footer',
      'both',
    ]),
  ],
  attributes: () => [['layout', 'list']],
  setup(element, values) {
    element.fieldMap = { title: 'name', subtitle: 'status' };
    element.groupBy = 'status';
    element.groupOptions = {
      groupSummaryPosition: String(values.position ?? 'header') as
        'header' | 'footer' | 'both',
      grandTotal: true,
      groupAggregates: [
        {
          id: 'sum',
          label: 'Sum',
          field: 'amount',
          fn: 'sum',
          format: { style: 'currency', currency: 'USD' },
        },
        { id: 'avg', label: 'Avg', field: 'amount', fn: 'avg' },
      ],
    };
    element.data = Array.from({ length: 30 }, (_, id) => ({
      id,
      name: `Invoice ${id}`,
      status: ['open', 'paid', 'late'][id % 3],
      amount: (id + 1) * 25,
    }));
  },
});
