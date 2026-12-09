import { warDropdownButtonExample } from '../../lib/dropdown-button-example.js';

export default warDropdownButtonExample(
  'DROPD-A07-F05',
  'Bidirectional text',
  'Labels are isolated, so Latin names inside Arabic text keep their order.',
  {
    setup: ({ d }) => {
      d.dir = 'rtl';
      d.label = 'فتح بواسطة';
      d.items = [
        { id: 'a', label: 'محرر VS Code (v2.1)' },
        { id: 'b', label: 'تطبيق GitHub Desktop' },
      ];
    },
    code: "d.dir = 'rtl';\nd.label = 'فتح بواسطة';\nd.items = [{ id: 'a', label: 'محرر VS Code (v2.1)' }, { id: 'b', label: 'تطبيق GitHub Desktop' }];",
  },
);
