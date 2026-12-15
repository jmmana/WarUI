import { warAutocompleteExample } from '../../lib/auto-complete-example.js';

export default warAutocompleteExample(
  'AUTO-A17-F26',
  'Theme builder: export and import',
  'exportTokens writes JSON, CSS or a defineTheme snippet; importTokens reads the JSON back.',
  [],
  {
    actions: [
      [
        'Export JSON',
        (f) => {
          f.setTokens({ 'war-autocomplete-gap': '8px' });
          return f.exportTokens('json');
        },
      ],
      ['Export CSS', (f) => f.exportTokens('css')],
      ['Import', (f) => f.importTokens(f.exportTokens('json'))],
    ],
    setup: (f) => {
      f.options = ['Alpha', 'Beta', 'Gamma'];
    },
  },
);
