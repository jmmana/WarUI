import type { Example } from '../../lib/examples.js';
import { mountColumnDemo, layoutColumns } from './_demo/column-demo.js';

const source =
  "const c = mountColumnDemo(target, { columns: layoutColumns({ id: { lockVisible: true, lockPinned: true } }) });\nconst open = (id: string) =>\n  c.menu(`${c.layout.get(id).header} menu`, c.layout.menuItems(id).map((item) => ({\n    label: item.label,\n    disabled: item.disabled,\n    run: () => {\n      if (item.id === 'pinLeft') c.layout.pin(id, 'left', 'menu');\n      if (item.id === 'pinRight') c.layout.pin(id, 'right', 'menu');\n      if (item.id === 'unpin') c.layout.pin(id, null, 'menu');\n      if (item.id === 'autosize') c.layout.autosize([id], c.textWidth);\n      if (item.id === 'autosizeAll') c.layout.autosize(c.layout.visible().map((x) => x.id), c.textWidth);\n      if (item.id === 'hide') c.layout.setVisible([id], false, 'menu');\n      if (item.id === 'reset') c.layout.reset();\n      if (item.id === 'choose') c.layout.setVisible(c.layout.all().map((x) => x.id), true, 'menu');\n    },\n  })));\nc.gridEl.addEventListener('contextmenu', (event) => {\n  const id = c.header(event);\n  if (!id) return;\n  event.preventDefault();\n  open(id);\n});\nconst column = c.picker('Column');\nc.demo.button('Open header menu', () => open(column.value));";

export default {
  featureId: 'GRID-A08-F18',
  title: 'Header Context Menu',
  description:
    'Each header has a built-in menu, opened by a menu button, right-click or keyboard. It offers common actions: pin left or right, autosize, hide, reset and open the chooser. All column management becomes discoverable from one place.',
  expectedBehavior:
    "The menu opens next to the header with the items Pin (submenu), Autosize this column, Autosize all, Hide column, Choose columns and Reset columns. Disabled items reflect the column's locks. Selecting an item performs the action and closes the menu.",
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Option',
      name: 'gridOptions.headerMenu',
      description: 'Specified surface; shown here with the headless kit.',
    },
    {
      kind: 'Option',
      name: 'columnDef.suppressHeaderMenu',
      description: 'Specified surface; shown here with the headless kit.',
    },
    {
      kind: 'Option',
      name: 'api.openHeaderMenu(columnId)',
      description: 'Specified surface; shown here with the headless kit.',
    },
  ],
  sources: {
    html: source,
    react: source,
    angular: source,
    vue: source,
    blazor: '// JavaScript interop module\n' + source,
  },
  render(target) {
    const c = mountColumnDemo(target, {
      columns: layoutColumns({ id: { lockVisible: true, lockPinned: true } }),
    });
    const open = (id: string) =>
      c.menu(
        `${c.layout.get(id).header} menu`,
        c.layout.menuItems(id).map((item) => ({
          label: item.label,
          disabled: item.disabled,
          run: () => {
            if (item.id === 'pinLeft') c.layout.pin(id, 'left', 'menu');
            if (item.id === 'pinRight') c.layout.pin(id, 'right', 'menu');
            if (item.id === 'unpin') c.layout.pin(id, null, 'menu');
            if (item.id === 'autosize') c.layout.autosize([id], c.textWidth);
            if (item.id === 'autosizeAll')
              c.layout.autosize(
                c.layout.visible().map((x) => x.id),
                c.textWidth,
              );
            if (item.id === 'hide') c.layout.setVisible([id], false, 'menu');
            if (item.id === 'reset') c.layout.reset();
            if (item.id === 'choose')
              c.layout.setVisible(
                c.layout.all().map((x) => x.id),
                true,
                'menu',
              );
          },
        })),
      );
    c.gridEl.addEventListener('contextmenu', (event) => {
      const id = c.header(event);
      if (!id) return;
      event.preventDefault();
      open(id);
    });
    const column = c.picker('Column');
    c.demo.button('Open header menu', () => open(column.value));
  },
} satisfies Example;
