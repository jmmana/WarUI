import type { Example } from '../../lib/examples.js';
import { createColumnSet, validateColumns } from '@warlockcode/warui-core';
import { createPeopleGrid, mountGridDemo } from './_demo/index.js';

const source =
  'import { createColumnSet, validateColumns } from \'@warlockcode/warui-core\';\nimport { createPeopleGrid, mountGridDemo } from \'./_demo/index.js\';\n\n    const columns = createColumnSet({\n      columns: [\n        { id: \'name\', field: \'name\', header: \'Name\', sortable: true },\n        { id: \'age\', field: \'age\', header: \'Age\', sortable: true },\n        { id: \'company\', field: \'company\', header: \'Company\', sortable: true },\n      ],\n    });\n    const usable = () =>\n      columns.getColumns().map(({ resizable: _r, type: _t, ...c }) => c) as never;\n    const demo = mountGridDemo(target, { grid: createPeopleGrid(200, { columns: usable() }) });\n    const editor = document.createElement(\'textarea\');\n    editor.setAttribute(\'aria-label\', \'Column definitions\');\n    editor.rows = 6;\n    editor.style.width = \'100%\';\n    editor.value = \'[\\n {"id":"company","field":"company","header":"Employer","sortable":true},\\n {"id":"name","field":"name","header":"Name","sortable":true},\\n {"id":"email","field":"email","header":"Email","widht":220}\\n]\';\n    demo.panel.append(editor);\n    const problems = demo.code(\'Validator\');\n    demo.button(\'Apply definitions\', () => {\n      let next: { id: string }[];\n      try {\n        next = JSON.parse(editor.value) as { id: string }[];\n      } catch (error) {\n        problems.textContent = String(error);\n        return;\n      }\n      for (const column of demo.grid.getColumns())\n        columns.setState(column.id, { width: column.width ?? 150 });\n      const sort = demo.grid.getSortModel();\n      problems.textContent = validateColumns(next).map((p) => p.message).join(\'\\n\') || \'No problems\';\n      columns.setColumns(next);\n      const grid = createPeopleGrid(200, { columns: usable() });\n      grid.setSort(sort.filter((s) => next.some((c) => c.id === s.columnId)));\n      demo.setGrid(grid);\n    });';

export default {
  featureId: 'GRID-A07-F28',
  title: 'Runtime column definition updates and dev validation',
  description:
    'Columns can be replaced or patched at runtime via `setColumns` and `updateColumn`. Definitions are matched by id so that user state such as width, order, sort and pinning is preserved. A dev-mode validator reports unknown keys, conflicting options and a11y omissions with actionable messages, and the validator is stripped from production builds.',
  expectedBehavior:
    'Edit the column definitions as JSON and apply them: widths you dragged and the sort are kept by id, and typos are reported with a suggestion.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Option',
      name: 'setColumns',
      description: 'Specified surface; shown here with the headless kit.',
    },
    {
      kind: 'Option',
      name: 'updateColumn',
      description: 'Specified surface; shown here with the headless kit.',
    },
    {
      kind: 'Option',
      name: 'getColumns',
      description: 'Specified surface; shown here with the headless kit.',
    },
    {
      kind: 'Option',
      name: 'onColumnsChange',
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
        { id: 'name', field: 'name', header: 'Name', sortable: true },
        { id: 'age', field: 'age', header: 'Age', sortable: true },
        { id: 'company', field: 'company', header: 'Company', sortable: true },
      ],
    });
    const usable = () =>
      columns
        .getColumns()
        .map(({ resizable: _r, type: _t, ...c }) => c) as never;
    const demo = mountGridDemo(target, {
      grid: createPeopleGrid(200, { columns: usable() }),
    });
    const editor = document.createElement('textarea');
    editor.setAttribute('aria-label', 'Column definitions');
    editor.rows = 6;
    editor.style.width = '100%';
    editor.value =
      '[\n {"id":"company","field":"company","header":"Employer","sortable":true},\n {"id":"name","field":"name","header":"Name","sortable":true},\n {"id":"email","field":"email","header":"Email","widht":220}\n]';
    demo.panel.append(editor);
    const problems = demo.code('Validator');
    demo.button('Apply definitions', () => {
      let next: { id: string }[];
      try {
        next = JSON.parse(editor.value) as { id: string }[];
      } catch (error) {
        problems.textContent = String(error);
        return;
      }
      for (const column of demo.grid.getColumns())
        columns.setState(column.id, { width: column.width ?? 150 });
      const sort = demo.grid.getSortModel();
      problems.textContent =
        validateColumns(next)
          .map((p) => p.message)
          .join('\n') || 'No problems';
      columns.setColumns(next);
      const grid = createPeopleGrid(200, { columns: usable() });
      grid.setSort(sort.filter((s) => next.some((c) => c.id === s.columnId)));
      demo.setGrid(grid);
    });
  },
} satisfies Example;
