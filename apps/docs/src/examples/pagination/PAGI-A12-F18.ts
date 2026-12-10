import { paginationFeature } from '../../lib/pagination-feature-example.js';

export default paginationFeature({
  id: 'PAGI-A12-F18',
  title: 'Deterministic SSR and hydration-safe output',
  description:
    'The page items come from a pure function of page, count and options, so the server and the client produce the same markup.',
  expected:
    'Repeated runs and a second instance give identical item lists and the rendered buttons match them.',
  attributes: [
    ['total-pages', '30'],
    ['page', '12'],
  ],
  setup({ element, log, button }) {
    button('Compare 1,000 runs with the rendered pager', () =>
      import('@warlockcode/warui').then(async ({ paginationRange }) => {
        await element.updateComplete;
        const key = () =>
          JSON.stringify(paginationRange(element.page, element.pageCount));
        const first = key();
        let same = true;
        for (let i = 0; i < 1000; i++) if (key() !== first) same = false;
        const rendered = [
          ...(element.shadowRoot?.querySelectorAll('[part~="item"]') ?? []),
        ].filter((node) =>
          /(^|\s)page-\d+/.test(node.getAttribute('part') ?? ''),
        ).length;
        log(`1000 runs identical: ${same}`);
        log(
          `model pages: ${paginationRange(element.page, element.pageCount).filter((i) => i.type === 'page').length}, rendered page buttons: ${rendered}`,
        );
      }),
    );
  },
});
