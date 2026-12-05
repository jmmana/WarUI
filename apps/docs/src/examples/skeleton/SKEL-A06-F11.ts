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
    featureId: 'SKEL-A06-F11',
    title: 'Shimmer speed',
    description: 'Pick a speed preset for the wave shimmer.',
    expectedBehavior:
      'The wave duration follows --war-skel-animation-duration in light and dark.',
    controls: [choice('speed', 'Speed', '1.6s', ['0.9s', '1.6s', '2.5s'])],
    render(target, values) {
      const doc = target.ownerDocument;
      const el = skeleton(doc, [
        ['loading', true],
        ['animation', 'wave'],
        ['lines', '3'],
      ]);
      el.style.setProperty(
        '--war-skel-animation-duration',
        String(values.speed),
      );
      target.append(
        stack(
          doc,
          el,
          readout(
            doc,
            `--war-skel-animation-duration: ${String(values.speed)}`,
          ),
        ),
      );
    },
  },
  (frame) =>
    skeletonSource(frame, '', [
      ['loading', true],
      ['animation', 'wave'],
      ['style', '--war-skel-animation-duration: 2.5s'],
    ]),
);
