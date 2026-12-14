import { dataviewExample } from '../../lib/data-view-example.js';
import { choice } from '../../lib/element-example.js';

export default dataviewExample({
  id: 'DATA-A09-F11',
  title: 'Result count announcements',
  expected:
    'After filtering, searching or paging the view announces one concise summary after the debounce, with plural forms for the locale and the query for empty results.',
  controls: [
    choice('debounce', 'announceDebounce', '300', ['0', '300', '1000']),
    choice('language', 'language', 'en', ['en', 'pl', 'ar']),
  ],
  attributes: () => [['layout', 'list']],
  setup(element, values, log) {
    element.fieldMap = { title: 'name' };
    element.keyField = 'id';
    element.a11y = {
      label: 'Products',
      locale: values.language,
      announceDebounce: Number(values.debounce),
      announcer: (message) => log(message),
    };
    element.data = Array.from({ length: 240 }, (_, id) => ({
      id,
      name: `Product ${id + 1}`,
    }));
  },
});
