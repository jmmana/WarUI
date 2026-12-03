import {
  badge,
  badgeExample,
  badgeSource,
  host,
  range,
} from '../../lib/badge-example.js';

export default badgeExample(
  {
    featureId: 'BADG-A01-F01',
    title: 'Numeric count',
    description:
      'A badge shows a number next to its host and caps it at max, for example 99+.',
    expectedBehavior:
      'Changing the count updates the badge; values above max show as 99+, zero is hidden, negative and invalid values are treated as nothing.',
    controls: [range('count', 'Count', 5, -5, 1000)],
    render(target, { count }) {
      const doc = target.ownerDocument;
      target.append(
        host(
          doc,
          badge(doc, '', [
            ['count', String(count)],
            ['max', '99'],
            ['label', 'unread messages'],
          ]),
        ),
      );
    },
  },
  (frame) =>
    badgeSource(frame, '', [
      ['count', '5'],
      ['max', '99'],
    ]),
);
