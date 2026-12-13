import { dataviewExample } from '../../lib/data-view-example.js';
import { check } from '../../lib/element-example.js';

export default dataviewExample({
  id: 'DATA-A04-F15',
  title: 'Clear-all action',
  expected:
    'Clear all resets the chosen scopes in one change. With defaultFilters the view returns to those defaults instead of empty.',
  controls: [
    check('sort', 'Include sort in the scope', false),
    check('defaults', 'Start from defaultFilters', false),
    check('confirm', 'confirmClearAll', false),
  ],
  attributes: () => [
    ['layout', 'list'],
    ['searchable', ''],
    ['show-filter-chips', ''],
    ['show-clear-all', ''],
  ],
  setup(element, values) {
    element.searchable = true;
    element.showFilterChips = true;
    element.showClearAll = true;
    element.confirmClearAll = values.confirm === true;
    element.clearAllScope =
      values.sort === true
        ? ['search', 'facets', 'expression', 'sort']
        : ['search', 'facets', 'expression'];
    element.defaultFilters = values.defaults === true ? { color: ['red'] } : {};
    element.fieldMap = { title: 'name', subtitle: 'color' };
    element.facets = [
      { field: 'color', label: 'Color', type: 'checkbox' },
      { field: 'size', label: 'Size', type: 'checkbox' },
    ];
    element.facetState = { color: ['blue'], size: ['L'] };
    element.sortOptions = [{ field: 'name', label: 'Name' }];
    element.sortDescriptors = [{ field: 'name', direction: 'desc' }];
    element.searchText = 'item';
    element.data = Array.from({ length: 60 }, (_, id) => ({
      id,
      name: `Item ${id}`,
      color: ['red', 'blue', 'green'][id % 3],
      size: ['S', 'M', 'L'][id % 3],
    }));
  },
});
