import {
  apply,
  check,
  choice,
  frame as box,
  stack,
  stackExample,
  stackSource,
} from '../../lib/stack-example.js';

export default stackExample(
  {
    featureId: 'STAC-A03-F01',
    title: 'Automatic dividers between stacked items',
    description:
      'divider draws a decorative line between neighbouring items: horizontal in column stacks, vertical in row stacks, never after the last item.',
    expectedBehavior:
      'Dividers appear strictly between adjacent items in the active orientation and never after the final item.',
    controls: [
      check('divider', 'Divider', true),
      choice('axis', 'Axis', 'column', ['column', 'row']),
    ],
    render(target, values) {
      const doc = target.ownerDocument;
      const element = stack(doc, [['gap', 'md']], 4);
      apply(element, values, ['divider', 'axis']);
      target.append(box(doc, 'padding:0.5rem', element));
    },
  },
  (frame) =>
    stackSource(frame, '', [
      ['divider', true],
      ['axis', 'column'],
    ]),
);
