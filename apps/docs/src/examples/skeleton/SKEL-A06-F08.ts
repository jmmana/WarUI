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
    featureId: 'SKEL-A06-F08',
    title: 'Wave, pulse and static animation',
    description: 'Three skeletons side by side follow the selected mode.',
    expectedBehavior:
      'Placeholders animate with wave or pulse, or stay static, and reduced motion wins.',
    controls: [
      choice('animation', 'Animation', 'wave', ['wave', 'pulse', 'none']),
    ],
    render(target, values) {
      const doc = target.ownerDocument;
      const row = doc.createElement('div');
      row.style.display = 'grid';
      row.style.gap = 'var(--war-space-sm)';
      for (const mode of ['pulse', 'wave', 'none']) {
        const el = skeleton(doc, [
          ['loading', true],
          ['lines', '2'],
        ]);
        el.animation = (
          values.animation === 'none'
            ? 'none'
            : mode === values.animation
              ? mode
              : 'none'
        ) as WarSkeleton['animation'];
        row.append(el);
      }
      target.append(
        stack(
          doc,
          row,
          readout(doc, `animated column: ${String(values.animation)}`),
        ),
      );
    },
  },
  (frame) =>
    skeletonSource(frame, '', [
      ['loading', true],
      ['animation', 'pulse'],
    ]),
);
