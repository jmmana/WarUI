import { warAutocompleteExample } from '../../lib/auto-complete-example.js';

export default warAutocompleteExample(
  'AUTO-A17-F08',
  'Shape and elevation tokens',
  '--war-ac-radius, --war-ac-border-width and --war-ac-popup-shadow shape the list.',
  [],
  {
    setup: (f) => {
      f.options = ['Bogota', 'Lima', 'Quito'];
      f.setTokens({
        'war-ac-radius': '0',
        'war-ac-border-width': '2px',
        'war-ac-popup-shadow': 'none',
      });
    },
  },
);
