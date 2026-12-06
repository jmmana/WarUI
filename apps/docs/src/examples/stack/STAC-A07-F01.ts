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
    featureId: 'STAC-A07-F01',
    title: 'Automatic RTL mirroring for horizontal stacks',
    description:
      'A row stack flows from the inline start, so dir="rtl" mirrors it; align and justify start and end use logical flex values and mirror with it.',
    expectedBehavior:
      'Items flow left to right in ltr and right to left in rtl, and start / end alignment follows the direction.',
    controls: [
      choice('dir', 'Direction', 'ltr', ['ltr', 'rtl']),
      choice('justify', 'Justify', 'start', ['start', 'center', 'end']),
    ],
    render(target, values) {
      const doc = target.ownerDocument;
      const element = stack(doc, [['gap', 'sm'], ['axis', 'row']], 3, [
        'First',
        'Second',
        'Third',
      ]);
      apply(element, values, ['dir', 'justify']);
      target.append(box(doc, 'inline-size:26rem;padding:0.5rem', element));
    },
  },
  (frame) =>
    stackSource(frame, '', [
      ['axis', 'row'],
      ['dir', 'rtl'],
      ['justify', 'start'],
    ]),
);
