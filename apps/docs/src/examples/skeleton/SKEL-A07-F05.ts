import {
  check,
  choice,
  profile,
  skeleton,
  skeletonExample,
  skeletonSource,
  stack,
} from '../../lib/skeleton-example.js';

export default skeletonExample(
  {
    featureId: 'SKEL-A07-F05',
    title: 'Bidirectional text isolation for labels',
    description:
      'Mixed Arabic, Latin and numeric labels are isolated so punctuation and numbers keep their natural order.',
    expectedBehavior:
      'Mixed-direction labels render cleanly with natural script flow and do not distort the layout direction.',
    controls: [
      choice('dir', 'Direction', 'auto', ['ltr', 'rtl', 'auto']),
      check('loading', 'Loading', true),
    ],
    render(target, values) {
      const doc = target.ownerDocument;
      const el = skeleton(
        doc,
        [
          ['dir', String(values.dir)],
          ['loading-label', 'جاري تحميل 12 عنصرًا'],
          ['complete-label', '2026 — تم التحميل'],
          ['announce-complete', true],
        ],
        profile(doc),
      );
      el.loading = values.loading === true;
      target.append(stack(doc, el));
    },
  },
  (frame) =>
    skeletonSource(frame, '', [
      ['dir', 'auto'],
      ['loading-label', 'جاري تحميل 12 عنصرًا'],
      ['complete-label', '2026 — تم التحميل'],
      ['announce-complete', true],
      ['loading', true],
    ]),
);
