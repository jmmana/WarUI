import { badgeFeatureExample } from '../../lib/badge-feature-example.js';

export default badgeFeatureExample({
  featureId: 'BADG-A07-F11',
  title: 'Pseudo-locale and layout testing',
  description:
    'pseudo-locale lengthens text, mirrors it or both, and marks untranslated strings, so layout problems show before real translations exist. It is a test aid and is never spoken.',
  expectedBehavior: 'Text expands and the layout survives the longer strings.',
  controls: [
    {
      name: 'mode',
      label: 'Pseudo mode',
      type: 'select',
      default: 'expand',
      options: [
        { value: 'off', label: 'off' },
        { value: 'expand', label: 'expand' },
        { value: 'mirror', label: 'mirror' },
        { value: 'full', label: 'full' },
      ],
    },
  ],
  apiName: 'pseudoLocale',
  attributes: (v) => [
    ['text', 'Notifications'],
    ['pseudo-locale', String(v.mode)],
  ],
  readout: (el, v) => [
    `mode: ${el.pseudoLocale}`,
    `name: ${el.accessibleName}`,
    `shown: ${el.shadowRoot?.querySelector('[part="label"]')?.textContent?.trim()}`,
  ],
  sourceAttributes: [
    ['text', 'Notifications'],
    ['pseudo-locale', 'expand'],
  ],
});
