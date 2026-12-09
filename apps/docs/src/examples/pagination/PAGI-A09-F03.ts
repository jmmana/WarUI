import { paginationFeature } from '../../lib/pagination-feature-example.js';

export default paginationFeature({
  id: 'PAGI-A09-F03',
  title: 'Global locale registration and fallback chain',
  description:
    'Messages registered for a language serve its regions; missing keys fall back to English.',
  expected: 'German text, with Swiss override for the size label.',
  attributes: [
    ['total-items', '95'],
    ['show-page-size-selector', true],
    ['lang', 'de-CH'],
  ],
  setup({ element }) {
    void import('@warlockcode/warui').then(({ WarPagination }) => {
      WarPagination.registerLocale('de', {
        paginationPageSize: 'Zeilen pro Seite',
        paginationRange: '{range} von {total}',
      });
      WarPagination.registerLocale('de-CH', {
        paginationPageSize: 'Zeilen je Seite',
      });
      element.showInfo = true;
      element.requestUpdate();
    });
  },
});
