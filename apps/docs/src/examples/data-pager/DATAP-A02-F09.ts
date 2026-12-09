import {
  choice,
  dataPager,
  dataPagerExample,
  dataPagerSource,
} from '../../lib/data-pager-example.js';

export default dataPagerExample(
  {
    featureId: 'DATAP-A02-F09',
    title: 'Infinite scroll trigger',
    description:
      'Loads the next page when the sentinel nears the viewport, with a manual button as fallback.',
    expectedBehavior:
      'Scrolling the box loads pages; the button still works without scrolling.',
    controls: [
      {
        name: 'server',
        label: 'Slow server',
        type: 'checkbox',
        default: false,
      },
    ],
    render(target, values) {
      const box = target.ownerDocument.createElement('div');
      box.style.cssText = 'max-block-size: 8rem; overflow: auto;';
      const filler = target.ownerDocument.createElement('div');
      filler.style.blockSize = '6rem';
      target.append(box);
      box.append(filler);
      const { pager } = dataPager(box, [
        ['total', '60'],
        ['page-size', '10'],
        ['variant', 'infinite'],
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
      ['total', '60'],
      ['variant', 'infinite'],
    ]),
);
