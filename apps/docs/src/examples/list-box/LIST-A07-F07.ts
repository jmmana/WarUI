import { warListBoxExample } from '../../lib/list-box-example.js';

export default warListBoxExample(
  'LIST-A07-F07',
  'Pointer-free alternatives',
  'Buttons offer every drag and right-click action.',
  {
    attributes: [
      ['label', 'No pointer needed'],
      ['multiple', true],
      ['reorderable', true],
      ['keyboard-alternatives', true],
      ['value', 'cherry'],
    ],
    setup: ({ s }) => {
      s.actions = [{ id: 'archive', label: 'Archive' }];
    },
    code: "s.actions = [{ id: 'archive', label: 'Archive' }];",
  },
);
