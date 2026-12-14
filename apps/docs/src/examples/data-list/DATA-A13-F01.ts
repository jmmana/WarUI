import { check, choice } from '../../lib/element-example.js';
import { datalistExample } from '../../lib/data-list-example.js';
import { createDataList } from '@warlockcode/warui';

const rows = (count = 12) =>
  Array.from({ length: count }, (_, i) => ({
    id: i + 1,
    name: `Item ${i + 1}`,
    group: ['Alpha', 'Beta', 'Gamma'][i % 3]!,
  }));

export default datalistExample({
  id: 'DATA-A13-F01',
  title: 'Framework-agnostic core instance',
  expected:
    'Selecting or filtering updates the inspector through subscribe; destroy removes every node.',
  controls: [
    choice('count', 'Item count', '50', ['10', '50', '1000']),
    choice('mode', 'Selection mode', 'single', ['none', 'single', 'multiple']),
  ],
  setup(list, values, log, button) {
    void values;
    list.itemKey = 'id';
    list.textField = 'name';
    list.descriptionField = 'group';
    const core = createDataList({
      items: rows(Number(values.count)),
      onStateChange: (s) =>
        log(
          JSON.stringify({
            filter: s.filter,
            page: s.page,
            selection: s.selection,
          }),
        ),
    });
    core.subscribe((s) => log(`subscribe: ${s.items.length} items`));
    list.items = [...core.getState().items];
    list.selectionMode = values.mode as 'none' | 'single' | 'multiple';
    button('Select first', () => core.setState({ selection: [1] }));
    button('Next page', () =>
      core.setState({ page: core.getState().page + 1 }),
    );
    button('Destroy', () => {
      core.destroy();
      log('destroyed');
    });
  },
});
