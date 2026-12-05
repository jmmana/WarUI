import {
  choice,
  num,
  skeleton,
  skeletonExample,
  skeletonSource,
  stack,
} from '../../lib/skeleton-example.js';

export default skeletonExample(
  {
    featureId: 'SKEL-A07-F09',
    title: 'Line width rhythm in LTR and RTL',
    description:
      'A three-line skeleton ends with a shorter last line on the start edge in either direction.',
    expectedBehavior:
      'The final shorter line aligns to the reading start edge in both ltr and rtl; other lines stay full width.',
    controls: [
      choice('dir', 'Direction', 'ltr', ['ltr', 'rtl']),
      num('lastLineWidth', 'Last line width (%)', 60, 40, 100),
    ],
    render(target, values) {
      const doc = target.ownerDocument;
      const el = skeleton(doc, [
        ['lines', '3'],
        ['last-line-width', `${Number(values.lastLineWidth)}%`],
        ['dir', String(values.dir)],
      ]);
      el.loading = true;
      target.append(stack(doc, el));
    },
  },
  (frame) =>
    skeletonSource(frame, '', [
      ['lines', '3'],
      ['last-line-width', '60%'],
      ['dir', 'rtl'],
      ['loading', true],
    ]),
);
