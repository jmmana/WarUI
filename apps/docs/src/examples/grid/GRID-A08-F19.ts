import type { Example } from '../../lib/examples.js';
import { mountColumnDemo } from './_demo/column-demo.js';

const source =
  "const c = mountColumnDemo(target);\nconst column = c.picker('Column');\nconst result = c.demo.output('Custom action result', '', 'Menu');\nlet custom = true;\nc.demo.toggle('Custom items', true, (on) => (custom = on));\nc.demo.button('Open header menu', () => {\n  const id = column.value;\n  const defaults = c.layout.menuItems(id).filter((i) => i.id === 'hide').map((i) => ({\n    label: i.label,\n    disabled: i.disabled,\n    run: () => c.layout.setVisible([id], false, 'menu'),\n  }));\n  const extra = {\n    label: 'Count distinct values',\n    run: () => (result.textContent = `${new Set(c.rows.map((r) => r[id as 'name'])).size} distinct ${id}`),\n  };\n  c.menu('Header menu', custom ? [extra, ...defaults] : defaults);\n});";

export default {
  featureId: 'GRID-A08-F19',
  title: 'Customizable Header Menu Items',
  description:
    "Applications can add, remove, reorder or replace header menu items with a callback that receives the column context. Domain actions such as 'Copy column' or 'Show statistics' can then live alongside the built-in actions.",
  expectedBehavior:
    'The callback runs on each menu open with the column and the default items. The returned list is rendered exactly as returned. Custom actions receive the column and grid API.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Option',
      name: 'gridOptions.getHeaderMenuItems(params)',
      description: 'Specified surface; shown here with the headless kit.',
    },
    {
      kind: 'Option',
      name: 'params.defaultItems',
      description: 'Specified surface; shown here with the headless kit.',
    },
    {
      kind: 'Option',
      name: 'menuItem.id',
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
    const c = mountColumnDemo(target);
    const column = c.picker('Column');
    const result = c.demo.output('Custom action result', '', 'Menu');
    let custom = true;
    c.demo.toggle('Custom items', true, (on) => (custom = on));
    c.demo.button('Open header menu', () => {
      const id = column.value;
      const defaults = c.layout
        .menuItems(id)
        .filter((i) => i.id === 'hide')
        .map((i) => ({
          label: i.label,
          disabled: i.disabled,
          run: () => c.layout.setVisible([id], false, 'menu'),
        }));
      const extra = {
        label: 'Count distinct values',
        run: () =>
          (result.textContent = `${new Set(c.rows.map((r) => r[id as 'name'])).size} distinct ${id}`),
      };
      c.menu('Header menu', custom ? [extra, ...defaults] : defaults);
    });
  },
} satisfies Example;
