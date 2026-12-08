import type { Example } from '../../lib/examples.js';
import { createColumnSet } from '@warlockcode/warui-core';
import { createPeopleGrid, mountGridDemo } from './_demo/index.js';

const source =
  "import { createColumnSet } from '@warlockcode/warui-core';\nimport { createPeopleGrid, mountGridDemo } from './_demo/index.js';\n\n    const columns = createColumnSet({\n      columns: [\n        { id: 'name', field: 'name', header: 'Name' },\n        { id: 'company', field: 'company', header: 'Company' },\n        { id: 'email', field: 'email', header: 'Email', sortable: false },\n        { id: 'age', field: 'age', header: 'Age', type: 'number' },\n      ],\n      defaultColumn: { minWidth: 100, resizable: true, sortable: true, width: 180 },\n    });\n    const build = () =>\n      createPeopleGrid(200, { columns: columns.getColumns() as never });\n    const demo = mountGridDemo(target, { grid: build() });\n    const out = demo.code('Effective definition of Email');\n    const show = () =>\n      out.textContent = JSON.stringify(columns.getEffectiveColumnDef('email'), null, 2);\n    demo.button('Default width 220', () => {\n      for (const column of demo.grid.getColumns())\n        if (column.width !== columns.getEffectiveColumnDef(column.id)?.width)\n          columns.setState(column.id, { width: column.width ?? 180 });\n      columns.setDefaultColumn({ minWidth: 100, resizable: true, sortable: true, width: 220 });\n      const sort = demo.grid.getSortModel();\n      demo.setGrid(build());\n      demo.grid.setSort(sort);\n      show();\n    });\n    show();";

export default {
  featureId: 'GRID-A07-F02',
  title: 'Default column definition',
  description:
    '`defaultColumn` supplies shared settings such as width, sortable, resizable and formatter, which every column inherits. Per-column values override the defaults with a documented shallow-merge order. This removes repetitive configuration in wide grids.',
  expectedBehavior:
    'Every column inherits defaultColumn (minWidth 100, resizable, sortable); Email turns sorting off. The panel shows the effective definition, and changing the defaults keeps a width you dragged.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Option',
      name: 'defaultColumn',
      description: 'Specified surface; shown here with the headless kit.',
    },
    {
      kind: 'Option',
      name: 'columns',
      description: 'Specified surface; shown here with the headless kit.',
    },
    {
      kind: 'Option',
      name: 'resizable',
      description: 'Specified surface; shown here with the headless kit.',
    },
    {
      kind: 'Option',
      name: 'sortable',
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
    const columns = createColumnSet({
      columns: [
        { id: 'name', field: 'name', header: 'Name' },
        { id: 'company', field: 'company', header: 'Company' },
        { id: 'email', field: 'email', header: 'Email', sortable: false },
        { id: 'age', field: 'age', header: 'Age', type: 'number' },
      ],
      defaultColumn: {
        minWidth: 100,
        resizable: true,
        sortable: true,
        width: 180,
      },
    });
    const build = () =>
      createPeopleGrid(200, { columns: columns.getColumns() as never });
    const demo = mountGridDemo(target, { grid: build() });
    const out = demo.code('Effective definition of Email');
    const show = () =>
      (out.textContent = JSON.stringify(
        columns.getEffectiveColumnDef('email'),
        null,
        2,
      ));
    demo.button('Default width 220', () => {
      for (const column of demo.grid.getColumns())
        if (column.width !== columns.getEffectiveColumnDef(column.id)?.width)
          columns.setState(column.id, { width: column.width ?? 180 });
      columns.setDefaultColumn({
        minWidth: 100,
        resizable: true,
        sortable: true,
        width: 220,
      });
      const sort = demo.grid.getSortModel();
      demo.setGrid(build());
      demo.grid.setSort(sort);
      show();
    });
    show();
  },
} satisfies Example;
