import { warDropdownExample } from '../../lib/dropdown-example.js';

export default warDropdownExample(
  'DROP-A04-F03',
  'Radio groups',
  'One choice per group.',
  {
    attributes: [['close-on-select', 'false']],
    setup: ({ drop }) => {
      drop.items = [
        {
          id: 's',
          label: 'Small',
          type: 'radio',
          radioGroup: 'size',
          checked: true,
        },
        { id: 'l', label: 'Large', type: 'radio', radioGroup: 'size' },
        { id: 'x', label: '', type: 'separator' },
        {
          id: 'r',
          label: 'Red',
          type: 'radio',
          radioGroup: 'color',
          checked: true,
        },
        { id: 'b', label: 'Blue', type: 'radio', radioGroup: 'color' },
      ];
    },
    code: "drop.items = [{ id: 's', label: 'Small', type: 'radio', radioGroup: 'size', checked: true }, { id: 'l', label: 'Large', type: 'radio', radioGroup: 'size' }, { id: 'x', label: '', type: 'separator' }, { id: 'r', label: 'Red', type: 'radio', radioGroup: 'color', checked: true }, { id: 'b', label: 'Blue', type: 'radio', radioGroup: 'color' }];",
  },
);
