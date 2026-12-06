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
    featureId: 'STAC-A06-F08',
    title: 'Print-ready output',
    description:
      '@media print keeps colours exact, avoids splitting items across pages and uses CanvasText for lines.',
    expectedBehavior:
      'Use the browser print preview: dividers and border stay visible and items do not split.',
    controls: [choice('gap', 'Gap', 'md', ['sm', 'md', 'lg'])],
    render(target, values) {
      const doc = target.ownerDocument;
      const element = stack(
        doc,
        [
          ['divider', ''],
          ['bordered', ''],
        ],
        3,
      );
      apply(element, values, ['gap']);
      target.append(box(doc, 'inline-size:24rem;padding:0.5rem', element));
    },
  },
  (frame) =>
    stackSource(frame, '', [
      ['divider', ''],
      ['bordered', ''],
    ]),
);
