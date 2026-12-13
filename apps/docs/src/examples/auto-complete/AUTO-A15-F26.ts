import { warAutocompleteExample } from '../../lib/auto-complete-example.js';

export default warAutocompleteExample(
  'AUTO-A15-F26',
  'Vue v-model and form library adapter',
  'v-model maps to value and war-change; errors and touched state come from errors and the blur event.',
  [['name', 'city']],
  {
    setup: (f) => {
      f.options = ['Bogota', 'Lima', 'Quito'];
    },
  },
);
