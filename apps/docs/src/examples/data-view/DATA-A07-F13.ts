import { dataviewExample } from '../../lib/data-view-example.js';
import { choice } from '../../lib/element-example.js';

export default dataviewExample({
  id: 'DATA-A07-F13',
  title: 'Selection change events with diffs',
  expected:
    'Every change logs added, removed, source, reason and scope; a batched run emits one event.',
  controls: [
    choice('batchSelectionEvents', 'Batch events', 'on', ['on', 'off']),
    choice('selectionMode', 'Mode', 'multiple', ['multiple', 'checkbox']),
  ],
  attributes: () => [['layout', 'list']],
  setup(element, values, log, button) {
    element.fieldMap = { title: 'name' };
    element.keyField = 'id';
    element.selectionMode = values.selectionMode as 'multiple' | 'checkbox';
    element.lassoSelection = true;
    element.selectionOptions = {
      batchSelectionEvents: values.batchSelectionEvents === 'on',
    };
    element.onSelectionChange = (change) =>
      log(
        `+${JSON.stringify(change.added)} -${JSON.stringify(change.removed)} ${change.source}/${change.reason}/${change.scope}`,
      );
    element.data = Array.from({ length: 40 }, (_, id) => ({
      id,
      name: `Item ${id + 1}`,
    }));
    button('Select 5 items', () => {
      const run = (): void => {
        for (let id = 0; id < 5; id++)
          element.applySelection(id, { ctrlKey: true }, 'api');
      };
      if (values.batchSelectionEvents === 'on') element.batchSelection(run);
      else run();
    });
  },
});
