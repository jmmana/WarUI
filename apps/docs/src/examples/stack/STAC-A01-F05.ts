import {
  apply,
  check,
  stack,
  stackExample,
  stackSource,
} from '../../lib/stack-example.js';

export default stackExample(
  {
    featureId: 'STAC-A01-F05',
    title: 'Inline and full-width display modes',
    description:
      'inline renders an inline flex container; full-width spans the available inline size.',
    expectedBehavior:
      'The stack flows inline with the text, or spans the full width when full-width is on.',
    controls: [
      check('inline', 'Inline', true),
      check('full-width', 'Full width'),
    ],
    render(target, values) {
      const doc = target.ownerDocument;
      const paragraph = doc.createElement('p');
      const element = stack(
        doc,
        [
          ['axis', 'row'],
          ['gap', 'xs'],
        ],
        2,
        ['Draft', 'Review'],
      );
      apply(element, values, ['inline', 'full-width']);
      paragraph.append('Status: ', element, ' as of today.');
      target.append(paragraph);
    },
  },
  (frame) =>
    stackSource(frame, '', [
      ['inline', true],
      ['axis', 'row'],
    ]),
);
