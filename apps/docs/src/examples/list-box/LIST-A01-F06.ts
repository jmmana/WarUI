import { warListBoxExample } from '../../lib/list-box-example.js';

export default warListBoxExample(
  'LIST-A01-F06',
  'Dividers and separators',
  'Separators divide the list and are skipped by selection and keys.',
  {
    attributes: [['label', 'Edit']],
    setup: ({ s }) => {
      s.items = [
        { value: 'cut', text: 'Cut' },
        { value: 'copy', text: 'Copy' },
        { type: 'separator' },
        { value: 'all', text: 'Select all' },
      ];
    },
    code: "s.items = [{ value: 'cut', text: 'Cut' }, { value: 'copy', text: 'Copy' }, { type: 'separator' }, { value: 'all', text: 'Select all' }];",
  },
);
