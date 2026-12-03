import {
  badge,
  badgeExample,
  badgeSource,
  field,
  host,
} from '../../lib/badge-example.js';

export default badgeExample(
  {
    featureId: 'BADG-A01-F03',
    title: 'Text badge',
    description:
      'A short word such as New or Beta. Long text is cut with an ellipsis and the full text stays in the tooltip.',
    expectedBehavior:
      'Typing text updates the badge; text longer than max-chars is truncated; empty text hides the badge.',
    controls: [field('text', 'Text', 'Beta')],
    render(target, { text }) {
      const doc = target.ownerDocument;
      target.append(host(doc, badge(doc, '', [['text', String(text)]])));
    },
  },
  (frame) => badgeSource(frame, '', [['text', 'Beta']]),
);
