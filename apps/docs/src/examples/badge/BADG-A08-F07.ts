import { badgeFeatureExample } from '../../lib/badge-feature-example.js';

export default badgeFeatureExample({
  featureId: 'BADG-A08-F07',
  title: 'Server-side rendering and hydration',
  description:
    'The element is declarative: the server writes the attributes and the readable content, and the browser upgrades it without changing the output. The demo compares the text a server can write with the text the upgraded element shows.',
  expectedBehavior: 'Server and client text match for the chosen locale.',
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
      ],
    },
  ],
  apiName: 'ssr, hydrate',
  label: '',
  attributes: (v) => [
    ['value', '1500'],
    ['max', '100000'],
    ['format', 'locale'],
    ['locale', String(v.locale)],
  ],
  readout: (el, v) => [
    `server: ${new Intl.NumberFormat(String(v.locale)).format(1500)}`,
    `client: ${el.shadowRoot?.querySelector('[part="label"]')?.textContent?.trim()}`,
  ],
  sourceAttributes: [
    ['value', '1500'],
    ['max', '100000'],
    ['format', 'locale'],
    ['locale', 'de-DE'],
  ],
});
