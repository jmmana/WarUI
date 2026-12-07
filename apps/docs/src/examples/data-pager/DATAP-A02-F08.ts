import {
  choice,
  dataPager,
  dataPagerExample,
  dataPagerSource,
} from '../../lib/data-pager-example.js';

export default dataPagerExample(
  {
    featureId: 'DATAP-A02-F08',
    title: 'Load more button',
    description:
      'Appends the next page on click, shows loading and the remaining count.',
    expectedBehavior:
      'Each click advances one page and the remaining count drops; the button disables at the end.',
    controls: [
      {
        name: 'server',
        label: 'Slow server (loading state)',
        type: 'checkbox',
        default: false,
      },
    ],
    render(target, values) {
      const { pager } = dataPager(target, [
        ['total', '45'],
        ['page-size', '10'],
        ['variant', 'loadMore'],
        ...(values.server ? ([['server', true]] as const) : []),
      ]);
      pager.addEventListener('war-page-changed', (event: Event) => {
        const { requestId } = (event as CustomEvent).detail;
        if (values.server) setTimeout(() => pager.complete(requestId), 600);
      });
    },
  },
  (frame) =>
    dataPagerSource(frame, [
      ['total', '45'],
      ['variant', 'loadMore'],
    ]),
);
