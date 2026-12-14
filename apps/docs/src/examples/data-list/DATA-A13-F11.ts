import { check, choice } from '../../lib/element-example.js';
import { datalistExample } from '../../lib/data-list-example.js';
import { createListApi } from '@warlockcode/warui';

const rows = (count = 12) =>
  Array.from({ length: count }, (_, i) => ({
    id: i + 1,
    name: `Item ${i + 1}`,
    group: ['Alpha', 'Beta', 'Gamma'][i % 3]!,
  }));

export default datalistExample({
  id: 'DATA-A13-F11',
  title: 'Imperative API access via refs',
  expected:
    'Jumping scrolls to the key and focuses it; bulk actions go through the same API.',
  controls: [choice('align', 'Alignment', 'start', ['start', 'center', 'end'])],
  setup(list, values, log, button) {
    void values;
    list.itemKey = 'id';
    list.textField = 'name';
    list.descriptionField = 'group';
    list.items = rows(500);
    list.selectionMode = 'multiple';
    const api = createListApi({
      scrollToKey: (key) => list.scrollToKey(key as number),
      focusKey: (key) => log(`focus ${String(key)}`),
      selectAll: () => list.selectAll(),
      clearSelection: () => list.clearSelection(),
      refresh: () => list.requestUpdate(),
      getState: () => ({ selected: list.selectedKeys }),
    });
    button('Jump to #250', () =>
      api.scrollToItem(250, values.align as 'start' | 'center' | 'end'),
    );
    button('Select all', () => api.selectAll());
    button('Clear', () => api.clearSelection());
  },
});
