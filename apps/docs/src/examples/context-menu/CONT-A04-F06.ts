import { warContextMenuExample } from '../../lib/context-menu-example.js';

export default warContextMenuExample(
  'CONT-A04-F06',
  'Select event payload',
  'Id, value and the path are reported.',
  {
    setup: ({ menu, log }) => {
      menu.addEventListener('war-select', (event) => {
        const { id, value, path } = (
          event as CustomEvent<{ id: string; value: string; path: string[] }>
        ).detail;
        log(`id=${id} value=${value} path=${path.join('/')}`);
      });
    },
    code: "menu.addEventListener('war-select', (event) => {\n  const { id, value, path } = (event as CustomEvent<{ id: string; value: string; path: string[] }>).detail;\n  log(`id=${id} value=${value} path=${path.join('/')}`);\n});",
  },
);
