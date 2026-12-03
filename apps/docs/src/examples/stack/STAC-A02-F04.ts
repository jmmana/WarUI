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
    featureId: 'STAC-A02-F04',
    title: 'Per-item cross-axis alignment override',
    description:
      'data-war-align-self on a child overrides the stack align for that child only.',
    expectedBehavior:
      'The target item aligns on its own while its siblings keep the stack align.',
    controls: [
      choice('data-war-align-self', 'data-war-align-self on item 2', 'end', [
        '',
        'start',
        'center',
        'end',
        'stretch',
        'baseline',
      ]),
    ],
    render(target, values) {
      const doc = target.ownerDocument;
      const element = stack(
        doc,
        [
          ['axis', 'row'],
          ['align', 'start'],
          ['gap', 'sm'],
        ],
        3,
        ['Item 1', 'Item 2', 'Item 3'],
      );
      element.style.blockSize = '100%';
      apply(element.children[1] as HTMLElement, values, [
        'data-war-align-self',
      ]);
      target.append(
        box(doc, 'inline-size:22rem;block-size:8rem;padding:0.5rem', element),
      );
    },
  },
  (frame) =>
    stackSource(frame, '', [
      ['axis', 'row'],
      ['align', 'start'],
    ]),
);
