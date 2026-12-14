import { dataviewExample } from '../../lib/data-view-example.js';
import { check } from '../../lib/element-example.js';

export default dataviewExample({
  id: 'DATA-A04-F05',
  title: 'Quick search box',
  expected:
    'Typing filters with a case-insensitive substring match, the result count updates, and Escape or the clear button restores all items.',
  controls: [
    check('searchable', 'Show the search box', true),
    check('case', 'Case-sensitive matching', false),
  ],
  attributes: (values) => [
    ['layout', 'list'],
    ...(values.searchable === false
      ? []
      : ([['searchable', '']] as [string, string][])),
    ['search-placeholder', 'Search products'],
    ...(values.case === true
      ? ([['search-case-sensitive', '']] as [string, string][])
      : []),
  ],
  setup(element, values) {
    element.searchable = values.searchable !== false;
    element.searchPlaceholder = 'Search products';
    element.searchCaseSensitive = values.case === true;
    element.fieldMap = { title: 'name', subtitle: 'kind' };
    const kinds = ['wireless', 'desk', 'lamp', 'chair'];
    element.data = Array.from({ length: 200 }, (_, id) => ({
      id,
      name: `Product ${id}`,
      kind: `${kinds[id % 4]} item`,
    }));
  },
});
