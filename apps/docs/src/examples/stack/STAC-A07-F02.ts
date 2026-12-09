import {
  apply,
  choice,
  frame as box,
  stack,
  stackExample,
  stackSource,
} from '../../lib/stack-example.js';

export default stackExample(
  {
    featureId: 'STAC-A07-F02',
    title: 'Bidirectional text isolation',
    description:
      'Items are isolated, and dir="auto" lets every item pick its direction from its first strong letter, so mixed Arabic and Latin labels never distort the layout.',
    expectedBehavior:
      'Mixed-script items render with their natural script flow and the surrounding layout keeps its direction.',
    controls: [
      choice('dir', 'Direction', 'auto', ['ltr', 'rtl', 'auto']),
      choice('axis', 'Axis', 'column', ['column', 'row']),
    ],
    render(target, values) {
      const doc = target.ownerDocument;
      const element = stack(
        doc,
        [
          ['gap', 'sm'],
          ['aria-role', 'group'],
          ['aria-label', 'تقرير Q4 / Analytics'],
        ],
        4,
        ['تقرير Q4', 'لوحة Analytics', '(v2.4) تحديث', 'Order #1024 طلب'],
      );
      apply(element, values, ['dir', 'axis']);
      target.append(box(doc, 'inline-size:26rem;padding:0.5rem', element));
    },
  },
  (frame) =>
    stackSource(frame, '', [
      ['dir', 'auto'],
      ['aria-role', 'group'],
      ['aria-label', 'تقرير Q4 / Analytics'],
    ]),
);
