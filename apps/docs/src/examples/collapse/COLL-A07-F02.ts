import { collapseExample } from '../../lib/collapse-example.js';

const catalogs: Readonly<Record<string, Record<string, string>>> = {
  en: {},
  es: { collapseDetails: 'Detalles', collapseExpanded: '{name} expandido' },
  de: { collapseDetails: 'Einzelheiten', collapseExpanded: '{name} erweitert' },
  pl: { collapseDetails: 'Szczegóły', collapseExpanded: '{name} rozwinięto' },
};

export default collapseExample(
  'COLL-A07-F02',
  'Translatable strings',
  'All built-in texts change with the language; missing keys fall back to English.',
  {
    name: 'locale',
    label: 'Language',
    type: 'select',
    default: 'de',
    options: [
      { value: 'en', label: 'English' },
      { value: 'es', label: 'Spanish' },
      { value: 'de', label: 'German (custom)' },
      { value: 'pl', label: 'Polish (custom)' },
    ],
  },
  { label: '' },
  (panel, value) => {
    const locale = String(value);
    panel.setMessages(locale, catalogs[locale] ?? {});
    panel.locale = locale;
  },
);
