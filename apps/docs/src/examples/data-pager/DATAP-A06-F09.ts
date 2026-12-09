import {
  choice,
  dataPager,
  dataPagerExample,
  dataPagerSource,
} from '../../lib/data-pager-example.js';

export default dataPagerExample(
  {
    featureId: 'DATAP-A06-F09',
    title: 'Typography and number styling',
    description: 'The font family and font-scale change text without clipping.',
    expectedBehavior: 'Text changes and stays readable.',
    controls: [
      choice('font', 'Font', 'serif', ['serif', 'monospace', 'sans-serif']),
      {
        name: 'scale',
        label: 'Scale %',
        type: 'number',
        default: 120,
        min: 80,
        max: 200,
      },
    ],
    render(target, values) {
      const { pager } = dataPager(target, [
        ['total', '95'],
        ['summary', true],
      ]);
      pager.style.setProperty(
        '--war-data-pager-font-family',
        String(values.font),
      );
      pager.fontScale = Number(values.scale) / 100;
    },
  },
  (frame) =>
    dataPagerSource(frame, [
      ['total', '95'],
      ['font-scale', '1.2'],
    ]),
);
