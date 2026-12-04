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
    featureId: 'SKEL-A05-F03',
    title: 'Reduced-motion suppression',
    description:
      'Switch the animation and the respect-reduced-motion option; the readout shows what the operating system asks for.',
    expectedBehavior:
      'Motion stops when the user prefers reduced motion, and animation none is always static.',
    controls: [
      choice('animation', 'Animation', 'wave', ['wave', 'pulse', 'none']),
      check('respect', 'Respect reduced motion', true),
    ],
    render(target, values) {
      const doc = target.ownerDocument;
      const el = skeleton(doc, [
        ['loading', true],
        ['variant', 'card'],
        ['lines', '3'],
      ]);
      el.animation = values.animation as WarSkeleton['animation'];
      el.respectReducedMotion = values.respect === true;
      const reduce = mediaMatches('(prefers-reduced-motion: reduce)');
      const still =
        values.animation === 'none' || (reduce && values.respect === true);
      target.append(
        stack(
          doc,
          el,
          readout(
            doc,
            `prefers-reduced-motion: reduce = ${reduce}; effective motion: ${still ? 'none' : String(values.animation)}`,
          ),
        ),
      );
    },
  },
  (frame) =>
    skeletonSource(frame, '', [
      ['loading', true],
      ['animation', 'wave'],
      ['respect-reduced-motion', 'true'],
    ]),
);
