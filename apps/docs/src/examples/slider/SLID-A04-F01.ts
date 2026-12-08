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
    featureId: 'SLID-A04-F01',
    title: 'Horizontal and vertical orientation',
    description:
      'Draws the track horizontally or vertically with matching arrow keys, tooltips, and optional reversed direction.',
    expectedBehavior:
      'Switching orientation flips the track layout and arrow-key direction; enabling reverse inverts the fill and keys.',
    controls: [
      choice('orientation', 'Orientation', 'horizontal', [
        'horizontal',
        'vertical',
      ]),
      check('reverse', 'Reverse direction', false),
    ],
    render(target, { orientation, reverse }) {
      const doc = target.ownerDocument;
      const el = slider(doc, '', [
        ['label', 'Volume'],
        ['min', '0'],
        ['max', '100'],
        ['value', '60'],
        ['orientation', String(orientation)],
        ['reverse', Boolean(reverse)],
        ['show-value', true],
        ['tooltip', 'auto'],
      ]);
      target.append(stack(doc, el));
    },
  },
  (frame) =>
    sliderSource(frame, '', [
      ['label', 'Volume'],
      ['min', '0'],
      ['max', '100'],
      ['value', '60'],
      ['orientation', 'vertical'],
      ['show-value', true],
    ]),
);
