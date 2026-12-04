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
    featureId: 'SKEL-A08-F04',
    title: 'Vue 3 reactive props and slots',
    description: 'Reactive loading, variant and lines with slot content.',
    expectedBehavior:
      'Props and slot content update cleanly and listeners are removed on unmount.',
    controls: [
      check('loading', 'Loading', true),
      choice('variant', 'Variant', 'text', [
        'text',
        'rect',
        'circle',
        'card',
        'list-item',
      ]),
      num('lines', 'Lines', 3, 1, 10),
    ],
    render(target, values) {
      const doc = target.ownerDocument;
      const el = skeleton(doc, [], profile(doc));
      el.loading = values.loading === true;
      el.variant = values.variant as WarSkeleton['variant'];
      el.lines = Number(values.lines);
      const out = readout(doc);
      const sync = () => {
        out.textContent = `loading=${el.loading}; variant=${el.getVariant()}; lines=${el.getLineCount()}`;
      };
      sync();
      target.append(
        stack(
          doc,
          el,
          out,
          action(doc, 'Simulate Fetch', () => {
            el.loading = true;
            sync();
            setTimeout(() => {
              el.loading = false;
              sync();
            }, 600);
          }),
        ),
      );
    },
  },
  (frame) =>
    skeletonSource(frame, '', [
      ['loading', true],
      ['variant', 'card'],
      ['lines', '3'],
    ]),
);
