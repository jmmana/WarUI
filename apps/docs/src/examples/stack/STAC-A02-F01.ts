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
    featureId: 'STAC-A02-F01',
    title: 'Cross-axis alignment',
    description:
      'align places items on the cross axis: stretch (default), start, center, end or baseline.',
    expectedBehavior:
      'Items align along the cross axis according to align and the active axis.',
    controls: [
      choice('align', 'Align', 'stretch', [
        'stretch',
        'start',
        'center',
        'end',
        'baseline',
      ]),
      choice('axis', 'Axis', 'column', ['column', 'row']),
    ],
    render(target, values) {
      const doc = target.ownerDocument;
      const element = stack(doc, [['gap', 'sm']], 3, [
        'Short',
        'A taller item',
        'Mid',
      ]);
      (element.children[1] as HTMLElement).style.padding = '1.5rem 1rem';
      apply(element, values, ['align', 'axis']);
      target.append(box(doc, 'inline-size:22rem;padding:0.5rem', element));
    },
  },
  (frame) =>
    stackSource(frame, '', [
      ['align', 'center'],
      ['axis', 'row'],
    ]),
);
