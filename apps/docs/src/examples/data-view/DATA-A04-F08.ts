import { dataviewExample } from '../../lib/data-view-example.js';
import { check, choice } from '../../lib/element-example.js';

export default dataviewExample({
  id: 'DATA-A04-F08',
  title: 'Fuzzy matching with highlighting',
  expected:
    'Type "heaphones": with fuzzy off nothing matches, with fuzzy on Headphones appears with the matched word marked and results ranked by relevance.',
  controls: [
    check('enabled', 'fuzzy.enabled', true),
    choice('threshold', 'fuzzy.threshold', '0.6', ['0.3', '0.6', '0.9']),
    choice('distance', 'fuzzy.maxDistance', '1', ['0', '1', '2', '3']),
    check('rank', 'Rank results by score', true),
    check('highlight', 'highlightMatches', true),
  ],
  attributes: (values) => [
    ['layout', 'list'],
    ['searchable', ''],
    ...(values.highlight === false
      ? []
      : ([['highlight-matches', '']] as [string, string][])),
  ],
  setup(element, values) {
    element.searchable = true;
    element.highlightMatches = values.highlight !== false;
    element.searchFields = [
      { field: 'name', weight: 2 },
      { field: 'description', weight: 1 },
    ];
    element.fuzzy = {
      enabled: values.enabled !== false,
      threshold: Number(values.threshold ?? 0.6),
      maxDistance: Number(values.distance ?? 1),
      rankResults: values.rank !== false,
    };
    element.sortOptions = [{ field: 'name', label: 'Name' }];
    element.fieldMap = { title: 'name', description: 'description' };
    element.searchText = 'heaphones';
    element.data = [
      ['Headphones', 'Wireless over-ear audio'],
      ['Keyboard', 'Mechanical, with headphones jack'],
      ['Monitor', '27 inch display'],
      ['Webcam', 'Full HD camera'],
      ['Speakers', 'Desk audio'],
    ].map(([name, description], id) => ({ id, name, description }));
  },
});
