import {
  dataPager,
  dataPagerExample,
  dataPagerSource,
} from '../../lib/data-pager-example.js';

export default dataPagerExample(
  {
    featureId: 'DATAP-A05-F09',
    title: 'High contrast and forced colours',
    description:
      'Borders, current and disabled states stay visible in forced colours.',
    expectedBehavior: 'All states remain visible.',
    controls: [
      {
        name: 'preview',
        label: 'Preview high contrast',
        type: 'checkbox',
        default: true,
      },
    ],
    render(target, values) {
      const { pager } = dataPager(target, [
        ['total', '95'],
        ['numbered', true],
      ]);
      if (values.preview) pager.theme = 'high-contrast';
    },
  },
  (frame) =>
    dataPagerSource(frame, [
      ['total', '95'],
      ['numbered', true],
      ['theme', 'high-contrast'],
    ]),
);
