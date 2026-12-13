import { warAutocompleteExample } from '../../lib/auto-complete-example.js';

export default warAutocompleteExample(
  'AUTO-A15-F25',
  'Angular Reactive Forms adapter',
  'A ControlValueAccessor reads value, writes disabled and forwards war-change and blur; the element carries all three.',
  [
    ['name', 'city'],
    ['disabled', false],
  ],
  {
    setup: (f) => {
      f.options = ['Bogota', 'Lima', 'Quito'];
    },
  },
);
