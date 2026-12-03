import {
  apply,
  check,
  frame,
  num,
  stack,
  stackExample,
  stackSource,
} from '../../lib/stack-example.js';

export default stackExample(
  {
    featureId: 'STAC-A01-F03',
    title: 'Item wrapping and multi-line flow',
    description:
      'wrap lets items continue on more lines; wrap-reverse stacks the lines in reverse order.',
    expectedBehavior:
      'Items wrap onto new lines with consistent row and column gaps when wrap is on.',
    controls: [
      num('width', 'Container width (px)', 480, 240, 760),
      check('wrap', 'Wrap', true),
      check('wrap-reverse', 'Wrap reverse'),
    ],
    render(target, values) {
      const doc = target.ownerDocument;
      const element = stack(
        doc,
        [
          ['axis', 'row'],
          ['gap', 'sm'],
        ],
        8,
      );
      apply(element, values, ['wrap', 'wrap-reverse']);
      target.append(
        frame(
          doc,
          `inline-size:${Number(values.width) || 480}px;max-inline-size:100%`,
          element,
        ),
      );
    },
  },
  (frame) =>
    stackSource(frame, '', [
      ['axis', 'row'],
      ['wrap', true],
      ['wrap-reverse', true],
    ]),
);
