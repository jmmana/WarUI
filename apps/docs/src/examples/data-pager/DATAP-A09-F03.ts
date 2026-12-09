import {
  button,
  dataPager,
  dataPagerExample,
  dataPagerSource,
} from '../../lib/data-pager-example.js';

export default dataPagerExample(
  {
    featureId: 'DATAP-A09-F03',
    title: 'Incremental updates and animation',
    description:
      'patch() applies live data in one render; pause() and resume() control repainting.',
    expectedBehavior: 'Only the changed text updates and pausing freezes it.',
    controls: [
      {
        name: 'step',
        label: 'Items per update',
        type: 'number',
        default: 25,
        min: 1,
        max: 500,
      },
    ],
    render(target, values) {
      const { pager } = dataPager(target, [
        ['total', '95'],
        ['summary', true],
      ]);
      let total = 95;
      button(target, 'New data', () => {
        total += Number(values.step);
        void pager.patch({ total });
      });
      button(target, 'Pause', () => pager.pause());
      button(target, 'Resume', () => pager.resume());
    },
  },
  (frame) =>
    dataPagerSource(frame, [
      ['total', '95'],
      ['summary', true],
    ]),
);
