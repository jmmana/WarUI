import { dividerLocaleExample } from '../../lib/divider-locale-example.js';

export default dividerLocaleExample({
  featureId: 'DIVI-A07-F03',
  title: 'Locale number formatting',
  description:
    'Format grouped and decimal values with the selected locale and numbering system.',
  controls: [
    {
      name: 'locale',
      label: 'Locale',
      type: 'select',
      default: 'de-DE',
      options: [
        { value: 'en-US', label: 'en-US' },
        { value: 'de-DE', label: 'de-DE' },
        { value: 'fr-FR', label: 'fr-FR' },
        { value: 'ar-EG', label: 'ar-EG' },
      ],
    },
  ],
  apiName: 'locale / numberFormat',
  label(v) {
    return 'Orders';
  },
  attributes(v) {
    return [
      ['locale', String(v.locale)],
      ['count', '12345.67'],
    ];
  },
  sourceLabel: 'Orders',
  sourceAttributes: [
    ['locale', 'de-DE'],
    ['count', '12345.67'],
  ],
  readout(el, v) {
    return [
      `locale: ${(el as HTMLElement & { effectiveLocale?: string }).effectiveLocale ?? el.lang}`,
      `direction: ${(el as HTMLElement & { resolvedDirection?: string }).resolvedDirection ?? getComputedStyle(el).direction}`,
      `source value: ${(el as HTMLElement & { count?: string }).count}; display: ${el.shadowRoot?.querySelector('[part="text"]')?.textContent?.trim()}`,
    ];
  },
  setup(el, v) {
    (
      el as HTMLElement & { numberFormat?: Intl.NumberFormatOptions }
    ).numberFormat = { notation: 'compact', maximumFractionDigits: 1 };
  },
});
