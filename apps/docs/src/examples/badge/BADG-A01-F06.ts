import {
  badge,
  badgeExample,
  badgeSource,
  choice,
  host,
  range,
} from '../../lib/badge-example.js';

export default badgeExample(
  {
    featureId: 'BADG-A01-F06',
    title: 'Overflow formatting',
    description:
      'Large numbers show as 99+ (cap), 1.2k (compact) or grouped by locale.',
    expectedBehavior:
      'The format control changes how the same count is written; compact truncates instead of rounding up; an invalid format falls back to cap.',
    controls: [
      range('count', 'Count', 12345, 0, 5000000),
      choice('format', 'Format', 'compact', ['cap', 'compact', 'locale']),
    ],
    render(target, { count, format }) {
      const doc = target.ownerDocument;
      target.append(
        host(
          doc,
          badge(doc, '', [
            ['count', String(count)],
            ['format', String(format)],
            ['max-chars', '8'],
          ]),
        ),
      );
    },
  },
  (frame) =>
    badgeSource(frame, '', [
      ['count', '12345'],
      ['format', 'compact'],
    ]),
);
