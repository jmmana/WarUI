import { dataviewExample } from '../../lib/data-view-example.js';
import { choice } from '../../lib/element-example.js';

export default dataviewExample({
  id: 'DATA-A10-F16',
  title: 'Bidirectional text safety',
  expected:
    'Each text cell sits in its own bdi with dir auto, message placeholders are wrapped in isolates, and stripBidiControls removes override characters from data.',
  controls: [
    choice('isolation', 'bidiIsolation', 'on', ['on', 'off']),
    choice('strip', 'stripBidiControls', 'on', ['on', 'off']),
  ],
  attributes: () => [['layout', 'table']],
  setup(element, values, log) {
    element.keyField = 'id';
    element.a11y = {
      label: 'People',
      announcer: 'off',
      bidiIsolation: values.isolation !== 'off',
      stripBidiControls: values.strip === 'on',
    };
    element.rowColumns = [
      { field: 'name', header: 'Name' },
      { field: 'note', header: 'Note' },
    ];
    element.data = [
      { id: 1, name: 'محمد Ali', note: 'mixed' },
      { id: 2, name: 'Evil ‮override', note: 'unbalanced' },
    ];
    log(element.getMessage('announce.noResultsFor', { query: 'עברית abc' }));
  },
});
