import {
  choice,
  slider,
  sliderExample,
  sliderSource,
  stack,
} from '../../lib/slider-example.js';

export default sliderExample(
  {
    featureId: 'SLID-A03-F04',
    title: 'Logarithmic and custom scales',
    description:
      'Maps wide ranges onto logarithmic, power, or custom scales with matching ticks and scale-aware keyboard steps.',
    expectedBehavior:
      'Switching the scale remaps the track position, ticks, and arrow-key progression.',
    controls: [
      choice('scale', 'Scale', 'log', ['linear', 'log', 'power']),
    ],
    render(target, { scale }) {
      const doc = target.ownerDocument;
      const el = slider(doc, '', [
        ['label', 'Frequency'],
        ['min', '10'],
        ['max', '10000'],
        ['value', '1000'],
        ['scale', String(scale)],
        ['unit', 'Hz'],
        ['ticks', true],
        ['show-value', true],
      ]);
      target.append(stack(doc, el));
    },
  },
  (frame) =>
    sliderSource(frame, '', [
      ['label', 'Frequency'],
      ['min', '10'],
      ['max', '10000'],
      ['value', '1000'],
      ['scale', 'log'],
      ['unit', 'Hz'],
      ['ticks', true],
      ['show-value', true],
    ]),
);
