import { dataviewExample } from '../../lib/data-view-example.js';
import { choice } from '../../lib/element-example.js';

export default dataviewExample({
  id: 'DATA-A05-F22',
  title: 'Exporting and serializing grouped views',
  expected:
    'The export keeps group rows with their level and subtotals. Applying a copied view state to a second instance reproduces grouping, sorting and expansion.',
  controls: [choice('format', 'Format', 'csv', ['csv', 'json'])],
  attributes: () => [['layout', 'list']],
  setup(element, values) {
    element.fieldMap = { title: 'name', subtitle: 'dept' };
    element.keyField = 'id';
    element.groupBy = ['dept'];
    element.groupOptions = {
      groupAggregates: [
        { id: 'total', label: 'Total', field: 'amount', fn: 'sum' },
      ],
    };
    element.data = Array.from({ length: 12 }, (_, id) => ({
      id,
      name: `Expense ${id}`,
      dept: ['Sales', 'Ops', 'IT'][id % 3],
      amount: (id + 1) * 10,
    }));
    queueMicrotask(() => {
      element.dataset.exportPreview = element.exportGroupedView({
        format: values.format === 'json' ? 'json' : 'csv',
      });
    });
  },
});
