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
    featureId: 'SKEL-A08-F02',
    title: 'React wrapper with StrictMode-safe children',
    description:
      'A React-style playground: props bound to the element, content as children and a simulated fetch.',
    expectedBehavior:
      'The skeleton shows while loading and reveals the children cleanly in React 18 and 19.',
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
