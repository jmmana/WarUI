import { badgeFeatureExample } from '../../lib/badge-feature-example.js';

export default badgeFeatureExample({
  featureId: 'BADG-A07-F01',
  title: 'Right-to-left mirroring',
  description:
    'dir mirrors the layout, the corner placement and the number format. auto follows the first strong letter of the text; without dir the direction is inherited from the nearest ancestor, then the locale.',
  expectedBehavior: 'Switching the direction mirrors the whole badge.',
  controls: [
    {
      name: 'dir',
      label: 'Direction',
      type: 'select',
      default: 'rtl',
      options: [
        { value: 'ltr', label: 'ltr' },
        { value: 'rtl', label: 'rtl' },
        { value: 'auto', label: 'auto' },
      ],
    },
  ],
  apiName: 'dir="ltr|rtl|auto"',
  label: 'Inbox',
  attributes: (v) => [
    ['variant', 'primary'],
    ['value', '12'],
    ['dir', String(v.dir)],
  ],
  readout: (el, v) => [
    `dir: ${el.dir}`,
    `resolved direction: ${el.direction}`,
    `name: ${el.accessibleName}`,
  ],
  sourceAttributes: [
    ['variant', 'primary'],
    ['value', '12'],
    ['dir', 'rtl'],
  ],
});
