import { badgeFeatureExample } from '../../lib/badge-feature-example.js';

export default badgeFeatureExample({
  featureId: 'BADG-A07-F05',
  title: 'Bidirectional text',
  description:
    'Text of one direction inside text of another keeps a stable visual order: the label is isolated from its surroundings (isolate) and its direction is detected per label with bidi="auto" or forced to ltr or rtl.',
  expectedBehavior:
    'Each sample keeps its characters in reading order next to the number.',
  controls: [
    {
      name: 'sample',
      label: 'Sample',
      type: 'select',
      default: 'mixed',
      options: [
        { value: 'latin', label: 'latin' },
        { value: 'arabic', label: 'arabic' },
        { value: 'mixed', label: 'mixed' },
      ],
    },
    {
      name: 'bidi',
      label: 'Bidi mode',
      type: 'select',
      default: 'auto',
      options: [
        { value: 'auto', label: 'auto' },
        { value: 'ltr', label: 'ltr' },
        { value: 'rtl', label: 'rtl' },
      ],
    },
    { name: 'isolate', label: 'Isolate', type: 'boolean', default: true },
  ],
  apiName: 'bidi, isolate',
  attributes: (v) => [
    [
      'text',
      v.sample === 'latin'
        ? 'Order 66'
        : v.sample === 'arabic'
          ? 'طلب ٦٦'
          : 'Order طلب 66',
    ],
    ['bidi', String(v.bidi)],
    ['isolate', v.isolate ? 'true' : 'false'],
  ],
  readout: (el, v) => [`bidi: ${el.bidi}`, `text: ${el.text}`],
  sourceAttributes: [
    ['text', 'Order طلب 66'],
    ['bidi', 'auto'],
    ['isolate', 'true'],
  ],
});
