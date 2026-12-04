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
    featureId: 'SKEL-A05-F02',
    title: 'aria-busy synchronized with loading',
    description:
      'Start and finish loading and watch aria-busy follow the property immediately.',
    expectedBehavior: 'aria-busy is true while loading and false once loaded.',
    controls: [],
    render(target, values) {
      const doc = target.ownerDocument;
      const el = skeleton(doc, [['lines', '3']], profile(doc));
      const out = readout(doc);
      const sync = () => {
        out.textContent = `aria-busy=${String(el.getAttribute('aria-busy'))}`;
      };
      sync();
      target.append(
        stack(
          doc,
          el,
          out,
          action(doc, 'Start Loading', () => {
            el.loading = true;
            sync();
          }),
          action(doc, 'Finish Loading', () => {
            el.loading = false;
            sync();
          }),
        ),
      );
    },
  },
  (frame) =>
    skeletonSource(frame, '', [
      ['loading', true],
      ['lines', '3'],
    ]),
);
