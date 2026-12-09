import {
  check,
  logEvents,
  slider,
  sliderExample,
  sliderSource,
  stack,
} from '../../lib/slider-example.js';

export default sliderExample(
  {
    featureId: 'SLID-A02-F09',
    title: 'Increment and decrement buttons',
    description:
      'Places labelled minus and plus stepper buttons beside the track with press-and-hold repeat and automatic limit disabling.',
    expectedBehavior:
      'Clicking or holding minus/plus nudges the value by one step and disables each button at the minimum or maximum.',
    controls: [
      check('buttons', 'Show buttons', true),
      check('repeat', 'Press-and-hold repeat', true),
    ],
    render(target, { buttons, repeat }) {
      const doc = target.ownerDocument;
      const el = slider(doc, '', [
        ['label', 'Temperature'],
        ['min', '16'],
        ['max', '30'],
        ['step', '1'],
        ['value', '22'],
        ['buttons', Boolean(buttons)],
        ['repeat', repeat ? 'true' : 'false'],
        ['show-value', true],
      ]);
      const box = stack(doc, el);
      logEvents(box, el, ['war-slider-input', 'war-slider-change']);
      target.append(box);
    },
  },
  (frame) =>
    sliderSource(frame, '', [
      ['label', 'Temperature'],
      ['min', '16'],
      ['max', '30'],
      ['step', '1'],
      ['value', '22'],
      ['buttons', true],
      ['show-value', true],
    ]),
);
