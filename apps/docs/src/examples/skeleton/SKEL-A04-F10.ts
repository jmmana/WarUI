import {
  choice,
  skeleton,
  skeletonExample,
  skeletonSource,
  stack,
} from '../../lib/skeleton-example.js';

export default skeletonExample(
  {
    featureId: 'SKEL-A04-F10',
    title: 'Spacing between items',
    description:
      'gap sets the space between repeated items: a preset or any CSS length.',
    expectedBehavior:
      'Spacing between repeated skeleton items updates immediately.',
    controls: [choice('gap', 'gap', 'md', ['none', 'sm', 'md', 'lg', 'xl'])],
    render(target, values) {
      const doc = target.ownerDocument;
      target.append(
        stack(
          doc,
          skeleton(doc, [
            ['loading', true],
            ['count', '4'],
            ['lines', '1'],
            ['gap', String(values.gap)],
          ]),
        ),
      );
    },
  },
  (frame) =>
    skeletonSource(frame, '', [
      ['loading', true],
      ['count', '4'],
      ['lines', '1'],
      ['gap', 'lg'],
    ]),
);
