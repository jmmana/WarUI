import { check, choice } from '../../lib/element-example.js';
import { createExpandExample } from '../../lib/tree-view-expand-example.js';

export default createExpandExample({
  featureId: 'TREE-A03-F18',
  title: 'Search and restore',
  description: 'Typing opens the way to the matches; clearing goes back.',
  expectedBehavior:
    'Matches are marked and counted; an empty box restores the open nodes.',
  script: "tree.searchQuery = 'invoice';",
  controls: [
    check('auto', 'autoExpandOnSearch', true),
    check('restore', 'restoreExpansionOnClear', true),
    choice('mode', 'Mode', 'highlight', ['highlight', 'filter']),
    {
      name: 'debounce',
      label: 'Debounce (ms)',
      type: 'number',
      default: 150,
      min: 0,
      max: 1000,
    },
  ],
  properties: (values) => ({
    defaultExpandedKeys: ['docs'],
    autoExpandOnSearch: values.auto === true,
    restoreExpansionOnClear: values.restore === true,
    searchDebounce: Number(values.debounce),
    searchQuery: '',
  }),
  setup: (tree, values) => {
    const box = tree.ownerDocument.createElement('input');
    box.type = 'search';
    box.setAttribute('aria-label', 'Search');
    box.addEventListener('input', () => {
      if (values.mode === 'filter') tree.filter = box.value;
      else tree.searchQuery = box.value;
    });
    tree.before(box);
  },
});
