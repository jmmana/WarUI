import { warMultiSelectExample } from '../../lib/multi-select-example.js';

export default warMultiSelectExample(
  'MULT-A15-F17',
  'Value Mapping for Object Options',
  'value-field submits one property of object options while chips keep their labels.',
  [
    ['value-field', 'id'],
    ['text-field', 'name'],
  ],
  {
    setup: (f) => {
      f.options = [
        { id: 'u1', name: 'Ada' },
        { id: 'u2', name: 'Linus' },
      ];
      f.value = ['u1', 'u2'];
    },
    actions: [
      [
        'Read value',
        async (f) => {
          return { value: f.value };
        },
      ],
    ],
  },
);
