import { warListBoxExample } from '../../lib/list-box-example.js';

export default warListBoxExample(
  'LIST-A06-F07',
  'Command and action list',
  'Search commands and run one with Enter or double click.',
  {
    attributes: [
      ['label', 'Commands'],
      ['preset', 'commands'],
      ['searchable', true],
      ['filter-mode', 'fuzzy'],
      ['activate-on', 'click'],
    ],
    setup: ({ s }) => {
      s.items = [
        { value: 'open', text: 'Open file', meta: 'Ctrl+O' },
        { value: 'find', text: 'Find in files', meta: 'Ctrl+Shift+F' },
        { value: 'theme', text: 'Toggle theme', meta: 'Ctrl+K' },
      ];
    },
    code: "s.items = [{ value: 'open', text: 'Open file', meta: 'Ctrl+O' }, { value: 'find', text: 'Find in files', meta: 'Ctrl+Shift+F' }, { value: 'theme', text: 'Toggle theme', meta: 'Ctrl+K' }];",
  },
);
