import { dataviewExample } from '../../lib/data-view-example.js';
import { check, choice } from '../../lib/element-example.js';

export default dataviewExample({
  id: 'DATA-A04-F13',
  title: 'Disjunctive facet counts and zero-count handling',
  expected:
    'Selecting one brand keeps the other brand counts for what you could add, and a selected option whose count drops to zero stays visible.',
  controls: [check('counts', 'showCounts', true)],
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
      },
      { field: 'color', label: 'Color', type: 'checkbox' },
    ];
    element.facetState = { brand: ['Acme'] };
    element.data = Array.from({ length: 60 }, (_, id) => ({
      id,
      name: `Item ${id}`,
      brand: ['Acme', 'Globex', 'Initech'][id % 3],
      color: ['red', 'green', 'blue', 'gray'][(id * 5) % 4],
    }));
  },
});
