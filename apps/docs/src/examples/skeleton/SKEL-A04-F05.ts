import {
  choice,
  frame,
  skeleton,
  skeletonExample,
  skeletonSource,
  stack,
} from '../../lib/skeleton-example.js';

export default skeletonExample(
  {
    featureId: 'SKEL-A04-F05',
    title: 'Responsive line count',
    description:
      'responsive-lines picks the number of text lines from the container width.',
    expectedBehavior:
      'Renders 2 lines on narrow width and 4 lines above the md threshold.',
    controls: [choice('width', 'Simulated width', '360px', ['360px', '900px'])],
    render(target, values) {
      const doc = target.ownerDocument;
      const box = frame(doc, String(values.width));
      box.append(
        skeleton(doc, [
          ['loading', true],
          ['variant', 'text'],
          ['responsive-lines', '{"base":2,"md":4}'],
        ]),
      );
      target.append(stack(doc, box));
    },
  },
  (frame) =>
    skeletonSource(frame, '', [
      ['loading', true],
      ['variant', 'text'],
      ['responsive-lines', '{"base":2,"md":4}'],
    ]),
);
