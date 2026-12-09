import { warSplitButtonFeature } from '../../lib/split-button-feature.js';

export default warSplitButtonFeature(
  'SPLIT-A07-F12',
  'Locale-aware type-ahead search matching & normalization',
  'Type-ahead search ignores accents and follows the language.',
  {
    setup: ({ d, log, button }) => {
      d.searchable = true;
      d.ignoreAccents = true;
      d.items = ['Café', 'Éclair', 'Órgano', 'Zebra'].map((label) => ({
        id: label,
        label,
      }));
      log('open the menu and type "cafe" or "organo"');
      button('Open', () => d.show());
    },
    code: "d.searchable = true;\nd.ignoreAccents = true;\nd.items = ['Café', 'Éclair', 'Órgano', 'Zebra'].map((label) => ({ id: label, label }));\nlog('open the menu and type \"cafe\" or \"organo\"');\nbutton('Open', () => d.show());",
  },
);
