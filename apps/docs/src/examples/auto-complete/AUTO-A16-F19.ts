import { warAutocompleteExample } from '../../lib/auto-complete-example.js';

export default warAutocompleteExample(
  'AUTO-A16-F19',
  'Interactive prefix (scope selector)',
  'prefixTemplate with prefixInteractive renders a button and fires prefix-action.',
  [['prefixInteractive', true]],
  {
    setup: (f) => {
      f.options = ['Bogota', 'Lima', 'Quito'];
      f.prefixTemplate = () => 'All ▾';
    },
  },
);
