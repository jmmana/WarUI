import { badgeFeatureExample } from '../../lib/badge-feature-example.js';

export default badgeFeatureExample({
  featureId: 'BADG-A07-F03',
  title: 'Locale number formatting',
  description:
    'With format="locale" the count uses the digit grouping, separators and compact notation of the locale; numberFormat passes Intl.NumberFormat options and implies locale formatting. Data and events stay plain numbers.',
  expectedBehavior: 'Changing the locale changes grouping and separators.',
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
        { value: 'hi-IN', label: 'hi-IN' },
        { value: 'ar-EG', label: 'ar-EG' },
      ],
    },
    {
      name: 'compact',
      label: 'Compact notation',
      type: 'boolean',
      default: false,
    },
  ],
  apiName: 'locale, numberFormat',
  attributes: (v) => [
    ['value', '1234567'],
    ['max', '1000000000'],
    ['format', 'locale'],
    ['locale', String(v.locale)],
  ],
  setup: (el, v) => {
    el.numberFormat = v.compact ? { notation: 'compact' } : undefined;
  },
  readout: (el, v) => [
    `shown: ${el.shadowRoot?.querySelector('[part="label"]')?.textContent?.trim()}`,
    `value: ${String(el.value)}`,
  ],
  sourceAttributes: [
    ['value', '1234567'],
    ['max', '1000000000'],
    ['format', 'locale'],
    ['locale', 'de-DE'],
  ],
  sourceExtra: "badge.numberFormat = { notation: 'compact' };",
});
