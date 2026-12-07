import {
  dataPager,
  dataPagerExample,
  dataPagerSource,
} from '../../lib/data-pager-example.js';

export default dataPagerExample(
  {
    featureId: 'DATAP-A03-F03',
    title: 'Page count display',
    description: 'Shows Page 3 of 25 as text or in a compact form.',
    expectedBehavior: 'Text shows Page 3 of 25; compact shows 3 / 25.',
    controls: [
      {
        name: 'form',
        label: 'Form',
        type: 'select',
        default: 'text',
        options: [
          { value: 'text', label: 'text' },
          { value: 'compact', label: 'compact' },
        ],
      },
    ],
    render(target, values) {
      dataPager(target, [
        ['total', '243'],
        ['page', '3'],
        ['page-label', String(values.form)],
      ]);
    },
  },
  (frame) =>
    dataPagerSource(frame, [
      ['total', '243'],
      ['page-label', 'text'],
    ]),
);
