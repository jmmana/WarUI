import {
  choice,
  slider,
  sliderExample,
  sliderSource,
  stack,
} from '../../lib/slider-example.js';

export default sliderExample(
  {
    featureId: 'SLID-A01-F03',
    title: 'Step and precision',
    description:
      'Snaps values to a step with exact decimal precision, avoiding floating-point noise.',
    expectedBehavior:
      'Selecting a step snaps the thumb and keeps decimal readouts exact without rounding artifacts.',
    controls: [choice('step', 'Step', '0.5', ['0.1', '0.25', '0.5', '1'])],
    render(target, { step }) {
      const doc = target.ownerDocument;
      const el = slider(doc, '', [
        ['label', 'Rating'],
        ['min', '0'],
        ['max', '5'],
        ['step', String(step)],
        ['value', '2.5'],
        ['show-value', true],
      ]);
      target.append(stack(doc, el));
    },
  },
  (frame) =>
    sliderSource(frame, '', [
      ['label', 'Rating'],
      ['min', '0'],
      ['max', '5'],
      ['step', '0.5'],
      ['value', '2.5'],
      ['show-value', true],
    ]),
);
