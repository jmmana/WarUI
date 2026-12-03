import {
  choice,
  skeleton,
  skeletonExample,
  skeletonSource,
  stack,
} from '../../lib/skeleton-example.js';

export default skeletonExample(
  {
    featureId: 'SKEL-A02-F06',
    title: 'Line height and gap',
    description:
      'lineHeight and lineGap match the placeholder rhythm to the typography.',
    expectedBehavior: 'Line height and spacing update immediately.',
    controls: [
      choice('lineHeight', 'lineHeight', '18px', [
        '14px',
        '18px',
        '1.5rem',
        '36px',
      ]),
      choice('lineGap', 'lineGap', '10px', ['0px', '4px', '10px', '24px']),
    ],
    render(target, values) {
      const doc = target.ownerDocument;
      target.append(
        stack(
          doc,
          skeleton(doc, [
            ['loading', true],
            ['lines', '3'],
            ['line-height', String(values.lineHeight)],
            ['line-gap', String(values.lineGap)],
          ]),
        ),
      );
    },
  },
  (frame) =>
    skeletonSource(frame, '', [
      ['loading', true],
      ['lines', '3'],
      ['line-height', '18px'],
      ['line-gap', '10px'],
    ]),
);
