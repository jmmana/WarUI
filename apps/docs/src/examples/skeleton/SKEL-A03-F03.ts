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
    featureId: 'SKEL-A03-F03',
    title: 'Table skeleton',
    description:
      'Skeleton cells fill a 4 column, 5 row table while data loads.',
    expectedBehavior:
      'Cell placeholders show while loading and the real rows appear when data is loaded.',
    controls: [],
    render(target, values) {
      const doc = target.ownerDocument;
      const table = doc.createElement('table');
      table.style.width = '100%';
      const body = table.createTBody();
      const widths = ['40%', '70%', '55%', '30%'];
      const cellsList: ReturnType<typeof skeleton>[] = [];
      for (let r = 0; r < 5; r++) {
        const row = body.insertRow();
        widths.forEach((width, c) => {
          const el = skeleton(doc, [
            ['variant', 'text'],
            ['lines', '1'],
            ['width', width],
          ]);
          el.loading = true;
          el.append(`Row ${r + 1} col ${c + 1}`);
          cellsList.push(el);
          row.insertCell().append(el);
        });
      }
      const note = readout(doc, 'data loaded: false');
      target.append(
        stack(
          doc,
          table,
          note,
          action(doc, 'Toggle Data Loaded', () => {
            const loading = !cellsList[0]!.loading;
            for (const el of cellsList) el.loading = loading;
            note.textContent = `data loaded: ${!loading}`;
          }),
        ),
      );
    },
  },
  (frame) =>
    skeletonSource(frame, '', [
      ['variant', 'text'],
      ['lines', '1'],
      ['width', '40%'],
      ['loading', true],
    ]),
);
