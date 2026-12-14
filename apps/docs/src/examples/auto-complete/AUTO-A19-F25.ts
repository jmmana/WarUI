import { warAutocompleteExample } from '../../lib/auto-complete-example.js';

export default warAutocompleteExample(
  'AUTO-A19-F25',
  'Opt-in haptic feedback on selection and dismissal',
  'haptics selection vibrates briefly when an option is chosen.',
  [
    ['presentationMode', 'sheet'],
    ['haptics', 'all'],
  ],
  {
    setup: (f) => {
      f.options = ['Bogota', 'Barranquilla', 'Cali', 'Lima', 'Quito'];
    },
  },
);
