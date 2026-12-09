import {
  choice,
  slider,
  sliderExample,
  sliderSource,
  stack,
} from '../../lib/slider-example.js';

export default sliderExample(
  {
    featureId: 'SLID-A04-F06',
    title: 'Label placement',
    description:
      'Places the field label and value readout above, beside, or below the control with semantic label association and responsive wrapping.',
    expectedBehavior:
      'Switching label placement moves the label and readout relative to the track while preserving reading direction.',
    controls: [
      choice('labelPosition', 'Position', 'top', [
        'top',
        'start',
        'end',
        'bottom',
      ]),
    ],
    render(target, { labelPosition }) {
      const doc = target.ownerDocument;
      const el = slider(doc, '', [
        ['label', 'Audio level'],
        ['min', '0'],
        ['max', '100'],
        ['value', '45'],
        ['label-position', String(labelPosition)],
        ['show-value', true],
      ]);
      target.append(stack(doc, el));
    },
  },
  (frame) =>
    sliderSource(frame, '', [
      ['label', 'Audio level'],
      ['min', '0'],
      ['max', '100'],
      ['value', '45'],
      ['label-position', 'start'],
      ['show-value', true],
    ]),
);
