import { check, choice } from '../../lib/element-example.js';
import { datalistExample } from '../../lib/data-list-example.js';
import { createHeadlessList } from '@warlockcode/warui';

const rows = (count = 12) =>
  Array.from({ length: count }, (_, i) => ({
    id: i + 1,
    name: `Item ${i + 1}`,
    group: ['Alpha', 'Beta', 'Gamma'][i % 3]!,
  }));

export default datalistExample({
  id: 'DATA-A13-F04',
  title: 'React headless hook',
  expected:
    'A headless model produces the same behaviour as the component through prop getters.',
  controls: [
    choice('mode', 'Selection mode', 'single', ['none', 'single', 'multiple']),
  ],
  setup(list, values, log, button) {
    void values;
    list.itemKey = 'id';
    list.textField = 'name';
    list.descriptionField = 'group';
    const model = createHeadlessList({
      items: rows(20),
      selectionMode: values.mode as 'none' | 'single' | 'multiple',
    });
    list.items = model.visible();
    list.selectionMode = values.mode as 'none' | 'single' | 'multiple';
    button('Select via getItemProps', () => {
      model.getItemProps(0).onClick({});
      log(JSON.stringify(model.state.selection));
    });
    button('Arrow down', () => {
      model.getListProps().onKeyDown({ key: 'ArrowDown' });
      log(`active=${model.state.active}`);
    });
  },
});
