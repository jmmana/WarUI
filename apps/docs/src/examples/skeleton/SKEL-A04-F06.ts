import {
  choice,
  skeleton,
  skeletonExample,
  skeletonSource,
  stack,
} from '../../lib/skeleton-example.js';

export default skeletonExample(
  {
    featureId: 'SKEL-A04-F06',
    title: 'Size bounds',
    description:
      'max-width, min-width, max-height and min-height bound the placeholder; an empty value clears them.',
    expectedBehavior: 'Skeleton width caps cleanly at the selected maxWidth.',
    controls: [
      choice('maxWidth', 'maxWidth', '320px', ['320px', '520px', 'none']),
    ],
    render(target, values) {
      const doc = target.ownerDocument;
      const el = skeleton(doc, [
        ['loading', true],
        ['variant', 'text'],
        ['lines', '3'],
        ['width', '100%'],
        ['max-width', String(values.maxWidth)],
      ]);
      target.append(stack(doc, el));
      const outer = el.parentElement;
      if (outer) outer.style.maxInlineSize = '40rem';
    },
  },
  (frame) =>
    skeletonSource(frame, '', [
      ['loading', true],
      ['variant', 'text'],
      ['lines', '3'],
      ['width', '100%'],
      ['max-width', '520px'],
    ]),
);
