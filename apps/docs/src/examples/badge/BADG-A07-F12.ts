import { badgeFeatureExample } from '../../lib/badge-feature-example.js';

export default badgeFeatureExample({
  featureId: 'BADG-A07-F12',
  title: 'Vertical and complex scripts',
  description:
    'writing-mode sets horizontal or vertical text flow and line-height gives scripts with tall glyphs room, so labels adapt and are not clipped.',
  expectedBehavior:
    'The label rotates with the writing mode and its glyphs are not clipped.',
  controls: [
    {
      name: 'mode',
      label: 'Writing mode',
      type: 'select',
      default: 'vertical-rl',
      options: [
        { value: 'horizontal-tb', label: 'horizontal-tb' },
        { value: 'vertical-rl', label: 'vertical-rl' },
        { value: 'vertical-lr', label: 'vertical-lr' },
        { value: 'sideways-rl', label: 'sideways-rl' },
        { value: 'sideways-lr', label: 'sideways-lr' },
      ],
    },
    {
      name: 'lineHeight',
      label: 'Line height',
      type: 'number',
      default: 2,
      min: 0.5,
      max: 4,
    },
  ],
  apiName: 'writingMode, lineHeight',
  attributes: (v) => [
    ['text', 'ภาษาไทย 日本語'],
    ['writing-mode', String(v.mode)],
    ['line-height', String(v.lineHeight)],
  ],
  readout: (el, v) => [
    `mode: ${el.writingMode}`,
    `line height: ${String(el.lineHeight)}`,
  ],
  sourceAttributes: [
    ['text', '日本語'],
    ['writing-mode', 'vertical-rl'],
    ['line-height', '2'],
  ],
});
