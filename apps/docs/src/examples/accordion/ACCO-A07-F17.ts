import { accordionExample } from '../../lib/accordion-example.js';
import { check } from '../../lib/element-example.js';
import { registerLocale } from '@warlockcode/warui';

export default accordionExample({
  id: 'ACCO-A07-F17',
  title: 'Translation fallback diagnostics',
  expected:
    'Resolution truncates BCP 47 subtags before configured fallbacks and English. Repeated fallback locales are ignored; missing diagnostics are deduplicated by locale and key.',
  controls: [
    {
      name: 'chain',
      label: 'Fallback chain (comma separated)',
      type: 'text',
      default: 'pt,en',
    },
    check('remove', 'Remove search translation'),
    check('diagnostics', 'Development diagnostics'),
  ],
  markup: () => '',
  setup(accordion, values, log, button) {
    registerLocale('pt', { empty: 'Vazio', search: 'Pesquisar' });
    registerLocale('pt-BR', values.remove ? {} : { search: 'Buscar' });
    accordion.locale = 'pt-BR';
    accordion.fallbackLocales = String(values.chain)
      .split(',')
      .map((locale) => locale.trim())
      .filter(Boolean);
    accordion.searchable = true;
    accordion.items = [];
    accordion.onMissingMessage = (key, locale) => {
      if (values.diagnostics) log(`Missing ${key} in ${locale}`);
    };
    const report = () =>
      log(
        JSON.stringify({
          search: accordion.resolveMessage('search'),
          empty: accordion.resolveMessage('empty'),
          missing: accordion.getMissingMessages(),
        }),
      );
    void accordion.updateComplete.then(report);
    button('Inspect resolution', report);
    button('Remove key live', () => {
      registerLocale('pt-BR', {});
      void accordion.updateComplete.then(report);
    });
  },
});
