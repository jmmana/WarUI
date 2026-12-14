import { warAutocompleteExample } from '../../lib/auto-complete-example.js';

export default warAutocompleteExample(
  'AUTO-A15-F24',
  'React Hook Form adapter',
  'The field is form-associated and emits war-change, which is what a Controller binds to.',
  [
    ['name', 'city'],
    ['required', true],
  ],
  {
    setup: (f) => {
      f.options = ['Bogota', 'Lima', 'Quito'];
    },
  },
);
