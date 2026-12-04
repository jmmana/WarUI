import { dividerLocaleExample } from '../../lib/divider-locale-example.js';

export default dividerLocaleExample({
  featureId: 'DIVI-A07-F09',
  title: 'Currency and unit localisation',
  description:
    'Format currency and measurement units with locale-appropriate symbols and placement.',
  controls: [
    {
      name: 'format',
      label: 'Format',
      type: 'select',
      default: 'currency',
      options: [
        { value: 'currency', label: 'currency' },
        { value: 'kilometer', label: 'kilometer' },
        { value: 'kilogram', label: 'kilogram' },
        { value: 'percent', label: 'percent' },
      ],
    },
  ],
  apiName: 'currency / unit',
  label(v) {
    return 'Value';
  },
  attributes(v) {
    return [
      ['locale', 'de-DE'],
      ['count', '1234.5'],
    ];
  },
  sourceLabel: 'Value',
  sourceAttributes: [
    ['locale', 'de-DE'],
    ['count', '1234.5'],
  ],
  readout(el, v) {
    return [
      `locale: ${(el as HTMLElement & { effectiveLocale?: string }).effectiveLocale ?? el.lang}`,
      `direction: ${(el as HTMLElement & { resolvedDirection?: string }).resolvedDirection ?? getComputedStyle(el).direction}`,
      `formatted: ${el.shadowRoot?.querySelector('[part="text"]')?.textContent?.trim()}; locale controls symbol placement`,
    ];
  },
  setup(el, v) {
    const api = el as HTMLElement & {
      currency?: string;
      unit?: string;
      unitSystem?: 'metric' | 'imperial';
      numberFormat?: Intl.NumberFormatOptions;
    };
    if (v.format === 'currency') api.currency = 'EUR';
    else if (v.format === 'percent') api.numberFormat = { style: 'percent' };
    else {
      api.unit = String(v.format);
      api.unitSystem = 'imperial';
    }
  },
});
