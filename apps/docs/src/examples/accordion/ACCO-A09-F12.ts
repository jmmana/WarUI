import { accordionExample } from '../../lib/accordion-example.js';
import { check } from '../../lib/element-example.js';

export default accordionExample({
  id: 'ACCO-A09-F12',
  title: 'Keyboard and assistive reordering',
  expected:
    'Space or Enter on a handle grabs the item, arrows move it, Space or Enter drops it and Escape restores it. Each move is announced as "Module 5, position 3 of 8".',
  controls: [
    check('keyboard', 'keyboardReorder', true),
    check('custom', 'Custom announcement templates'),
  ],
  markup: () => '',
  setup(accordion, values, log, button) {
    accordion.items = Array.from({ length: 8 }, (_, i) => ({
      value: `m${i + 1}`,
      header: `Module ${i + 1}`,
      content: 'Lesson plan',
    }));
    accordion.reorderable = true;
    accordion.keyboardReorder = Boolean(values.keyboard);
    if (values.custom)
      accordion.reorderAnnouncements = {
        move: 'Now {title}: {position}/{total}',
      };
    accordion.addEventListener('war-item-reorder', (event) =>
      log(JSON.stringify((event as CustomEvent).detail)),
    );
    button('Move first to last', () => {
      const first = accordion.order[0];
      if (first) accordion.moveItem(first, 7);
    });
    button('Move to index 3', () => {
      const first = accordion.order[0];
      if (first) accordion.moveItem(first, 3);
    });
  },
});
