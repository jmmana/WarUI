import { liveLanguage } from '../../lib/dashboard-language-example.js';

export default liveLanguage(
  'DASH-A22-F08',
  'Missing keys and the fallback chain',
  'A partial pt-BR catalog borrows from the next one, or shows the key or a mark.',
  {
    code: "{ fallbackLocales: ['es'], missingMessageStrategy: 'marker' }",
    options: () => ({
      catalogs: { 'pt-BR': { dashLabel: 'Painel', dashRole: 'painel' } },
      fallbackLocales: ['es'],
    }),
    setup({ language, select, field, button, panel }) {
      const list = panel();
      select('Strategy', ['fallback', 'key', 'marker'], 'fallback', (value) =>
        language.setOptions({ missingMessageStrategy: value as 'key' }),
      );
      field('Fallback chain', 'es', (value) =>
        language.setOptions({
          fallbackLocales: value
            .split(',')
            .map((tag) => tag.trim())
            .filter(Boolean),
        }),
      );
      button('List missing keys', () => {
        list.textContent = language.getMissingMessages().join(', ');
      });
      language.setLocale('pt-BR');
    },
  },
);
