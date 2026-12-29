import { choice } from '../../lib/element-example.js';
import { createLanguageExample } from '../../lib/property-grid-language-example.js';

export default createLanguageExample({
  id: 'PROP-A24-F04',
  title: 'Fallback chain and missing texts',
  expected:
    'A text comes from the first locale of the chain that has it; each miss is logged once.',
  code: "grid.fallbackLocales = ['fr', 'en'];\ngrid.addEventListener('war-missing-message', (e) => console.log(e.detail));",
  locales: ['fr-CA', 'fr', 'en-US'],
  controls: [
    choice('strategy', 'missingMessageStrategy', 'fallback', [
      'fallback',
      'key',
      'empty',
    ]),
  ],
  grid: (values) => ({
    value: { width: 1234.5, opacity: 0.75, offset: -42 },
    fallbackLocales: ['fr', 'en'],
    missingMessageStrategy: values['strategy'] as 'fallback' | 'key' | 'empty',
  }),
  run: (_grid, api, log) => {
    api.registerMessages('fr-CA', { propertyGridSearch: 'Chercher' });
    log(api.getMessage('propertyGridSearch'));
  },
});
