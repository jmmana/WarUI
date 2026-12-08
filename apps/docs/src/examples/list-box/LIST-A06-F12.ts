import { warListBoxExample } from '../../lib/list-box-example.js';

export default warListBoxExample(
  'LIST-A06-F12',
  'Comparison and diff list',
  'Added, removed and changed entries are marked with before and after.',
  {
    attributes: [
      ['label', 'Changes'],
      ['preset', 'diff'],
    ],
    setup: ({ s }) => {
      s.items = [
        {
          value: 'a',
          text: 'timeout',
          before: '30',
          after: '60',
          change: 'changed',
        },
        { value: 'b', text: 'retries', before: '3', change: 'added' },
        { value: 'c', text: 'legacy', before: 'true', change: 'removed' },
      ];
    },
    code: "s.items = [{ value: 'a', text: 'timeout', before: '30', after: '60', change: 'changed' }, { value: 'b', text: 'retries', before: '3', change: 'added' }, { value: 'c', text: 'legacy', before: 'true', change: 'removed' }];",
  },
);
