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
    featureId: 'SKEL-A08-F10',
    title: 'Bundle composition and dependency audit',
    description:
      'Reports the runtime dependencies and the tree-shakeable entry points.',
    expectedBehavior:
      'Zero third-party runtime dependencies and clean ESM entry points.',
    controls: [
      choice('view', 'Bundle view', 'dependencies', [
        'dependencies',
        'entry points',
      ]),
    ],
    render(target, values) {
      const doc = target.ownerDocument;
      target.append(
        stack(
          doc,
          readout(
            doc,
            values.view === 'entry points'
              ? 'entry: @warlockcode/warui/components/skeleton/war-skeleton.js | pure: skeleton-theme.js, skeleton-loading.js, skeleton-i18n.js'
              : 'third-party runtime dependencies: 0 | platform: lit | license: Apache-2.0',
          ),
        ),
      );
    },
  },
  (frame) => skeletonSource(frame, '', [['loading', true]]),
);
