import type { WarSkeleton } from '@warlockcode/warui';
import {
  action,
  check,
  choice,
  num,
  profile,
  readout,
  skeleton,
  skeletonExample,
  skeletonSource,
  stack,
} from '../../lib/skeleton-example.js';

export default skeletonExample(
  {
    featureId: 'SKEL-A06-F07',
    title: 'Corner radius presets',
    description: 'Choose a preset or a custom CSS length.',
    expectedBehavior:
      'The radius updates immediately while circles and avatars stay round.',
    controls: [
      choice('radius', 'Radius', 'md', [
        'none',
        'sm',
        'md',
        'lg',
        'full',
        'custom',
      ]),
      { name: 'custom', label: 'Custom radius', type: 'text', default: '10px' },
    ],
    render(target, values) {
      const doc = target.ownerDocument;
      const el = skeleton(doc, [
        ['loading', true],
        ['variant', 'card'],
        ['lines', '3'],
      ]);
      const circle = skeleton(doc, [
        ['loading', true],
        ['variant', 'circle'],
      ]);
      const radius =
        values.radius === 'custom'
          ? String(values.custom)
          : String(values.radius);
      el.radius = radius;
      circle.radius = radius;
      target.append(stack(doc, el, circle, readout(doc, `radius: ${radius}`)));
    },
  },
  (frame) =>
    skeletonSource(frame, '', [
      ['loading', true],
      ['radius', 'lg'],
      ['variant', 'card'],
    ]),
);
