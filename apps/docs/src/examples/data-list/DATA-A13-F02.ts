import { check, choice } from '../../lib/element-example.js';
import { datalistExample } from '../../lib/data-list-example.js';
import {
  WAR_DATA_LIST_ATTRIBUTE_MAP,
  WAR_DATA_LIST_EVENT_NAMES,
} from '@warlockcode/warui';

const rows = (count = 12) =>
  Array.from({ length: count }, (_, i) => ({
    id: i + 1,
    name: `Item ${i + 1}`,
    group: ['Alpha', 'Beta', 'Gamma'][i % 3]!,
  }));

export default datalistExample({
  id: 'DATA-A13-F02',
  title: 'Web Component war-data-list',
  expected:
    'Attribute changes apply immediately and every interaction logs a CustomEvent with its payload.',
  controls: [
    choice('mode', 'Selection mode', 'single', ['none', 'single', 'multiple']),
  ],
  setup(list, values, log, button) {
    void values;
    list.itemKey = 'id';
    list.textField = 'name';
    list.descriptionField = 'group';
    list.items = rows(30);
    list.selectionMode = values.mode as 'none' | 'single' | 'multiple';
    log(JSON.stringify(WAR_DATA_LIST_ATTRIBUTE_MAP));
    for (const name of Object.values(WAR_DATA_LIST_EVENT_NAMES.element))
      list.addEventListener(name, (event) =>
        log(`${name}: ${JSON.stringify((event as CustomEvent).detail)}`),
      );
    button('Replace items', () => {
      list.items = rows(5);
    });
  },
});
