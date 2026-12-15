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
        async (f) => {
          await f.setTokens({ 'war-autocomplete-gap': '8px' });
          return await f.exportTokens('json');
        },
      ],
      ['Export CSS', async (f) => await f.exportTokens('css')],
      ['Import', async (f) => await f.importTokens(await f.exportTokens('json'))],
    ],
    setup: (f) => {
      f.options = ['Alpha', 'Beta', 'Gamma'];
    },
  },
);
