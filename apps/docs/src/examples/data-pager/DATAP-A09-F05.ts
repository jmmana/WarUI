import {
  dataPager,
  dataPagerExample,
  dataPagerSource,
} from '../../lib/data-pager-example.js';

export default dataPagerExample(
  {
    featureId: 'DATAP-A09-F05',
    title: 'Many instances on one page',
    description:
      'All pagers share one resize observer and lazy-parts skips off-screen work.',
    expectedBehavior: 'Metrics show the cost per instance.',
    controls: [
      {
        name: 'count',
        label: 'Instances',
        type: 'number',
        default: 20,
        min: 1,
        max: 100,
      },
    ],
    render(target, values) {
      const count = Number(values.count);
      const note = target.ownerDocument.createElement('p');
      target.append(note);
      const start = performance.now();
      const pagers = Array.from(
        { length: count },
        () =>
          dataPager(target, [
            ['total', '95'],
            ['lazy-parts', true],
            ['compact-below', '300'],
          ]).pager,
      );
      void Promise.all(
        pagers.map((p) => p.updateComplete as Promise<boolean>),
      ).then(() => {
        const ms = (performance.now() - start) / count;
        note.textContent = `${count} pagers, ${ms.toFixed(2)} ms each`;
      });
    },
  },
  (frame) =>
    dataPagerSource(frame, [
      ['total', '95'],
      ['lazy-parts', true],
    ]),
);
