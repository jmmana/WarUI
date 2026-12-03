import {
  choice,
  skeleton,
  skeletonExample,
  skeletonSource,
  stack,
} from '../../lib/skeleton-example.js';

export default skeletonExample(
  {
    featureId: 'SKEL-A02-F02',
    title: 'Rectangular block',
    description: 'variant="rect" renders a block with exact width and height.',
    expectedBehavior: 'The rectangle renders with the chosen width and height.',
    controls: [
      choice('width', 'width', '240px', [
        '120px',
        '240px',
        '100%',
        '12rem',
        'auto',
      ]),
      choice('height', 'height', '140px', ['60px', '140px', '220px']),
    ],
    render(target, values) {
      const doc = target.ownerDocument;
      target.append(
        stack(
          doc,
          skeleton(doc, [
            ['loading', true],
            ['variant', 'rect'],
            ['width', String(values.width)],
            ['height', String(values.height)],
          ]),
        ),
      );
    },
  },
  (frame) =>
    skeletonSource(frame, '', [
      ['loading', true],
      ['variant', 'rect'],
      ['width', '240px'],
      ['height', '140px'],
    ]),
);
