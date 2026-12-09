import { warDropdownButtonExample } from '../../lib/dropdown-button-example.js';

export default warDropdownButtonExample(
  'DROPD-A04-F03',
  'Disabled items and reasons',
  'A disabled entry explains why.',
  {
    setup: ({ d }) => {
      d.focusableDisabled = true;
      d.items = [
        { id: 'export', label: 'Export' },
        {
          id: 'delete',
          label: 'Delete',
          disabled: true,
          disabledReason: 'Only the owner can delete',
        },
      ];
    },
    code: "d.focusableDisabled = true;\nd.items = [{ id: 'export', label: 'Export' }, { id: 'delete', label: 'Delete', disabled: true, disabledReason: 'Only the owner can delete' }];",
  },
);
