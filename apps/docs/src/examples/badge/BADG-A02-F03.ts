import {
  anchor,
  badge,
  badgeExample,
  badgeSource,
  check,
  row,
} from '../../lib/badge-example.js';

export default badgeExample(
  {
    featureId: 'BADG-A02-F03',
    title: 'Standalone badge',
    description:
      'With the standalone attribute the badge needs no host: it is an inline pill that sits on the text baseline with token spacing and wraps with its line. Placement is ignored while it is standalone.',
    expectedBehavior:
      'Turning standalone on moves the badge into the sentence; turning it off anchors it to the box.',
    controls: [check('standalone', 'Standalone', true)],
    render(target, { standalone }) {
      const doc = target.ownerDocument;
      const attrs = (): [string, string | true][] => [
        ['text', '12'],
        ['variant', 'primary'],
        ['label', '12 new items'],
        ['placement', 'top-end'],
        ...(standalone ? ([['standalone', true]] as [string, true][]) : []),
      ];
      if (standalone) {
        const line = doc.createElement('p');
        line.append('Inbox ', badge(doc, '', attrs()), ' and more text.');
        target.append(row(doc, line));
      } else {
        target.append(row(doc, anchor(doc, 'square', badge(doc, '', attrs()))));
      }
    },
  },
  (frame) =>
    badgeSource(frame, '', [
      ['text', '12'],
      ['variant', 'primary'],
      ['label', '12 new items'],
      ['standalone', true],
    ]),
);
