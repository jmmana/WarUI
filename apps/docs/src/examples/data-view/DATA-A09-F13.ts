import { dataviewExample } from '../../lib/data-view-example.js';
import { choice } from '../../lib/element-example.js';

export default dataviewExample({
  id: 'DATA-A09-F13',
  title: 'Sort state exposure and announcements',
  expected:
    'The primary sorted header exposes aria-sort. Each user sort change is announced once with the field and direction; multi-sort lists up to three levels.',
  controls: [choice('announce', 'announceSort', 'on', ['on', 'off'])],
  attributes: () => [['layout', 'list']],
  setup(element, values, log, button) {
    element.fieldMap = { title: 'name' };
    element.keyField = 'id';
    element.sortOptions = [
      { field: 'name', label: 'Title' },
      { field: 'date', label: 'Date' },
    ];
    element.a11y = {
      label: 'Articles',
      announceSort: values.announce !== 'off',
      announcer: (message) => log(message),
    };
    element.data = Array.from({ length: 64 }, (_, id) => ({
      id,
      name: `Article ${id + 1}`,
      date: id,
    }));
    button('Sort by date, descending', () =>
      element.setSort([{ field: 'date', direction: 'desc' }], 'user'),
    );
  },
});
