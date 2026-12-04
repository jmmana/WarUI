import {
  action,
  readout,
  skeleton,
  skeletonExample,
  skeletonSource,
  stack,
} from '../../lib/skeleton-example.js';

export default skeletonExample(
  {
    featureId: 'SKEL-A09-F03',
    title: 'Deterministic lifecycle cleanup',
    description:
      'Mounts and unmounts 40 skeletons repeatedly and counts what is left behind.',
    expectedBehavior:
      'Every unmount leaves no busy state and no live-region text; leaks stay at 0.',
    controls: [],
    render(target) {
      const doc = target.ownerDocument;
      const host = doc.createElement('div');
      const note = readout(doc, 'Cleanup Counter: 0 · Leaks: 0');
      let cleaned = 0;
      let leaks = 0;
      const cycle = async () => {
        const items = Array.from({ length: 40 }, () => {
          const el = skeleton(doc, [
            ['announce-complete', true],
            ['delay', '50'],
          ]);
          el.loading = true;
          return el;
        });
        host.replaceChildren(...items);
        await Promise.all(items.map((el) => el.updateComplete));
        for (const el of items) el.loading = false;
        host.replaceChildren();
        for (const el of items) {
          cleaned++;
          if (el.hasAttribute('aria-busy')) leaks++;
        }
        note.textContent = `Cleanup Counter: ${cleaned} · Leaks: ${leaks}`;
      };
      target.append(
        stack(
          doc,
          action(doc, 'Mount & Unmount 40 Skeletons', () => void cycle()),
          note,
          host,
        ),
      );
    },
  },
  (frame) =>
    skeletonSource(frame, '', [
      ['announce-complete', true],
      ['loading', true],
    ]),
);
