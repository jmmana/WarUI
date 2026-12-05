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
    featureId: 'SKEL-A05-F04',
    title: 'Forced-colors visibility',
    description:
      'Placeholders keep system-colour outlines under forced-colors: active; the readout reports the current setting.',
    expectedBehavior:
      'Skeleton shapes stay distinct in Windows High Contrast and reveal content when loading ends.',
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
      target.append(
        stack(
          doc,
          el,
          readout(
            doc,
            `forced-colors: active = ${mediaMatches('(forced-colors: active)')}`,
          ),
        ),
      );
    },
  },
  (frame) =>
    skeletonSource(frame, '', [
      ['loading', true],
      ['variant', 'card'],
    ]),
);
