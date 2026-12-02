import {
  badge,
  badgeExample,
  badgeSource,
  check,
  row,
} from '../../lib/badge-example.js';

export default badgeExample(
  {
    featureId: 'BADG-A03-F12',
    title: 'Invisible but present for assistive tools',
    description:
      'The label attribute is read by screen readers instead of the visible content, so a dot or a bare number still has a text alternative. An empty label is ignored, a label equal to the text is not read twice, and live opts into polite announcements.',
    expectedBehavior:
      'With the label on, a screen reader reads "3 unread messages" for the bare dot; without it the dot has no name.',
    controls: [check('label', 'Provide label', true)],
    render(target, { label }) {
      const doc = target.ownerDocument;
      target.append(
        row(
          doc,
          badge(doc, '', [
            ['variant', 'danger'],
            ['shape', 'circle'],
            ['size', 'sm'],
            ...(label
              ? ([['label', '3 unread messages']] as [string, string][])
              : []),
          ]),
        ),
      );
    },
  },
  (frame) =>
    badgeSource(frame, '', [
      ['variant', 'danger'],
      ['shape', 'circle'],
      ['size', 'sm'],
      ['label', '3 unread messages'],
    ]),
);
