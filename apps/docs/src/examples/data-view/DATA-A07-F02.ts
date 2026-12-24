import { dataviewExample } from '../../lib/data-view-example.js';
import { choice } from '../../lib/element-example.js';

export default dataviewExample({
  id: 'DATA-A07-F02',
  title: 'Single selection with optional deselect and required selection',
  expected:
    'With selectionRequired the selected item cannot be cleared, and deleting it selects the next item. Without it, clicking the selected item clears the selection.',
  controls: [
    choice('allowDeselect', 'Allow deselect', 'on', ['on', 'off']),
    choice('required', 'Selection required', 'off', ['on', 'off']),
  ],
  attributes: () => [['layout', 'list']],
  setup(element, values, log) {
    element.fieldMap = { title: 'name' };
    element.keyField = 'id';
    element.selectionMode = 'single';
    element.selectionOptions = {
      selectionRequired: values.required === 'on',
      allowDeselect: values.allowDeselect === 'on',
      defaultSelectedKeys: [0],
    };
    element.data = Array.from({ length: 15 }, (_, id) => ({
      id,
      name: `Message ${id + 1}`,
    }));
    const note =
      values.required === 'on' && values.allowDeselect === 'on'
        ? ' (selectionRequired wins over allowDeselect)'
        : '';
    const detail = (): void => {
      const [key] = element.selectedKeys;
      log(
        (key === undefined
          ? 'No message selected'
          : `Open: Message ${Number(key) + 1}`) + note,
      );
    };
    detail();
    element.addEventListener('war-selection-change', detail);
  },
});
