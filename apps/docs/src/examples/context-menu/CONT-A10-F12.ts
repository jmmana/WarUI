import { createContextMenuController } from '@warlockcode/warui';
import { warContextMenuExample } from '../../lib/context-menu-example.js';

export default warContextMenuExample(
  'CONT-A10-F12',
  'Headless controller for custom renderers',
  'createContextMenuController manages state, keys and ARIA props; any markup can render it.',
  {
    attributes: [],
    setup: ({ menu, area, stage, el, button, log }) => {
      const ctl = createContextMenuController({
        items: [
          { id: 'a', label: 'Alpha' },
          { id: 'b', label: 'Beta', disabled: true },
          { id: 'c', label: 'Gamma' },
        ],
        onSelect: (item) => log(`selected ${item.id}`),
      });
      const custom = el('div');
      stage.append(custom);
      const draw = () => {
        const s = ctl.getState();
        custom.replaceChildren();
        if (!s.open) return;
        const list = el('ul', '', {});
        const props = ctl.getMenuProps();
        list.setAttribute('role', props.role);
        s.items.forEach((item, i) => {
          const li = el('li', item.label);
          const p = ctl.getItemProps(i);
          li.setAttribute('role', p.role);
          li.id = p.id;
          if (p['aria-disabled']) li.setAttribute('aria-disabled', 'true');
          li.style.fontWeight = i === s.activeIndex ? '700' : '400';
          list.append(li);
        });
        custom.append(list);
        log(`open=${s.open} x=${s.x} y=${s.y} active=${s.activeIndex}`);
      };
      ctl.subscribe(draw);
      button('openAt(40, 60)', () => ctl.openAt(40, 60));
      for (const key of ['ArrowDown', 'ArrowUp', 'Enter', 'Escape'])
        button(key, () => ctl.handleKey(key));
      button('destroy()', () => {
        ctl.destroy();
        log('destroyed: no more updates');
      });
      void menu;
      void area;
    },
    code: "const ctl = createContextMenuController({ items, onSelect });\\nctl.subscribe(render);\\nctl.openAt(40, 60);\\nctl.handleKey('ArrowDown');\\nctl.getItemProps(0); // role, tabIndex, aria-*\\nctl.destroy();",
  },
);
