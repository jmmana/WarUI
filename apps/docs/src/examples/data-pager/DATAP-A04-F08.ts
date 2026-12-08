import {
  dataPager,
  dataPagerExample,
  dataPagerSource,
} from '../../lib/data-pager-example.js';

export default dataPagerExample(
  {
    featureId: 'DATAP-A04-F08',
    title: 'Export current page or all',
    description:
      'Export buttons call the host through an event; the library sends nothing.',
    expectedBehavior: 'Pressing a button writes the request in the log below.',
    controls: [
      {
        name: 'scope',
        label: 'Scopes',
        type: 'select',
        default: '',
        options: ['', 'page', 'all'].map((value) => ({
          value,
          label: value || 'both',
        })),
      },
    ],
    render(target, values) {
      const { pager } = dataPager(target, [
        ['total', '95'],
        ['export', String(values.scope)],
      ]);
      const log = target.ownerDocument.createElement('p');
      target.append(log);
      pager.addEventListener('war-export', (e: Event) => {
        const d = (e as CustomEvent).detail;
        log.textContent = `export ${d.scope}: page ${d.page}, total ${d.total}`;
      });
    },
  },
  (frame) =>
    dataPagerSource(frame, [
      ['total', '95'],
      ['export', true],
    ]),
);
