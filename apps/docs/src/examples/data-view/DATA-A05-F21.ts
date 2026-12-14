import { dataviewExample } from '../../lib/data-view-example.js';
import { check } from '../../lib/element-example.js';

export default dataviewExample({
  id: 'DATA-A05-F21',
  title: 'Search-aware grouping with auto-expand',
  expected:
    'While searching, groups without matches disappear and matching groups expand. Clearing the search restores the previous expansion.',
  controls: [check('restore', 'Restore expansion on clear', true)],
  attributes: () => [
    ['layout', 'list'],
    ['searchable', ''],
  ],
  setup(element, values) {
    element.fieldMap = { title: 'name', subtitle: 'status' };
    element.searchable = true;
    element.groupBy = 'status';
    element.groupOptions = {
      autoExpandOnSearch: true,
      restoreExpansionOnClear: values.restore !== false,
      groupsExpandedByDefault: false,
    };
    element.data = Array.from({ length: 24 }, (_, id) => ({
      id,
      name: `${['Alpha', 'Bravo', 'Charlie'][id % 3]} ticket ${id}`,
      status: ['open', 'pending', 'resolved'][id % 3],
    }));
  },
});
