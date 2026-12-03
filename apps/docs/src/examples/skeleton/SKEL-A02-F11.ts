import {
  choice,
  skeleton,
  skeletonExample,
  skeletonSource,
  stack,
} from '../../lib/skeleton-example.js';

export default skeletonExample(
  {
    featureId: 'SKEL-A02-F11',
    title: 'Varied line widths',
    description: 'lineWidths gives each text line its own width.',
    expectedBehavior: 'Each line adopts the width of its preset entry.',
    controls: [
      choice('preset', 'lineWidths', 'Natural Paragraph', [
        'Uniform',
        'Natural Paragraph',
        'Staggered',
      ]),
    ],
    render(target, values) {
      const doc = target.ownerDocument;
      target.append(
        stack(
          doc,
          skeleton(doc, [
            ['loading', true],
            ['lines', '4'],
            [
              'line-widths',
              values.preset === 'Uniform'
                ? '100%,100%,100%,100%'
                : values.preset === 'Staggered'
                  ? '100%,70%,100%,50%'
                  : '100%,92%,78%,55%',
            ],
          ]),
        ),
      );
    },
  },
  (frame) =>
    skeletonSource(frame, '', [
      ['loading', true],
      ['lines', '4'],
      ['line-widths', '100%,92%,78%,55%'],
    ]),
);
