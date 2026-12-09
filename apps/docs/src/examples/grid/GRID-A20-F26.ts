import {
  createExportMenu,
  getExportAdapters,
  type ExportMenu,
} from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { createPeopleGrid, mountGridDemo } from './_demo/index.js';

const source = `const menu = createExportMenu(grid, {
  formats: ['csv', 'json'],
  showScope: true,
  showImport: true,
  showPrint: true,
  output: 'blob',
});
toolbar.append(menu.element);`;

export default {
  featureId: 'GRID-A20-F26',
  title: 'Export and import toolbar menu',
  description:
    'A keyboard-accessible menu button built from the export adapter registry, with scope choices, Import and Print.',
  expectedBehavior:
    'The menu updates live. Choosing an entry runs the export, import or print. The scope group disables Selected when nothing is selected.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Function',
      name: 'createExportMenu',
      type: '(grid, options?) => ExportMenu',
      description: 'Returns { element, open, close, update, destroy }.',
    },
    {
      kind: 'Property',
      name: 'formats',
      type: 'string[]',
      description: 'Adapter ids to show, in order.',
    },
    {
      kind: 'Property',
      name: 'showScope',
      type: 'boolean',
      description: 'Scope menuitemradio group.',
    },
    {
      kind: 'Property',
      name: 'showImport',
      type: 'boolean',
      description: 'Import entry.',
    },
    {
      kind: 'Property',
      name: 'showPrint',
      type: 'boolean',
      description: 'Print entry.',
    },
    {
      kind: 'Property',
      name: 'renderItem',
      type: '(item, element) => void',
      description: 'Customizes each entry.',
    },
  ],
  sources: {
    html: source,
    react: source,
    angular: source,
    vue: source,
    blazor: source,
  },
  render(target) {
    const grid = createPeopleGrid(500);
    const demo = mountGridDemo(target, { grid });
    const result = demo.output('Menu result', 'Nothing chosen yet', 'Menu');
    const enabled = new Set(getExportAdapters().map((a) => a.id));
    const state = { showScope: true, showImport: true, showPrint: true };
    const formats = () =>
      getExportAdapters()
        .map((a) => a.id)
        .filter((id) => enabled.has(id));
    const menu: ExportMenu = createExportMenu(
      grid,
      {
        ...state,
        formats: formats(),
        output: 'string',
        onEvent(event) {
          if (event.type === 'export')
            result.textContent = `Exported ${event.rowCount} rows as ${event.format} (${event.scope}): ${event.fileName}`;
          else if (event.type === 'import')
            result.textContent = `Imported ${event.rows} rows from ${event.fileName}`;
          else if (event.type === 'print')
            result.textContent = `Printed scope ${event.scope}`;
          else result.textContent = `Error: ${String(event.error)}`;
        },
      },
      target.ownerDocument,
    );
    demo.toolbar.append(menu.element);
    for (const adapter of getExportAdapters())
      demo.toggle(`Format ${adapter.label}`, true, (on) => {
        if (on) enabled.add(adapter.id);
        else enabled.delete(adapter.id);
        menu.update({ formats: formats() });
      });
    demo.toggle('Show scope submenu', true, (on) =>
      menu.update({ showScope: on }),
    );
    demo.toggle('Show import', true, (on) => menu.update({ showImport: on }));
    demo.toggle('Show print', true, (on) => menu.update({ showPrint: on }));
    return () => {
      menu.destroy();
      demo.destroy();
      grid.dispose();
    };
  },
} satisfies Example;
