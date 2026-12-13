import { warAutocompleteExample } from '../../lib/auto-complete-example.js';

export default warAutocompleteExample(
  'AUTO-A25-F13',
  'Live accessibility check panel',
  'getA11yState checks the ARIA wiring of the live field and lists failing rules; zero issues is the expected result.',
  [['label', 'Letter']],
  {
    actions: [['Run audit', (f) => f.getA11yState().issues]],
    setup: (f) => {
      f.options = ['Alpha', 'Beta', 'Gamma'];
    },
  },
);
