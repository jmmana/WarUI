import {
  dataPager,
  dataPagerExample,
  dataPagerSource,
} from '../../lib/data-pager-example.js';

export default dataPagerExample(
  {
    featureId: 'DATAP-A04-F05',
    title: 'Cache of loaded pages',
    description:
      'Visited pages are cached to avoid refetching, with a size limit and expiry; the cache can be cleared.',
    expectedBehavior:
      'Revisiting a page reports a cache hit until the cache is cleared.',
    controls: [
      {
        name: 'limit',
        label: 'Cache pages',
        type: 'number',
        default: 3,
        min: 0,
        max: 10,
      },
    ],
    render(target, values) {
      const { pager, status } = dataPager(target, [
        ['total', '95'],
        ['cache', String(values.limit)],
      ]);
      const note = target.ownerDocument.createElement('p');
      target.append(note);
      pager.addEventListener('war-page-changed', (event: Event) => {
        const page = (event as CustomEvent).detail.page as number;
        const hit = pager.cacheGet(page) !== undefined;
        if (!hit) pager.cachePut(page, `rows of page ${page}`);
        note.textContent = hit
          ? `page ${page}: cache hit`
          : `page ${page}: fetched`;
      });
      const clear = target.ownerDocument.createElement('button');
      clear.type = 'button';
      clear.textContent = 'Clear cache';
      clear.addEventListener('click', () => {
        pager.clearCache();
        note.textContent = 'cache cleared';
      });
      target.append(clear);
      void status;
    },
  },
  (frame) =>
    dataPagerSource(frame, [
      ['total', '95'],
      ['cache', '3'],
    ]),
);
