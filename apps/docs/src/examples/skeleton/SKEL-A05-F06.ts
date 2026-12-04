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
    featureId: 'SKEL-A05-F06',
    title: 'Zero tab stops inside placeholders',
    description:
      'Tab across two buttons framing a loading skeleton; focus never lands on the placeholders.',
    expectedBehavior:
      'Tab moves between real controls with no stops on skeleton bars.',
    controls: [check('loading', 'Loading', true)],
    render(target, values) {
      const doc = target.ownerDocument;
      const before = action(doc, 'Before', () => undefined);
      const after = action(doc, 'After', () => undefined);
      const el = skeleton(
        doc,
        [
          ['variant', 'card'],
          ['lines', '3'],
        ],
        profile(doc),
      );
      el.loading = values.loading === true;
      const out = readout(doc, 'Active: none');
      target.addEventListener('focusin', () => {
        const active = doc.activeElement;
        if (before.isConnected)
          out.textContent = `Active: ${active?.tagName.toLowerCase() ?? 'none'}`;
      });
      void el.updateComplete.then(() => {
        out.dataset.tabStops = a11ySummary(el);
      });
      target.append(stack(doc, before, el, after, out));
    },
  },
  (frame) =>
    skeletonSource(frame, '', [
      ['loading', true],
      ['variant', 'card'],
    ]),
);
