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
    featureId: 'SKEL-A02-F10',
    title: 'Aspect ratio',
    description:
      'aspectRatio keeps proportional media placeholders at any width.',
    expectedBehavior:
      'The placeholder keeps the selected ratio as the width changes.',
    controls: [
      choice('aspectRatio', 'aspectRatio', '16/9', [
        'none',
        '1/1',
        '4/3',
        '16/9',
      ]),
      num('width', 'width (%)', 100, 20, 100),
    ],
    render(target, values) {
      const doc = target.ownerDocument;
      target.append(
        stack(
          doc,
          skeleton(doc, [
            ['loading', true],
            ['variant', 'rect'],
            ['width', values.width + '%'],
            ['aspect-ratio', String(values.aspectRatio)],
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
      ['aspect-ratio', '16/9'],
    ]),
);
