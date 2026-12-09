import { warContextMenuExample } from '../../lib/context-menu-example.js';

export default warContextMenuExample(
  'CONT-A10-F04',
  'Vue 3 component',
  'Emitted events and bound items stay in sync without update loops.',
  {
    attributes: [],
    setup: ({ menu, area, stage, el, button, log }) => {
      const out = el('output', 'emitted: 0');
      stage.append(out);
      let emitted = 0;
      menu.addEventListener('war-select', () => {
        emitted += 1;
        out.textContent = `emitted: ${emitted}`;
      });
      button('items = shorter list', () => {
        menu.items = menu.items!.slice(0, 2);
        log(`items: ${menu.items.map((i) => i.id).join(', ')}`);
      });
      button(
        'open and choose Cut',
        () => void menu.openAt(100, 200).then(() => menu.activateItem('cut')),
      );
    },
    code: "menu.addEventListener('war-select', (e) => emit('select', e.detail.id));\\nwatch(() => props.items, (items) => (menu.items = items));",
  },
);
