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
    featureId: 'STAC-A06-F07',
    title: 'Divider style',
    description:
      'divider-style selects solid, dashed or dotted separator lines.',
    expectedBehavior: 'Separators change style between items.',
    controls: [
      choice('divider-style', 'Divider style', 'solid', [
        'solid',
        'dashed',
        'dotted',
      ]),
      choice('axis', 'Axis', 'column', ['column', 'row']),
    ],
    render(target, values) {
      const doc = target.ownerDocument;
      const element = stack(doc, [['divider', '']], 3);
      apply(element, values, ['divider-style', 'axis']);
      target.append(box(doc, 'inline-size:24rem;padding:0.5rem', element));
    },
  },
  (frame) => stackSource(frame, '', [['divider', '']]),
);
