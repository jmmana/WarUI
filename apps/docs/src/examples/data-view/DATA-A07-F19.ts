import { dataviewExample } from '../../lib/data-view-example.js';
import { choice } from '../../lib/element-example.js';

export default dataviewExample({
  id: 'DATA-A07-F19',
  title: 'Programmatic selection API',
  expected:
    'Each preset calls selectKeys, selectWhere, invertSelection or clearSelection and updates the selection with source api.',
  controls: [choice('respectFilter', 'Respect filter', 'on', ['on', 'off'])],
  attributes: () => [['layout', 'list']],
  setup(element, values, log, button) {
    element.fieldMap = { title: 'subject' };
    element.keyField = 'id';
    element.selectionMode = 'multiple';
    element.data = Array.from({ length: 60 }, (_, id) => ({
      id,
      subject: `Message ${id + 1}`,
      unread: id % 3 === 0,
      starred: id % 5 === 0,
    }));
    const options = { respectFilter: values.respectFilter === 'on' };
    button('All', () =>
      log(`${element.selectWhere(() => true, options)} selected`),
    );
    button('Unread', () =>
      log(
        `${element.selectWhere((item) => (item as { unread: boolean }).unread, options)} selected`,
      ),
    );
    button('Starred', () =>
      log(
        `${element.selectWhere((item) => (item as { starred: boolean }).starred, options)} selected`,
      ),
    );
    button('Invert', () =>
      log(`inverted: ${element.invertSelection(options)}`),
    );
    button('None', () => log(`cleared: ${element.clearSelection()}`));
    button('Scroll to first', () => void element.scrollToSelectedKey());
  },
});
