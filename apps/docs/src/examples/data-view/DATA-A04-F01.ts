import { dataviewExample } from '../../lib/data-view-example.js';
import { check, choice } from '../../lib/element-example.js';

export default dataviewExample({
  id: 'DATA-A04-F01',
  title: 'Single-field sort via toolbar dropdown',
  expected:
    'Choosing a field reorders items right away, the direction button reverses the order, and Unsorted restores source order.',
  controls: [
    choice('field', 'Default sort', 'name', [
      'name',
      'price',
      'rating',
      'created',
    ]),
    check('unsorted', "Show the 'Unsorted' option", true),
    check('direction', 'Show the direction button', true),
  ],
  attributes: (values) => [
    ['layout', 'list'],
    ['sort-dropdown-label', 'Sort'],
    ...(values.unsorted === false
      ? []
      : ([['show-unsorted', '']] as [string, string][])),
    ...(values.direction === false
      ? []
      : ([['show-sort-direction', '']] as [string, string][])),
  ],
  setup(element, values) {
    element.showUnsorted = values.unsorted !== false;
    element.showSortDirection = values.direction !== false;
    element.sortOptions = [
      { field: 'name', label: 'Name' },
      { field: 'price', label: 'Price', defaultDirection: 'desc' },
      { field: 'rating', label: 'Rating', defaultDirection: 'desc' },
      { field: 'created', label: 'Created' },
    ];
    element.fieldMap = { title: 'name', subtitle: 'price' };
    element.sortDescriptors = [
      { field: String(values.field ?? 'name'), direction: 'asc' },
    ];
    element.data = Array.from({ length: 40 }, (_, id) => ({
      id,
      name: `Product ${String.fromCharCode(65 + ((id * 7) % 26))}${id}`,
      price: ((id * 37) % 100) + 5,
      rating: (id % 5) + 1,
      created: `2026-01-${String((id % 28) + 1).padStart(2, '0')}`,
    }));
  },
});
