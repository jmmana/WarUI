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
    featureId: 'STAC-A07-F10',
    title: 'Logical inline padding',
    description:
      'padding-inline is a logical property, so the inline offset mirrors when dir changes without any rtl override.',
    expectedBehavior:
      'The inline padding switches sides between ltr and rtl and the items stay aligned inside the surface.',
    controls: [
      choice('dir', 'Direction', 'ltr', ['ltr', 'rtl']),
      choice('padding-inline', 'Padding inline', 'lg', ['none', 'sm', 'md', 'lg', 'xl']),
    ],
    render(target, values) {
      const doc = target.ownerDocument;
      const element = stack(doc, [['gap', 'sm'], ['surface', true]], 3, [
        'Start',
        'Middle',
        'End',
      ]);
      element.style.paddingBlock = '0.5rem';
      apply(element, values, ['dir', 'padding-inline']);
      target.append(box(doc, 'inline-size:22rem;padding:0.5rem', element));
    },
  },
  (frame) =>
    stackSource(frame, '', [
      ['padding-inline', 'lg'],
      ['surface', true],
      ['dir', 'rtl'],
    ]),
);
