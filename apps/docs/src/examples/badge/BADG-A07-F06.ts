import { badgeFeatureExample } from '../../lib/badge-feature-example.js';

export default badgeFeatureExample({
  featureId: 'BADG-A07-F06',
  title: 'Numbering systems and digits',
  description:
    'numbering-system shows the count with the digits of another system (arab, deva, hanidec ...). Only the display changes: value, events and the accessible data stay plain numbers.',
  expectedBehavior: 'Digits change and value stays 2024.',
  controls: [
    {
      name: 'system',
      label: 'Digit system',
      type: 'select',
      default: 'arab',
      options: [
        { value: 'latn', label: 'latn' },
        { value: 'arab', label: 'arab' },
        { value: 'deva', label: 'deva' },
        { value: 'beng', label: 'beng' },
        { value: 'hanidec', label: 'hanidec' },
      ],
    },
  ],
  apiName: 'numberingSystem',
  attributes: (v) => [
    ['value', '2024'],
    ['max', '100000'],
    ['format', 'locale'],
    ['numbering-system', String(v.system)],
  ],
  readout: (el, v) => [
    `shown: ${el.shadowRoot?.querySelector('[part="label"]')?.textContent?.trim()}`,
    `value: ${String(el.value)}`,
  ],
  sourceAttributes: [
    ['value', '2024'],
    ['max', '100000'],
    ['format', 'locale'],
    ['numbering-system', 'arab'],
  ],
});
