import { badgeFeatureExample } from '../../lib/badge-feature-example.js';

export default badgeFeatureExample({
  featureId: 'BADG-A07-F10',
  title: 'Locale-aware sorting and labels',
  description:
    'sortLabels() orders labels by the rules of the locale (collator options such as numeric or sensitivity), empty labels last. abbreviate shortens text longer than max-chars to locale-cased initials instead of an ellipsis.',
  expectedBehavior: 'The order and the abbreviation follow the locale.',
  controls: [
    {
      name: 'locale',
      label: 'Locale',
      type: 'select',
      default: 'sv',
      options: [
        { value: 'en', label: 'en' },
        { value: 'sv', label: 'sv' },
        { value: 'de', label: 'de' },
        { value: 'es', label: 'es' },
      ],
    },
    {
      name: 'numeric',
      label: 'Numeric collation',
      type: 'boolean',
      default: false,
    },
  ],
  apiName: 'collator, abbreviate, sortLabels()',
  label: 'Zebra \u00c5ngstr\u00f6m Crew',
  attributes: (v) => [
    ['locale', String(v.locale)],
    ['abbreviate', true],
    ['max-chars', '8'],
  ],
  setup: (el, v) => {
    el.collator = { numeric: Boolean(v.numeric) };
  },
  readout: (el, v) => [
    `sorted: ${el.sortLabels(['z', 'ä', 'a', 'å', 'item 10', 'item 2', '']).join(' | ')}`,
    `shown: ${el.shadowRoot?.querySelector('[part="label"]')?.textContent?.trim()}`,
  ],
  sourceAttributes: [
    ['locale', 'sv'],
    ['abbreviate', true],
    ['max-chars', '8'],
  ],
  sourceExtra:
    "badge.collator = { numeric: true };\nbadge.sortLabels(['z', '\u00e4', 'a']);",
});
