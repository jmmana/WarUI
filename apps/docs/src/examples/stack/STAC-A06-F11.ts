import {
  apply,
  block,
  check,
  choice,
  frame as box,
  stack,
  stackExample,
  stackSource,
} from '../../lib/stack-example.js';

export default stackExample(
  {
    featureId: 'STAC-A06-F11',
    title: 'Corner radius',
    description:
      'rounded sets the border radius: none, sm, md, lg, xl or full.',
    expectedBehavior: 'Corners of the box round according to the preset.',
    controls: [
      choice('rounded', 'Rounded', 'md', [
        'none',
        'sm',
        'md',
        'lg',
        'xl',
        'full',
      ]),
    ],
    render(target, values) {
      const doc = target.ownerDocument;
      const element = stack(
        doc,
        [
          ['surface', ''],
          ['bordered', ''],
        ],
        3,
      );
      apply(element, values, ['rounded']);
      target.append(box(doc, 'inline-size:24rem;padding:0.5rem', element));
    },
  },
  (frame) =>
    stackSource(frame, '', [
      ['surface', ''],
      ['bordered', ''],
    ]),
);
