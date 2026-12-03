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
    featureId: 'STAC-A02-F08',
    title: 'Equal space distribution',
    description:
      'justify between, around and evenly spread items with equal space along the main axis.',
    expectedBehavior: 'Items space out according to the chosen justify mode.',
    controls: [
      choice('justify', 'Justify', 'evenly', [
        'start',
        'between',
        'around',
        'evenly',
      ]),
    ],
    render(target, values) {
      const doc = target.ownerDocument;
      const element = stack(
        doc,
        [
          ['axis', 'row'],
          ['gap', 'xs'],
        ],
        4,
        ['Step 1', 'Step 2', 'Step 3', 'Step 4'],
      );
      apply(element, values, ['justify']);
      target.append(box(doc, 'inline-size:30rem;padding:0.5rem', element));
    },
  },
  (frame) =>
    stackSource(frame, '', [
      ['axis', 'row'],
      ['justify', 'evenly'],
    ]),
);
