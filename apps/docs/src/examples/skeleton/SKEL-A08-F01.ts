import type { WarSkeleton } from '@warlockcode/warui';
import {
  action,
  check,
  num,
  profile,
  readout,
  skeletonExample,
  skeletonSource,
  stack,
} from '../../lib/skeleton-example.js';

export default skeletonExample(
  {
    featureId: 'SKEL-A08-F01',
    title: 'Standard Custom Element and custom tag registration',
    description:
      'Registers a second tag with registerWarSkeleton and drives it imperatively from plain JavaScript.',
    expectedBehavior:
      'Registering twice never throws, properties set before the upgrade survive, and loading toggles smoothly.',
    controls: [
      check('loading', 'Loading', true),
      num('lines', 'Lines', 4, 1, 20),
      check('content', 'Real content', true),
    ],
    async render(target, values) {
      const { registerWarSkeleton } = await import('@warlockcode/warui');
      const doc = target.ownerDocument;
      // Idempotent: the second call returns the same constructor.
      const first = registerWarSkeleton('acme-skeleton');
      const second = registerWarSkeleton('acme-skeleton');
      const el = doc.createElement('acme-skeleton') as WarSkeleton;
      el.lines = Number(values.lines);
      el.loading = values.loading === true;
      if (values.content === true) el.append(profile(doc));
      const note = readout(doc, '');
      const sync = () => {
        note.textContent = `same constructor: ${first === second}; loading: ${el.loading}; lines: ${el.lines}`;
      };
      sync();
      target.append(
        stack(
          doc,
          el,
          note,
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
      ['lines', '4'],
      ['loading', true],
    ]),
);
