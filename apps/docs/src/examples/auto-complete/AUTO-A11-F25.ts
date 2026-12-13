import { warAutocompleteExample } from '../../lib/auto-complete-example.js';

export default warAutocompleteExample(
  'AUTO-A11-F25',
  'Live ARIA inspector and local automated audit',
  'getA11yState returns the ARIA wiring and a list of failing rules; it runs locally.',
  [['label', 'City']],
  {
    actions: [['Run audit', (f) => f.getA11yState()]],
    setup: (f) => {
      f.options = ['Bogota', 'Lima', 'Quito'];
    },
  },
);
