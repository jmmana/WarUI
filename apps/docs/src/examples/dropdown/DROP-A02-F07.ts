import { warDropdownExample } from '../../lib/dropdown-example.js';

export default warDropdownExample(
  'DROP-A02-F07',
  'Danger and emphasis styles',
  'Three tones.',
  {
    setup: ({ drop }) => {
      drop.items = [
        { id: 'p', label: 'Publish', tone: 'primary' },
        { id: 'm', label: 'Save draft', tone: 'muted' },
        { id: 'd', label: 'Delete', tone: 'danger' },
      ];
    },
    code: "drop.items = [{ id: 'p', label: 'Publish', tone: 'primary' }, { id: 'm', label: 'Save draft', tone: 'muted' }, { id: 'd', label: 'Delete', tone: 'danger' }];",
  },
);
