import { dataviewExample } from '../../lib/data-view-example.js';
import { choice } from '../../lib/element-example.js';

export default dataviewExample({
  id: 'DATA-A10-F04',
  title: 'Pluralized result counts',
  expected:
    'results.count picks the plural form with Intl.PluralRules for the locale, exact =0 matches win, and the number is formatted for the locale.',
  controls: [choice('locale', 'locale', 'en', ['en', 'pl', 'ru', 'ar', 'ja'])],
  attributes: (values) => [
    ['layout', 'list'],
    ['locale', String(values.locale)],
  ],
  setup(element, _values, log, button) {
    element.keyField = 'id';
    element.a11y = { label: 'Catalog', announcer: 'off' };
    element.data = [{ id: 1, name: 'One' }];
    for (const count of [0, 1, 2, 5, 21, 1000000])
      button(`Count ${count}`, () =>
        log(element.getMessage('results.count', { count })),
      );
  },
});
