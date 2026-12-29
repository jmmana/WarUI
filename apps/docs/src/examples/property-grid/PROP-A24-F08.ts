import { check } from '../../lib/element-example.js';
import { createLanguageExample } from '../../lib/property-grid-language-example.js';

export default createLanguageExample({
  id: 'PROP-A24-F08',
  title: 'Bundles loaded on demand',
  expected: 'The old locale stays until the new one arrives.',
  code: "grid.loadMessages = (locale) => fetch(`/i18n/${locale}.json`).then((r) => r.json());\nawait api.setLocale('it');",
  locales: ['it', 'pt', 'nl'],
  controls: [
    { name: 'latency', label: 'Latency (ms)', type: 'text', default: '800' },
    check('fail', 'Simulate a failure', false),
  ],
  grid: (values) => ({
    value: { width: 1234.5, opacity: 0.75, offset: -42 },
    locale: 'en',
    loadMessages: async (locale: string) => {
      await new Promise((done) => setTimeout(done, Number(values['latency'])));
      if (values['fail'] === true) throw new Error('offline');
      return { propertyGridSearch: `Search (${locale})` };
    },
  }),
  run: (_grid, api, log, values) =>
    api
      .setLocale(String(values['locale']))
      .catch((e: unknown) => log(String(e))),
});
