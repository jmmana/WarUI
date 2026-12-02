import {
  badge,
  badgeExample,
  badgeSource,
  choice,
  row,
} from '../../lib/badge-example.js';

export default badgeExample(
  {
    featureId: 'BADG-A03-F02',
    title: 'Size variants',
    description:
      'The size attribute accepts sm, md and lg, or a custom pixel size such as 40 (clamped to 8–96). The text scales with the size and the badge grows with large fonts and zoom. Invalid values fall back to md.',
    expectedBehavior:
      'Choosing a size resizes the badge and its text; an unknown size shows the md badge.',
    controls: [
      choice('size', 'Size', 'md', ['sm', 'md', 'lg', '12', '40', 'unknown']),
    ],
    render(target, { size }) {
      const doc = target.ownerDocument;
      target.append(
        row(
          doc,
          badge(doc, '', [
            ['text', '8'],
            ['variant', 'primary'],
            ['size', String(size)],
          ]),
        ),
      );
    },
  },
  (frame) =>
    badgeSource(frame, '', [
      ['text', '8'],
      ['variant', 'primary'],
      ['size', 'lg'],
    ]),
);
