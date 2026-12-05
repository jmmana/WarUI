import { badgeFeatureExample } from '../../lib/badge-feature-example.js';

export default badgeFeatureExample({
  featureId: 'BADG-A07-F08',
  title: 'Locale switching at run time',
  description:
    'Changing lang, dir or locale updates texts, direction and formats in place. State and focus are kept and a war-locale-change event reports the change.',
  expectedBehavior:
    'Texts, direction and number format change while the count stays.',
  controls: [
    {
      name: 'lang',
      label: 'Language',
      type: 'select',
      default: 'en',
      options: [
        { value: 'en', label: 'en' },
        { value: 'es', label: 'es' },
        { value: 'ar', label: 'ar' },
        { value: 'ja', label: 'ja' },
      ],
    },
  ],
  apiName: 'locale, war-locale-change',
  attributes: (v) => [
    ['value', '1500'],
    ['max', '100000'],
    ['format', 'locale'],
    ['dismissible', true],
    ['lang', String(v.lang)],
    ['locale', String(v.lang)],
  ],
  readout: (el, v) => [
    `name: ${el.accessibleName}`,
    `shown: ${el.shadowRoot?.querySelector('[part="label"]')?.textContent?.trim()}`,
    `direction: ${getComputedStyle(el).direction}`,
  ],
  sourceAttributes: [
    ['value', '1500'],
    ['format', 'locale'],
    ['lang', 'ar'],
    ['locale', 'ar'],
  ],
  sourceExtra:
    "badge.addEventListener('war-locale-change', (event) => console.log(event.detail));",
});
