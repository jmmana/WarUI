import {
  action,
  check,
  skeleton,
  skeletonExample,
  skeletonSource,
  stack,
} from '../../lib/skeleton-example.js';

export default skeletonExample(
  {
    featureId: 'SKEL-A04-F07',
    title: 'Flex and grid children',
    description:
      'Skeletons size cleanly inside flex rows and minmax(0, 1fr) grid tracks.',
    expectedBehavior:
      'Skeleton sizes cleanly inside flex and grid containers without track overflow.',
    controls: [check('loading', 'Loading', true)],
    render(target, values) {
      const doc = target.ownerDocument;
      const row = doc.createElement('div');
      row.style.cssText =
        'display:flex;gap:var(--war-space-md);align-items:center';
      const avatar = skeleton(doc, [
        ['loading', true],
        ['variant', 'circle'],
        ['width', '48px'],
      ]);
      avatar.style.flex = 'none';
      const text = skeleton(doc, [
        ['loading', true],
        ['lines', '2'],
      ]);
      text.style.flex = '1';
      row.append(avatar, text);
      const grid = doc.createElement('div');
      grid.style.cssText =
        'display:grid;gap:var(--war-space-md);grid-template-columns:minmax(0,1fr) minmax(0,1fr)';
      const cells = [0, 1].map(() =>
        skeleton(doc, [
          ['loading', true],
          ['lines', '3'],
        ]),
      );
      grid.append(...cells);
      const all = [avatar, text, ...cells];
      for (const el of all) el.loading = values.loading === true;
      target.append(
        stack(
          doc,
          row,
          grid,
          action(doc, 'Toggle Loading', () => {
            for (const el of all) el.loading = !el.loading;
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
