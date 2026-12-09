import {
  check,
  choice,
  slider,
  sliderExample,
  sliderSource,
  stack,
} from '../../lib/slider-example.js';

export default sliderExample(
  {
    featureId: 'SLID-A05-F07',
    title: 'Warnings and soft limits',
    description:
      'Displays a non-blocking caution when the value crosses a soft limit, with an optional suggestion and confirm action.',
    expectedBehavior:
      'Raising the value above the threshold displays a polite warning distinct from errors without blocking form submission.',
    controls: [
      choice('threshold', 'Warn threshold', '80', ['60', '80', '90']),
      check('confirmable', 'Allow confirm', true),
    ],
    render(target, { threshold, confirmable }) {
      const doc = target.ownerDocument;
      const el = slider(doc, '', [
        ['label', 'Headphone volume'],
        ['min', '0'],
        ['max', '100'],
        ['value', '85'],
        ['warn', String(threshold)],
        ['warn-message', 'High volume may affect hearing over time.'],
        ['warn-suggestion', 'Recommended below 80%.'],
        ['warn-confirmable', Boolean(confirmable)],
        ['show-value', true],
      ]);
      target.append(stack(doc, el));
    },
  },
  (frame) =>
    sliderSource(frame, '', [
      ['label', 'Headphone volume'],
      ['min', '0'],
      ['max', '100'],
      ['value', '85'],
      ['warn', '80'],
      ['warn-message', 'High volume may affect hearing over time.'],
      ['warn-confirmable', true],
      ['show-value', true],
    ]),
);
