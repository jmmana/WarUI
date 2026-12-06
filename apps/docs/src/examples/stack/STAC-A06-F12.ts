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
    featureId: 'STAC-A06-F12',
    title: 'Unstyled mode',
    description:
      'unstyled drops surface, border and divider colour but keeps the layout.',
    expectedBehavior:
      'Visual styling disappears while axis, gap and order stay the same.',
    controls: [check('unstyled', 'Unstyled', true)],
    render(target, values) {
      const doc = target.ownerDocument;
      const element = stack(
        doc,
        [
          ['surface', ''],
          ['bordered', ''],
          ['divider', ''],
          ['axis', 'row'],
        ],
        3,
      );
      apply(element, values, ['unstyled']);
      target.append(box(doc, 'inline-size:24rem;padding:0.5rem', element));
    },
  },
  (frame) =>
    stackSource(frame, '', [
      ['surface', ''],
      ['bordered', ''],
      ['divider', ''],
      ['axis', 'row'],
    ]),
);
