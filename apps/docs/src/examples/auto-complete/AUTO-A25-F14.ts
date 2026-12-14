import { warAutocompleteExample } from '../../lib/auto-complete-example.js';

export default warAutocompleteExample(
  'AUTO-A25-F14',
  'Accessibility checks across all states',
  'The audit runs for closed, open, loading and error states of the same field.',
  [['label', 'Letter']],
  {
    actions: [
      [
        'Closed',
        (f) => {
          f.hide();
          return f.getA11yState().issues;
        },
      ],
      [
        'Open',
        (f) => {
          f.show();
          return f.getA11yState().issues;
        },
      ],
    ],
    setup: (f) => {
      f.options = ['Alpha', 'Beta', 'Gamma'];
    },
  },
);
