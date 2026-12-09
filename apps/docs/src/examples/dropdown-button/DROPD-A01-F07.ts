import { warDropdownButtonExample } from '../../lib/dropdown-button-example.js';

export default warDropdownButtonExample(
  'DROPD-A01-F07',
  'Checkbox and radio items',
  'Checkbox entries toggle on their own; radio entries are exclusive.',
  {
    setup: ({ d }) => {
      d.items = [
        { id: 'ruler', label: 'Ruler', type: 'checkbox', checked: true },
        { id: 'grid', label: 'Grid lines', type: 'checkbox' },
        { id: 'sep', label: '', type: 'separator' },
        {
          id: 'small',
          label: 'Small',
          type: 'radio',
          radioGroup: 'size',
          checked: true,
        },
        { id: 'large', label: 'Large', type: 'radio', radioGroup: 'size' },
      ];
    },
    code: "d.items = [\n  { id: 'ruler', label: 'Ruler', type: 'checkbox', checked: true },\n  { id: 'grid', label: 'Grid lines', type: 'checkbox' },\n  { id: 'sep', label: '', type: 'separator' },\n  { id: 'small', label: 'Small', type: 'radio', radioGroup: 'size', checked: true },\n  { id: 'large', label: 'Large', type: 'radio', radioGroup: 'size' },\n];",
  },
);
