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
    featureId: 'SKEL-A08-F05',
    title: 'Blazor parameters and ChildContent',
    description:
      'Loading, Variant and Lines parameters with ChildContent and an async loading toggle.',
    expectedBehavior:
      'Parameters and child content transition cleanly and the JS module is disposed.',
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
