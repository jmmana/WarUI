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
    featureId: 'STAC-A06-F10',
    title: 'Padding presets',
    description:
      'padding accepts none, xs, sm, md, lg, xl or a CSS length; padding-inline and padding-block refine each axis.',
    expectedBehavior: 'Inner padding of the stack box changes with the preset.',
    controls: [
      choice('padding', 'Padding', 'md', [
        'none',
        'xs',
        'sm',
        'md',
        'lg',
        'xl',
        '2rem',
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
      apply(element, values, ['padding']);
      target.append(box(doc, 'inline-size:24rem;padding:0.5rem', element));
    },
  },
  (frame) =>
    stackSource(frame, '', [
      ['surface', ''],
      ['bordered', ''],
    ]),
);
