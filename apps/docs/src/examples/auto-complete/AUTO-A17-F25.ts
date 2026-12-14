import { warAutocompleteExample } from '../../lib/auto-complete-example.js';
import { autoCompleteValidateContrast } from '@warlockcode/warui';

export default warAutocompleteExample(
  'AUTO-A17-F25',
  'Theme builder: contrast validation',
  'autoCompleteValidateContrast checks token pairs against the WCAG ratio.',
  [],
  {
    actions: [
      [
        'Check pairs',
        () =>
          autoCompleteValidateContrast(
            { text: '#1a1a1a', surface: '#ffffff', muted: '#9a9a9a' },
            [
              ['text', 'surface'],
              ['muted', 'surface'],
            ],
          ),
      ],
    ],
    setup: (f) => {
      f.options = ['Alpha', 'Beta', 'Gamma'];
    },
  },
);
