import { warDropdownExample } from '../../lib/dropdown-example.js';

export default warDropdownExample(
  'DROP-A02-F05',
  'Descriptions and secondary text',
  'A second line and a right-hand note.',
  {
    setup: ({ drop }) => {
      drop.items = [
        {
          id: 'a',
          label: 'Standard',
          description: 'Delivered in five days',
          meta: 'Free',
        },
        {
          id: 'b',
          label: 'Express',
          description: 'Delivered tomorrow',
          meta: '12 EUR',
        },
      ];
    },
    code: "drop.items = [{ id: 'a', label: 'Standard', description: 'Delivered in five days', meta: 'Free' }, { id: 'b', label: 'Express', description: 'Delivered tomorrow', meta: '12 EUR' }];",
  },
);
