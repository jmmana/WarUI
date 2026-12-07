import {
  choice,
  dataPager,
  dataPagerExample,
  dataPagerSource,
} from '../../lib/data-pager-example.js';

export default dataPagerExample(
  {
    featureId: 'DATAP-A05-F11',
    title: 'Touch and magnification',
    description:
      'touch-targets enlarges controls and the layout wraps when zoomed.',
    expectedBehavior: 'The layout stays usable.',
    controls: [
      {
        name: 'zoom',
        label: 'Zoom %',
        type: 'number',
        default: 200,
        min: 100,
        max: 400,
      },
      choice('size', 'Size', 'md', ['md', 'sm', 'lg']),
    ],
    render(target, values) {
      const { pager } = dataPager(target, [
        ['total', '95'],
        ['touch-targets', true],
        ['size', String(values.size)],
      ]);
      pager.style.setProperty('zoom', `${Number(values.zoom)}%`);
    },
  },
  (frame) =>
    dataPagerSource(frame, [
      ['total', '95'],
      ['touch-targets', true],
    ]),
);
