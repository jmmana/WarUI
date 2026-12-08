import { warListBoxExample } from '../../lib/list-box-example.js';

export default warListBoxExample(
  'LIST-A04-F12',
  'Context menu and bulk actions',
  'A context menu runs a bulk action on the selection.',
  {
    attributes: [
      ['label', 'Right-click an option'],
      ['multiple', true],
      ['value', 'apple,pear'],
      ['keyboard-alternatives', true],
    ],
    setup: ({ s }) => {
      s.actions = [
        { id: 'archive', label: 'Archive' },
        { id: 'share', label: 'Share' },
      ];
    },
    code: "s.actions = [{ id: 'archive', label: 'Archive' }, { id: 'share', label: 'Share' }];",
  },
);
