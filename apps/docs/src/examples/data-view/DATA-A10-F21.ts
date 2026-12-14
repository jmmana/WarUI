import { dataviewExample } from '../../lib/data-view-example.js';
import { choice } from '../../lib/element-example.js';
import { getLocaleCoverage } from '@warlockcode/warui';

export default dataviewExample({
  id: 'DATA-A10-F21',
  title: 'Pseudo-localization and translation coverage report',
  expected:
    'Pseudo modes bracket and accent catalog strings only, so hard-coded text stands out. Placeholders and plurals keep working. getLocaleCoverage lists missing and extra keys per pack.',
  controls: [
    choice('mode', 'pseudoLocale', 'accented', [
      'off',
      'accented',
      'expanded',
      'rtl',
    ]),
  ],
  attributes: () => [['layout', 'list']],
  setup(element, values, log, button) {
    element.keyField = 'id';
    element.a11y = {
      label: 'Catalog',
      announcer: 'off',
      pseudoLocale: values.mode as 'off',
    };
    element.data = [{ id: 1, name: 'Data stays untouched' }];
    log(element.getMessage('announce.noResultsFor', { query: 'Real Query' }));
    log(element.getMessage('results.count', { count: 3 }));
    button('Coverage report', () => log(JSON.stringify(getLocaleCoverage())));
  },
});
