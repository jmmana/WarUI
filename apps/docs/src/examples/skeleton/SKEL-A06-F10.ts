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
    featureId: 'SKEL-A06-F10',
    title: 'Print and high-DPI rendering',
    description:
      'Toggle a print preview note; the skeleton drops motion under @media print.',
    expectedBehavior:
      'Placeholders print crisp and still, with no animation or layout errors.',
    controls: [check('preview', 'Print preview mode', false)],
    render(target, values) {
      const doc = target.ownerDocument;
      const el = skeleton(doc, [
        ['loading', true],
        ['variant', 'card'],
        ['lines', '3'],
      ]);
      el.animation = values.preview === true ? 'none' : 'wave';
      target.append(
        stack(
          doc,
          el,
          readout(
            doc,
            `print mode: ${values.preview === true}; device pixel ratio: ${globalThis.devicePixelRatio ?? 1}`,
          ),
          action(doc, 'Open Print Dialog', () => globalThis.print()),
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
