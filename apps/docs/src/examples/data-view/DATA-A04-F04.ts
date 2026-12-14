import { dataviewExample } from '../../lib/data-view-example.js';
import { check, choice } from '../../lib/element-example.js';

export default dataviewExample({
  id: 'DATA-A04-F04',
  title: 'Locale-aware collation',
  expected:
    'Changing the locale re-sorts names by that alphabet. Numeric collation puts file2 before file10. Ties keep their source order.',
  controls: [
    choice('locale', 'Locale', 'en', ['en', 'de', 'sv', 'fr', 'tr']),
    choice('sensitivity', 'Sensitivity', 'variant', [
      'base',
      'accent',
      'case',
      'variant',
    ]),
    check('numeric', 'Numeric collation', true),
    choice('caseFirst', 'caseFirst', 'false', ['upper', 'lower', 'false']),
    check('punctuation', 'Ignore punctuation', false),
  ],
  attributes: () => [['layout', 'list']],
  setup(element, values) {
    element.collation = {
      locale: String(values.locale ?? 'en'),
      sensitivity: String(values.sensitivity ?? 'variant') as 'base',
      numeric: values.numeric !== false,
      caseFirst: String(values.caseFirst ?? 'false') as 'false',
      ignorePunctuation: values.punctuation === true,
    };
    element.sortOptions = [{ field: 'name', label: 'Name' }];
    element.sortDescriptors = [{ field: 'name', direction: 'asc' }];
    element.fieldMap = { title: 'name' };
    const names = [
      'Zoe',
      'Öberg',
      'Oscar',
      'Åke',
      'Ärlig',
      'zebra',
      'file10',
      'file2',
      'Émile',
      'Eric',
      'ışık',
      'Iris',
      'a-b',
      'ab',
    ];
    element.data = names.map((name, id) => ({ id, name }));
  },
});
