import { accordionExample } from '../../lib/accordion-example.js';
import { check, choice } from '../../lib/element-example.js';

export default accordionExample({
  id: 'ACCO-A09-F11',
  title: 'Drag-and-drop reordering (pointer)',
  expected:
    'Dragging a header or grip lifts the item and shows a drop line. Releasing moves it and updates the order readout. If beforeReorder cancels, the order is unchanged.',
  controls: [
    check('reorderable', 'reorderable', true),
    choice('handle', 'dragHandle', 'handle', ['header', 'handle']),
    check('cancel', 'beforeReorder cancels moves to index 0'),
  ],
  markup: () => '',
  setup(accordion, values, log) {
    accordion.items = Array.from({ length: 8 }, (_, i) => ({
      value: `m${i + 1}`,
      header: `Module ${i + 1}`,
      content: 'Lesson plan',
    }));
    accordion.reorderable = Boolean(values.reorderable);
    accordion.dragHandle = values.handle === 'header' ? 'header' : 'handle';
    accordion.addEventListener('war-before-reorder', (event) => {
      if (
        values.cancel &&
        (event as CustomEvent<{ toIndex: number }>).detail.toIndex === 0
      )
        event.preventDefault();
    });
    accordion.addEventListener('war-item-reorder', (event) =>
      log(
        JSON.stringify(
          (event as CustomEvent<{ order: string[] }>).detail.order,
        ),
      ),
    );
  },
});
