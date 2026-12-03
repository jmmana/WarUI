import {
  dataPager,
  dataPagerExample,
  dataPagerSource,
} from '../../lib/data-pager-example.js';

export default dataPagerExample(
  {
    featureId: 'DATAP-A01-F08',
    title: 'Controlled state and change requests',
    description:
      'In controlled mode the host accepts or refuses each requested change.',
    expectedBehavior:
      'With accept off, clicks emit requests but the page does not move; with it on, the host applies them.',
    controls: [
      {
        name: 'accept',
        label: 'Host accepts changes',
        type: 'checkbox',
        default: true,
      },
    ],
    render(target, values) {
      const { pager } = dataPager(target, [
        ['controlled', true],
        ['total', '100'],
      ]);
      pager.addEventListener('war-page-change', (event) => {
        if (!values.accept) return;
        const { page, pageSize } = (
          event as CustomEvent<{ page: number; pageSize: number }>
        ).detail;
        pager.page = page;
        pager.pageSize = pageSize;
      });
    },
  },
  (frame) =>
    dataPagerSource(frame, [
      ['controlled', true],
      ['total', '100'],
    ]),
);
