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
    featureId: 'STAC-A03-F06',
    title: 'Dividers on reversed axes',
    description:
      'Dividers sit strictly between adjacent items on column-reverse and row-reverse; the DOM order never changes.',
    expectedBehavior:
      'Dividers appear between adjacent items across normal and reversed axes, with none at the edges.',
    controls: [
      choice('axis', 'Axis', 'column-reverse', [
        'column',
        'column-reverse',
        'row',
        'row-reverse',
      ]),
      check('divider', 'Divider', true),
    ],
    render(target, values) {
      const doc = target.ownerDocument;
      const element = stack(doc, [['gap', 'md']], 4);
      apply(element, values, ['axis', 'divider']);
      target.append(box(doc, 'padding:0.5rem', element));
    },
  },
  (frame) =>
    stackSource(frame, '', [
      ['axis', 'column-reverse'],
      ['divider', true],
    ]),
);
