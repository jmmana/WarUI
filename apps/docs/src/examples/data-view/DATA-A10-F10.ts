import { dataviewExample } from '../../lib/data-view-example.js';
import { choice } from '../../lib/element-example.js';

export default dataviewExample({
  id: 'DATA-A10-F10',
  title: 'Locale-aware search and text filtering',
  expected:
    'Search folds case with the locale (Turkish I) and, at base sensitivity, ignores accents and treats ß as ss. Highlights map back to the original text.',
  controls: [
    choice('locale', 'locale', 'de', ['de', 'tr', 'fr', 'el']),
    choice('sens', 'searchSensitivity', 'base', [
      'base',
      'accent',
      'case',
      'variant',
    ]),
  ],
  attributes: (values) => [
    ['layout', 'list'],
    ['locale', String(values.locale)],
    ['search-sensitivity', String(values.sens)],
  ],
  setup(element, _values, log, button) {
    element.keyField = 'id';
    element.fieldMap = { title: 'name' };
    element.searchFields = ['name'];
    element.data = [
      'Straße',
      'Strasse',
      'İstanbul',
      'ISPARTA',
      'Café',
      'Cafe',
      'Ελλάδα',
    ].map((name, id) => ({ id, name }));
    for (const query of ['strasse', 'istanbul', 'cafe'])
      button(`Search ${query}`, () => {
        element.setSearch(query, 'user');
        log(`${query}: ${element.visibleKeys().length} match(es)`);
      });
  },
});
