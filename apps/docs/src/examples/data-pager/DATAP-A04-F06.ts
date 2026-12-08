import {
  dataPager,
  dataPagerExample,
  dataPagerSource,
} from '../../lib/data-pager-example.js';

export default dataPagerExample(
  {
    featureId: 'DATAP-A04-F06',
    title: 'Prefetch the next page',
    description:
      'The next page is announced for fetching when idle and cancelled when filters change.',
    expectedBehavior:
      'After the page settles a prefetch line appears; changing the filter cancels it.',
    controls: [
      { name: 'on', label: 'Prefetch', type: 'checkbox', default: true },
    ],
    render(target, values) {
      const { pager } = dataPager(target, [
        ['total', '95'],
        ...(values.on ? ([['prefetch', true]] as const) : []),
      ]);
      const log = target.ownerDocument.createElement('p');
      target.append(log);
      pager.addEventListener('war-page-prefetch', (e: Event) => {
        log.textContent = `prefetch page ${(e as CustomEvent).detail.page}`;
      });
      pager.addEventListener('war-page-prefetch-cancel', () => {
        log.textContent = 'prefetch cancelled';
      });
      const filter = target.ownerDocument.createElement('button');
      filter.type = 'button';
      filter.textContent = 'Change filter';
      filter.addEventListener('click', () => {
        pager.filterKey = String(Math.random());
      });
      target.append(filter);
    },
  },
  (frame) =>
    dataPagerSource(frame, [
      ['total', '95'],
      ['prefetch', true],
    ]),
);
