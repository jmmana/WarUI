import {
  choice,
  skeleton,
  skeletonExample,
  skeletonSource,
  stack,
} from '../../lib/skeleton-example.js';

export default skeletonExample(
  {
    featureId: 'SKEL-A02-F07',
    title: 'Flexible dimensions',
    description:
      'width and height accept px, %, rem, em and auto on every variant.',
    expectedBehavior:
      'The selected width and height apply to the chosen variant.',
    controls: [
      choice('unit', 'unit', 'px', ['px', '%', 'rem']),
      choice('variant', 'variant', 'rect', ['rect', 'text', 'circle']),
    ],
    render(target, values) {
      const doc = target.ownerDocument;
      target.append(
        stack(
          doc,
          skeleton(doc, [
            ['loading', true],
            ['variant', String(values.variant)],
            [
              'width',
              values.unit === '%'
                ? '60%'
                : values.unit === 'rem'
                  ? '10rem'
                  : '160px',
            ],
            [
              'height',
              values.unit === '%'
                ? '50%'
                : values.unit === 'rem'
                  ? '3rem'
                  : '48px',
            ],
          ]),
        ),
      );
    },
  },
  (frame) =>
    skeletonSource(frame, '', [
      ['loading', true],
      ['variant', 'rect'],
      ['width', '100%'],
      ['height', '160px'],
    ]),
);
