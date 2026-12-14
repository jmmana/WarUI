import { dataviewExample } from '../../lib/data-view-example.js';
import { choice } from '../../lib/element-example.js';

export default dataviewExample({
  id: 'DATA-A08-F16',
  title: 'Multi-item drag with custom preview',
  expected:
    'Dragging a selected item carries the whole selection with a stacked preview and count badge; dropping inserts them contiguously. An unselected item moves alone.',
  controls: [
    choice('dragSelection', 'dragSelection', 'on', ['on', 'off']),
    choice('preview', 'Preview', 'stack', ['stack', 'count-only', 'custom']),
    choice('preserve', 'Preserve relative order', 'on', ['on', 'off']),
  ],
  attributes: () => [['layout', 'list']],
  setup(element, values, log) {
    element.fieldMap = { title: 'name' };
    element.keyField = 'id';
    element.selectionMode = 'multiple';
    element.reorderable = true;
    element.reorderOptions = {
      dragHandle: 'item',
      dragSelection: values.dragSelection !== 'off',
      preserveOrder: values.preserve !== 'off',
      dragPreview: values.preview === 'count-only' ? 'count-only' : 'stack',
      dragPreviewTemplate:
        values.preview === 'custom'
          ? (context) => `${context.count} emails`
          : undefined,
    };
    element.addEventListener('war-item-reorder', (event) => {
      const { keys, toIndex } = (event as CustomEvent).detail;
      log(`moved ${String(keys ?? '')} to ${toIndex}`);
    });
    element.data = Array.from({ length: 30 }, (_, id) => ({
      id,
      name: `Message ${id + 1}`,
    }));
  },
});
