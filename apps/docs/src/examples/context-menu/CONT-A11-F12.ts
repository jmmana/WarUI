import { createContextMenuController } from '@warlockcode/warui';
import { warContextMenuExample } from '../../lib/context-menu-example.js';

export default warContextMenuExample(
  'CONT-A11-F12',
  'Headless state, submenu and ARIA engine',
  'The controller drives nested submenus with arrows and exposes ARIA props; destroy() drops every subscriber.',
  {
    attributes: [],
    setup: ({ menu, area, stage, el, button, log }) => {
      const ctl = createContextMenuController({
        items: [
          {
            id: 'file',
            label: 'File',
            children: [
              { id: 'new', label: 'New' },
              { id: 'open', label: 'Open' },
            ],
          },
          { id: 'quit', label: 'Quit' },
        ],
        onSelect: (item) => log(`selected ${item.id}`),
      });
      ctl.subscribe((s) =>
        log(
          `open=${s.open} path=${s.path.join('/') || '-'} active=${s.activeIndex} items=${s.items.map((i) => i.id).join(',')}`,
        ),
      );
      button('openAt(10, 10)', () => ctl.openAt(10, 10));
      for (const key of [
        'ArrowRight',
        'ArrowDown',
        'ArrowLeft',
        'Enter',
        'Escape',
      ])
        button(key, () => ctl.handleKey(key));
      button('getItemProps(0)', () => log(JSON.stringify(ctl.getItemProps(0))));
      button('destroy()', () => ctl.destroy());
      void menu;
      void area;
    },
    code: "const ctl = createContextMenuController({ items });\\nctl.handleKey('ArrowRight'); // opens the submenu\\nctl.getMenuProps(); ctl.getItemProps(0);\\nctl.destroy();",
  },
);
