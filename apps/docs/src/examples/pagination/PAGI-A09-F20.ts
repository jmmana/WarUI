import { paginationFeature } from '../../lib/pagination-feature-example.js';

export default paginationFeature({
  id: 'PAGI-A09-F20',
  title: 'Lazy locale loading and missing-key diagnostics',
  description:
    'A loader fetches a language on first use; validateCatalogue lists missing keys.',
  expected: 'The French size label arrives later.',
  attributes: [
    ['total-items', '95'],
    ['show-info', true],
    ['show-page-size-selector', true],
  ],
  events: ['war-locale-load'],
  setup({ element, log, button }) {
    void import('@warlockcode/warui').then(({ WarPagination }) => {
      const french = { paginationPageSize: 'Lignes par page' };
      WarPagination.registerLocaleLoader('fr', async () => french);
      button('Switch to French', () => {
        element.lang = 'fr';
      });
      button('Missing keys', () => {
        const missing = WarPagination.validateCatalogue(french);
        log(
          `${missing.length} missing, e.g. ${missing.slice(0, 3).join(', ')}`,
        );
      });
    });
  },
});
