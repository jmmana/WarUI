import {
  choice,
  slider,
  sliderExample,
  sliderSource,
  stack,
} from '../../lib/slider-example.js';

export default sliderExample(
  {
    featureId: 'SLID-A03-F05',
    title: 'Filled track and gradient',
    description:
      'Colors the active fill from the start or a custom origin with semantic token-based gradients alongside text readouts.',
    expectedBehavior:
      'Changing the gradient or fill mode updates the track fill while keeping a visible text value cue.',
    controls: [
      choice('gradient', 'Gradient', 'temperature', [
        'none',
        'temperature',
        'semantic',
        'spectrum',
        'accent',
      ]),
      choice('fill', 'Fill mode', 'start', ['start', 'origin', 'none']),
    ],
    render(target, { gradient, fill }) {
      const doc = target.ownerDocument;
      const el = slider(doc, '', [
        ['label', 'Temperature'],
        ['min', '-20'],
        ['max', '40'],
        ['value', '22'],
        ['unit', '°C'],
        ['fill', String(fill)],
        ['fill-origin', '0'],
        ['gradient', String(gradient)],
        ['show-value', true],
      ]);
      target.append(stack(doc, el));
    },
  },
  (frame) =>
    sliderSource(frame, '', [
      ['label', 'Temperature'],
      ['min', '-20'],
      ['max', '40'],
      ['value', '22'],
      ['unit', '°C'],
      ['fill', 'start'],
      ['gradient', 'temperature'],
      ['show-value', true],
    ]),
);
