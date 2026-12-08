import { warListBoxExample } from '../../lib/list-box-example.js';

export default warListBoxExample(
  'LIST-A03-F08',
  'Pinned and recent options',
  'Pinned options stay on top and recently selected ones follow.',
  {
    attributes: [
      ['label', 'Pinned and recent'],
      ['recent', true],
      ['recent-limit', '2'],
    ],
    setup: ({ s }) => {
      s.pinned = ['mango'];
    },
    code: "s.pinned = ['mango'];",
  },
);
