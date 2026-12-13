import { warMultiSelectExample } from '../../lib/multi-select-example.js';

export default warMultiSelectExample(
  'MULT-A21-F09',
  'Angular ControlValueAccessor and reactive forms',
  'The field is form-associated: required, disabled and validity work like a native control.',
  [['required', true]],
  {
    setup: (f) => {
      f.options = ['Apple', 'Banana', 'Cherry', 'Kiwi', 'Mango'];
    },
    actions: [
      ['checkValidity', (f) => ({ valid: f.checkValidity() })],
      [
        'Select one',
        (f) => {
          f.value = ['Apple'];
          return { valid: f.checkValidity() };
        },
      ],
      [
        'Disable',
        (f) => {
          f.disabled = true;
          return { state: f.uiState };
        },
      ],
    ],
  },
);
