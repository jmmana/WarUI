import {
  badge,
  badgeExample,
  badgeSource,
  host,
  range,
} from '../../lib/badge-example.js';

export default badgeExample(
  {
    featureId: 'BADG-A01-F07',
    title: 'Count animation',
    description:
      'The badge pops when its value changes. Rapid changes are coalesced and reduced motion makes it instant.',
    expectedBehavior:
      'Each change plays one short pop; changes during the pop do not restart it; no animation under prefers-reduced-motion.',
    controls: [range('count', 'Count', 3, 0, 200)],
    render(target, { count }) {
      const doc = target.ownerDocument;
      target.append(
        host(
          doc,
          badge(doc, '', [
            ['count', String(count)],
            ['animate', true],
            ['label', 'updates'],
          ]),
        ),
      );
    },
  },
  (frame) =>
    badgeSource(frame, '', [
      ['count', '3'],
      ['animate', true],
    ]),
);
