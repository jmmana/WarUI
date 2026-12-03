import {
  apply,
  block,
  check,
  frame,
  stack,
  stackExample,
  stackSource,
} from '../../lib/stack-example.js';

export default stackExample(
  {
    featureId: 'STAC-A01-F09',
    title: 'Flexible growing item behavior',
    description:
      'grow lets the stack fill the remaining space of a flex parent.',
    expectedBehavior:
      'The stack fills the remaining height of the fixed frame when grow is on.',
    controls: [check('grow', 'Grow', true)],
    render(target, values) {
      const doc = target.ownerDocument;
      const element = stack(doc, [['overflow', 'auto']], 3, [
        'Messages',
        'More',
        'Even more',
      ]);
      apply(element, values, ['grow']);
      target.append(
        frame(
          doc,
          'display:flex;flex-direction:column;block-size:340px;gap:0.5rem',
          block(doc, 'Header'),
          element,
          block(doc, 'Footer'),
        ),
      );
    },
  },
  (frame) => stackSource(frame, '', [['grow', true]]),
);
