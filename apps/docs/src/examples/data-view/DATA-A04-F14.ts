import { dataviewExample } from '../../lib/data-view-example.js';
import { check, choice } from '../../lib/element-example.js';

export default dataviewExample({
  id: 'DATA-A04-F14',
  title: 'Removable filter chips',
  expected:
    'Every active filter appears as a chip. Removing a chip updates the facet panel and the results together, and grouped chips remove the whole facet.',
  controls: [
    check('chips', 'showFilterChips', true),
    choice('grouping', 'chipGrouping', 'facet', ['facet', 'value']),
    check('format', 'Custom chipFormatter', false),
  ],
  attributes: (values) => [
    ['layout', 'list'],
    ['searchable', ''],
    ...(values.chips === false
      ? []
      : ([['show-filter-chips', '']] as [string, string][])),
    ['chip-grouping', String(values.grouping ?? 'facet')],
  ],
  setup(element, values) {
    element.searchable = true;
    element.showFilterChips = values.chips !== false;
    element.chipGrouping = String(values.grouping ?? 'facet') as 'facet';
    element.chipFormatter =
      values.format === true ? (filter) => `[${filter.label}]` : undefined;
    element.fieldMap = { title: 'name', subtitle: 'brand' };
    element.facets = [
      { field: 'brand', label: 'Brand', type: 'checkbox' },
      { field: 'price', label: 'Price', type: 'range' },
    ];
    element.facetState = {
      brand: ['Acme', 'Globex'],
      price: { min: 50, max: 200 },
    };
    element.searchText = 'desk';
    element.data = Array.from({ length: 60 }, (_, id) => ({
      id,
      name: id % 3 ? `Desk ${id}` : `Chair ${id}`,
      brand: ['Acme', 'Globex', 'Initech'][id % 3],
      price: 20 + ((id * 17) % 250),
    }));
  },
});
