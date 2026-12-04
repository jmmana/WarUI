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
    featureId: 'SKEL-A06-F09',
    title: 'Hairline border option',
    description: 'Toggle bordered on a card skeleton.',
    expectedBehavior:
      'A subtle hairline appears around blocks only when bordered is on.',
    controls: [
      check('bordered', 'Bordered', true),
      choice('theme', 'Theme', 'light', ['light', 'dark']),
    ],
    render(target, values) {
      const doc = target.ownerDocument;
      const el = skeleton(doc, [
        ['loading', true],
        ['variant', 'card'],
        ['lines', '3'],
      ]);
      el.bordered = values.bordered === true;
      el.theme = values.theme as WarSkeleton['theme'];
      target.append(stack(doc, el, readout(doc, `bordered: ${el.bordered}`)));
    },
  },
  (frame) =>
    skeletonSource(frame, '', [
      ['loading', true],
      ['bordered', true],
      ['variant', 'card'],
    ]),
);
