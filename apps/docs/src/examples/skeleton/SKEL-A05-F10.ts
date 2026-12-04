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
    featureId: 'SKEL-A05-F10',
    title: 'Safe animation pacing',
    description:
      'Several skeletons animate slowly; the readout prints the shimmer duration token in use.',
    expectedBehavior:
      'Motion stays gentle, well below flash thresholds, and none gives zero motion.',
    controls: [
      choice('animation', 'Animation', 'wave', ['pulse', 'wave', 'none']),
    ],
    render(target, values) {
      const doc = target.ownerDocument;
      const grid = doc.createElement('div');
      grid.style.display = 'grid';
      grid.style.gap = 'var(--war-space-sm)';
      let duration = '';
      for (let i = 0; i < 4; i += 1) {
        const el = skeleton(doc, [
          ['loading', true],
          ['lines', '2'],
        ]);
        el.animation = values.animation as WarSkeleton['animation'];
        grid.append(el);
        if (i === 0)
          void el.updateComplete.then(() => {
            duration = getComputedStyle(el)
              .getPropertyValue('--war-skel-animation-duration')
              .trim();
            out.textContent = `animation=${String(values.animation)}; --war-skel-animation-duration=${duration || 'default (>= 1.2s)'}`;
          });
      }
      const out = readout(doc);
      target.append(stack(doc, grid, out));
    },
  },
  (frame) =>
    skeletonSource(frame, '', [
      ['loading', true],
      ['animation', 'wave'],
    ]),
);
