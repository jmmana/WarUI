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
    featureId: 'SLID-A01-F11',
    title: 'Inverted and reversed direction',
    description:
      'Reverses the visual progression so higher values sit at the start, with arrow keys and fill following.',
    expectedBehavior:
      'Toggling reverse flips the fill origin, thumb position, and arrow key direction.',
    controls: [
      check('reverse', 'Reverse', true),
      choice('orientation', 'Orientation', 'horizontal', [
        'horizontal',
        'vertical',
      ]),
    ],
    render(target, { reverse, orientation }) {
      const doc = target.ownerDocument;
      const attrs: [string, string | true][] = [
        ['label', 'Depth'],
        ['value', '30'],
        ['orientation', String(orientation)],
        ['show-value', true],
      ];
      if (reverse) attrs.push(['reverse', true]);
      target.append(stack(doc, slider(doc, '', attrs)));
    },
  },
  (frame) =>
    sliderSource(frame, '', [
      ['label', 'Depth'],
      ['value', '30'],
      ['reverse', true],
      ['show-value', true],
    ]),
);
