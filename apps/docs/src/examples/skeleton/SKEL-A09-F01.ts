import {
  action,
  check,
  choice,
  readout,
  skeleton,
  skeletonExample,
  skeletonSource,
  stack,
} from '../../lib/skeleton-example.js';

const TOTAL = 120;

export default skeletonExample(
  {
    featureId: 'SKEL-A09-F01',
    title: 'Fast rendering across large skeleton sets',
    description: 'Renders 120 skeleton rows and reports the render time.',
    expectedBehavior:
      'Renders 120 skeleton items swiftly with zero errors, and reveals content when loading is switched off.',
    controls: [
      check('loading', 'loading', true),
      choice('animation', 'animation', 'wave', ['wave', 'pulse', 'none']),
    ],
    render(target, values) {
      const doc = target.ownerDocument;
      const note = readout(doc, 'Render Time: - ms · Item Count: 0');
      const grid = doc.createElement('div');
      grid.style.cssText = 'display:grid;gap:var(--war-space-xs)';
      const rows: ReturnType<typeof skeleton>[] = [];
      const run = async () => {
        const started = performance.now();
        grid.replaceChildren();
        rows.length = 0;
        const fragment = doc.createDocumentFragment();
        for (let i = 0; i < TOTAL; i++) {
          const row = skeleton(doc, [
            ['lines', '1'],
            ['animation', String(values.animation)],
          ]);
          row.loading = values.loading === true;
          const text = doc.createElement('span');
          text.textContent = `Record ${i + 1}`;
          row.append(text);
          rows.push(row);
          fragment.append(row);
        }
        grid.append(fragment);
        await Promise.all(rows.map((row) => row.updateComplete));
        const ms = Math.round(performance.now() - started);
        note.textContent = `Render Time: ${ms} ms · Item Count: ${rows.length}`;
      };
      void run();
      target.append(
        stack(
          doc,
          action(doc, 'Render 120 Skeleton Items', () => void run()),
          action(doc, 'Toggle loading', () => {
            for (const row of rows) row.loading = !row.loading;
          }),
          note,
          grid,
        ),
      );
    },
  },
  (frame) =>
    skeletonSource(frame, '', [
      ['lines', '1'],
      ['animation', 'wave'],
      ['loading', true],
    ]),
);
