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
    featureId: 'SKEL-A06-F03',
    title: 'Density presets',
    description:
      'Switch density to scale line height and spacing of text and list skeletons.',
    expectedBehavior:
      'Line height and row spacing scale across compact, comfortable and spacious.',
    controls: [
      choice('density', 'Density', 'comfortable', [
        'compact',
        'comfortable',
        'spacious',
      ]),
    ],
    render(target, values) {
      const doc = target.ownerDocument;
      const text = skeleton(doc, [
        ['loading', true],
        ['lines', '4'],
      ]);
      const list = skeleton(doc, [
        ['loading', true],
        ['variant', 'list-item'],
        ['lines', '3'],
      ]);
      for (const el of [text, list])
        el.density = values.density as WarSkeleton['density'];
      target.append(
        stack(
          doc,
          text,
          list,
          readout(doc, `density: ${String(values.density)}`),
        ),
      );
    },
  },
  (frame) =>
    skeletonSource(frame, '', [
      ['loading', true],
      ['density', 'compact'],
      ['lines', '4'],
    ]),
);
