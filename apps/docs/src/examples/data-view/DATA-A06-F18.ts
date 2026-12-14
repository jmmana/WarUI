import { dataviewExample } from '../../lib/data-view-example.js';
import { choice } from '../../lib/element-example.js';

export default dataviewExample({
  id: 'DATA-A06-F18',
  title: 'Controlled paging state and URL sync',
  expected:
    'In controlled mode the page changes only when the state prop changes. With URL sync the page and size appear in the query string.',
  controls: [
    choice('mode', 'Mode', 'controlled', ['controlled', 'uncontrolled']),
    choice('history', 'History', 'replace', ['push', 'replace']),
  ],
  attributes: () => [['layout', 'list']],
  setup(element, values) {
    element.fieldMap = { title: 'name' };
    element.keyField = 'id';
    element.data = Array.from({ length: 1000 }, (_, id) => ({
      id,
      name: `Record ${id + 1}`,
    }));
    const controlled = values.mode === 'controlled';
    element.paging = {
      pageSize: 25,
      controlled,
      state: { page: 1, pageSize: 25 },
      onPagingStateChange: (state) => {
        if (controlled) element.paging = { ...element.paging, state };
      },
      urlSync: {
        enabled: false,
        historyMode: values.history as 'push' | 'replace',
      },
    };
  },
});
