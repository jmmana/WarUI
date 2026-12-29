import { liveLanguage } from '../../lib/dashboard-language-example.js';

export default liveLanguage(
  'DASH-A22-F26',
  'Your own translation library',
  'With the adapter on, every string comes from your service and the calls are listed.',
  {
    code: '{ translate: (key, params, text, locale) => i18n.t(key, locale) }',
    setup({ language, toggle, select, log }) {
      const store: Record<string, Record<string, string>> = {
        en: { dashLabel: 'Service dashboard', dashRole: 'service board' },
        es: {
          dashLabel: 'Tablero del servicio',
          dashRole: 'tablero del servicio',
        },
      };
      let locale = 'en';
      const translate = (key: string, params: Record<string, unknown>) => {
        log(`${key} ${JSON.stringify(params)}`);
        return store[locale]![key];
      };
      toggle('Use adapter', false, (value) =>
        language.setOptions({ translate: value ? translate : undefined }),
      );
      select('Locale in the service', ['en', 'es'], 'en', (value) => {
        locale = value;
        language.setLocale(value);
      });
    },
  },
);
