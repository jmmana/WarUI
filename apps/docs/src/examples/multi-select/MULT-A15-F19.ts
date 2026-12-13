import { warMultiSelectExample } from '../../lib/multi-select-example.js';

export default warMultiSelectExample(
  'MULT-A15-F19',
  'Form Association Outside the Form Element',
  'The element is form-associated, so it joins a form through ElementInternals and form resets restore its initial value.',
  [['name', 'countries']],
  {
    setup: (f) => {
      f.value = ['Japan'];
    },
    actions: [
      [
        'Reset',
        async (f) => {
          f.formResetCallback();
          return { value: f.value };
        },
      ],
    ],
  },
);
