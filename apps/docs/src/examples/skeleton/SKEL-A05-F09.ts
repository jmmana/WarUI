import type { WarSkeleton } from '@warlockcode/warui';
import {
  action,
  check,
  choice,
  eventLog,
  profile,
  readout,
  skeleton,
  skeletonExample,
  skeletonSource,
  stack,
} from '../../lib/skeleton-example.js';
import { a11ySummary, mediaMatches } from '../../lib/skeleton-a05.js';

export default skeletonExample(
  {
    featureId: 'SKEL-A05-F09',
    title: 'Contrast in light and dark themes',
    description:
      'Switch the theme and animation; placeholders stay distinct from the surface.',
    expectedBehavior:
      'Shapes remain visible and the shimmer stays calm in both themes.',
    controls: [
      choice('theme', 'Theme', 'light', ['light', 'dark']),
      choice('animation', 'Animation', 'wave', ['wave', 'pulse', 'none']),
    ],
    render(target, values) {
      const doc = target.ownerDocument;
      const el = skeleton(doc, [
        ['loading', true],
        ['variant', 'card'],
        ['lines', '3'],
      ]);
      el.theme = values.theme as WarSkeleton['theme'];
      el.animation = values.animation as WarSkeleton['animation'];
      const surface = doc.createElement('div');
      surface.style.padding = 'var(--war-space-md)';
      surface.style.background =
        values.theme === 'dark'
          ? 'var(--war-color-neutral-900, canvas)'
          : 'canvas';
      surface.append(el);
      target.append(stack(doc, surface));
    },
  },
  (frame) =>
    skeletonSource(frame, '', [
      ['loading', true],
      ['theme', 'dark'],
      ['variant', 'card'],
    ]),
);
