import { dataviewExample } from '../../lib/data-view-example.js';
import { choice } from '../../lib/element-example.js';

export default dataviewExample({
  id: 'DATA-A08-F19',
  title: 'Drag to external drop zones',
  expected:
    'While dragging, registered zones highlight. Dropping on Archive emits external-drop with the zone id; Trash runs the delete flow. Context menu offers Move to Archive for keyboards.',
  controls: [
    choice('format', 'Data formats', 'text/plain', [
      'text/plain',
      'application/json',
      'text/uri-list',
    ]),
    choice('archive', 'Register Archive zone', 'on', ['on', 'off']),
  ],
  attributes: () => [['layout', 'list']],
  setup(element, values, log) {
    element.fieldMap = { title: 'name' };
    element.keyField = 'id';
    const zone = (label: string): HTMLElement => {
      const el = document.createElement('div');
      el.textContent = label;
      element.after(el);
      return el;
    };
    element.reorderable = true;
    element.reorderOptions = {
      dragHandle: 'item',
      dragDataFormats: [values.format ?? 'text/plain'],
      nativeDrag: true,
      externalDropTargets: [
        {
          id: 'trash',
          label: 'Trash',
          element: zone('Trash'),
          deleteItems: true,
        },
        ...(values.archive === 'off'
          ? []
          : [{ id: 'archive', label: 'Archive', element: zone('Archive') }]),
      ],
    };
    element.editing = { editableFields: ['name'], confirmDelete: true };
    element.addEventListener('war-external-drop', (event) =>
      log(`dropped on ${String((event as CustomEvent).detail.zone)}`),
    );
    element.data = Array.from({ length: 6 }, (_, id) => ({
      id,
      name: `Contact ${id + 1}`,
    }));
  },
});
