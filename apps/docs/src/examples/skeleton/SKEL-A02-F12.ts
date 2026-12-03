import {
  choice,
  skeleton,
  skeletonExample,
  skeletonSource,
  stack,
} from '../../lib/skeleton-example.js';

export default skeletonExample(
  {
    featureId: 'SKEL-A02-F12',
    title: 'Variant switching',
    description: 'Changing variant swaps the placeholder cleanly.',
    expectedBehavior:
      'Only the active variant renders; loading and animation persist.',
    controls: [
      choice('variant', 'variant', 'text', [
        'text',
        'rect',
        'circle',
        'card',
        'list-item',
      ]),
    ],
    render(target, values) {
      const doc = target.ownerDocument;
      target.append(
        stack(
          doc,
          skeleton(doc, [
            ['loading', true],
            ['animation', 'pulse'],
            ['variant', String(values.variant)],
          ]),
        ),
      );
    },
  },
  (frame) =>
    skeletonSource(frame, '', [
      ['loading', true],
      ['variant', 'card'],
      ['lines', '4'],
    ]),
);
