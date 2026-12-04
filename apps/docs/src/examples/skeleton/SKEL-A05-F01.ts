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
    featureId: 'SKEL-A05-F01',
    title: 'Decorative placeholders hidden from screen readers',
    description:
      'Shows the accessibility summary of a card skeleton while it loads.',
    expectedBehavior:
      'Placeholders carry aria-hidden while loading and the real content is revealed cleanly once loaded.',
    controls: [check('loading', 'Loading', true)],
    render(target, values) {
      const doc = target.ownerDocument;
      const el = skeleton(
        doc,
        [
          ['variant', 'card'],
          ['lines', '3'],
        ],
        profile(doc),
      );
      el.loading = values.loading === true;
      const out = readout(doc);
      const sync = () => {
        void el.updateComplete.then(() => {
          out.textContent = a11ySummary(el);
        });
      };
      sync();
      target.append(
        stack(
          doc,
          el,
          out,
          action(doc, 'Toggle Loading', () => {
            el.loading = !el.loading;
            sync();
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
