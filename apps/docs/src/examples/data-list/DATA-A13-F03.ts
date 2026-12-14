import { check, choice } from '../../lib/element-example.js';
import { datalistExample } from '../../lib/data-list-example.js';
import { createControllable } from '@warlockcode/warui';

const rows = (count = 12) =>
  Array.from({ length: count }, (_, i) => ({
    id: i + 1,
    name: `Item ${i + 1}`,
    group: ['Alpha', 'Beta', 'Gamma'][i % 3]!,
  }));

export default datalistExample({
  id: 'DATA-A13-F03',
  title: 'React controlled and uncontrolled',
  expected:
    'In controlled mode a rejecting parent keeps the selection unchanged; uncontrolled mode keeps its own.',
  controls: [
    choice('mode', 'Mode', 'uncontrolled', ['uncontrolled', 'controlled']),
    check('reject', 'Reject changes', false),
  ],
  setup(list, values, log, button) {
    void values;
    list.itemKey = 'id';
    list.textField = 'name';
    list.descriptionField = 'group';
    list.items = rows(40);
    list.selectionMode = 'multiple';
    const field = createControllable<readonly unknown[]>({
      value: values.mode === 'controlled' ? [] : undefined,
      defaultValue: [],
      onChange: (next) => {
        if (!values.reject) field.sync(next);
        log(
          `onSelectionChange ${JSON.stringify(next)} controlled=${field.controlled}`,
        );
      },
    });
    button('Select 1 and 2', () => {
      field.set([1, 2]);
      log(`selection=${JSON.stringify(field.get())}`);
    });
  },
});
