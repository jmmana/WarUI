import { warSplitButtonExample } from '../../lib/split-button-example.js';

export default warSplitButtonExample(
  'SPLIT-A02-F06',
  'Type-ahead character search & optional filter input for large menus',
  'Type to jump to an entry, or filter a long list with the search box.',
  {
    setup: ({ split, button }) => {
      split.items = [
        'Archive',
        'Assign',
        'Copy',
        'Delete',
        'Duplicate',
        'Export',
        'Move',
        'Rename',
        'Share',
      ].map((label) => ({ id: label, label }));
      split.searchable = true;
      split.searchPlaceholder = 'Filter actions';
      button('Toggle search', () => (split.searchable = !split.searchable));
    },
    code: "split.items = ['Archive', 'Assign', 'Copy', 'Delete', 'Duplicate', 'Export', 'Move', 'Rename', 'Share'].map((label) => ({ id: label, label }));\nsplit.searchable = true;\nsplit.searchPlaceholder = 'Filter actions';\nbutton('Toggle search', () => (split.searchable = !split.searchable));",
  },
);
