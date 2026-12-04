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
    featureId: 'STAC-A07-F05',
    title: 'Reverse directions in LTR and RTL',
    description:
      'axis supports column, row, column-reverse and row-reverse with one uniform gap; only the visual order changes, never the DOM order.',
    expectedBehavior:
      'Items reverse along the chosen axis with the same gap in ltr and rtl, and wrap cleanly in a narrow container.',
    controls: [
      choice('axis', 'Direction', 'row-reverse', [
        'column',
        'row',
        'column-reverse',
        'row-reverse',
      ]),
      choice('dir', 'Dir', 'ltr', ['ltr', 'rtl']),
      check('wrap', 'Wrap'),
    ],
    render(target, values) {
      const doc = target.ownerDocument;
      const element = stack(doc, [['gap', 'md']], 3, ['1', '2', '3']);
      apply(element, values, ['axis', 'dir', 'wrap']);
      target.append(box(doc, 'inline-size:12rem;padding:0.5rem', element));
    },
  },
  (frame) =>
    stackSource(frame, '', [
      ['axis', 'row-reverse'],
      ['dir', 'rtl'],
      ['wrap', true],
    ]),
);
