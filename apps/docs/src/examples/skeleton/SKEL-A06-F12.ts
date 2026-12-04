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
    featureId: 'SKEL-A06-F12',
    title: 'Unstyled pass-through mode',
    description: 'Toggle unstyled and loading; state attributes keep working.',
    expectedBehavior:
      'loading and aria-busy work while the default surface and shimmer styling yield.',
    controls: [
      check('unstyled', 'Unstyled', true),
      check('loading', 'Loading', true),
    ],
    render(target, values) {
      const doc = target.ownerDocument;
      const el = skeleton(doc, [['lines', '3']], profile(doc));
      el.unstyled = values.unstyled === true;
      el.loading = values.loading === true;
      const out = readout(doc);
      void el.updateComplete.then(() => {
        out.textContent = `aria-busy=${String(el.getAttribute('aria-busy'))}; unstyled=${el.unstyled}`;
      });
      target.append(stack(doc, el, out));
    },
  },
  (frame) =>
    skeletonSource(frame, '', [
      ['loading', true],
      ['unstyled', true],
    ]),
);
