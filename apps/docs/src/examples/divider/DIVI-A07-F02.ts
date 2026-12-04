import { dividerLocaleExample } from '../../lib/divider-locale-example.js';

export default dividerLocaleExample({
  featureId: 'DIVI-A07-F02',
  title: 'Translatable strings',
  description:
    'Switch locale and override component messages while missing keys fall back to English.',
  controls: [
    {
      name: 'locale',
      label: 'Language',
      type: 'select',
      default: 'es',
      options: [
        { value: 'en', label: 'en' },
        { value: 'es', label: 'es' },
        { value: 'de', label: 'de' },
        { value: 'ar', label: 'ar' },
      ],
    },
  ],
  apiName: 'messages / setMessages()',
  label(v) {
    return 'Section';
  },
  attributes(v) {
    return [['locale', String(v.locale)]];
  },
  sourceLabel: 'Section',
  sourceAttributes: [['locale', 'es']],
  readout(el, v) {
    return [
      `locale: ${(el as HTMLElement & { effectiveLocale?: string }).effectiveLocale ?? el.lang}`,
      `direction: ${(el as HTMLElement & { resolvedDirection?: string }).resolvedDirection ?? getComputedStyle(el).direction}`,
      `action: ${(el as HTMLElement & { formatMessage?: (key: string) => string }).formatMessage?.('dividerAction')}`,
    ];
  },
  setup(el, v) {
    const api = el as HTMLElement & {
      setMessages?: (
        locale: string,
        messages: Record<string, string>,
      ) => unknown;
    };
    if (String(v.locale) === 'de')
      api.setMessages?.('de', { dividerAction: 'Aktion' });
  },
});
