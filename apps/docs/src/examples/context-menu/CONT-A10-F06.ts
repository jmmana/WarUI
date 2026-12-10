import { warContextMenuExample } from '../../lib/context-menu-example.js';

export default warContextMenuExample(
  'CONT-A10-F06',
  'Server-side rendering and hydration',
  'The server markup is plain and the client upgrade does not move the trigger area (layout shift 0).',
  {
    attributes: [],
    setup: ({ menu, area, stage, el, button, log }) => {
      const holder = el('div');
      holder.innerHTML =
        '<war-context-menu><div slot="trigger" style="padding:1.5rem;border:1px dashed">Server rendered area</div></war-context-menu>';
      stage.append(holder);
      const node = holder.firstElementChild as typeof menu;
      const area2 = node.firstElementChild as HTMLElement;
      const before = area2.getBoundingClientRect();
      void node.updateComplete.then(() => {
        const after = area2.getBoundingClientRect();
        log(
          `layout shift of the trigger area: ${Math.abs(after.top - before.top) + Math.abs(after.height - before.height)} px`,
        );
        node.items = menu.items;
      });
      void area;
    },
    code: '// server: <war-context-menu><div slot="trigger">...</div></war-context-menu>\\n// client: set items after upgrade; the slotted trigger keeps its box',
  },
);
