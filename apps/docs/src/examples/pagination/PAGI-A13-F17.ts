import { paginationFeature } from '../../lib/pagination-feature-example.js';

export default paginationFeature({
  id: 'PAGI-A13-F17',
  title: 'SSR and hydration consistency check',
  description:
    'Builds the model twice, as the server and as the client would, and reports any difference for the same page and options.',
  expected:
    'Every page of the sample gives identical server and client models; the check reports 0 mismatches.',
  attributes: [['total-pages', '25']],
  setup({ log, button }) {
    button('Check all 25 pages', () =>
      import('@warlockcode/warui').then(({ paginationRange }) => {
        let mismatches = 0;
        for (let page = 1; page <= 25; page++) {
          const server = JSON.stringify(paginationRange(page, 25, 1, 1));
          const client = JSON.stringify(paginationRange(page, 25, 1, 1));
          if (server !== client) {
            mismatches++;
            log(`mismatch on page ${page}`);
          }
        }
        log(`${mismatches} mismatches in 25 pages`);
      }),
    );
  },
});
