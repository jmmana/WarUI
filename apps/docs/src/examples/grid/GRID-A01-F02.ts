import { createGrid, type ColumnDef } from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { createPeople, mountGridDemo, type Person } from './_demo/index.js';

const people = createPeople();
const columns: readonly ColumnDef<Person>[] = [
  { id: 'Id', field: 'id', width: 72 },
  { id: 'Name', field: 'name', width: 170 },
  { id: 'Age', field: 'age', width: 92 },
  { id: 'Company', field: 'company', width: 160 },
  { id: 'Registered', field: 'registered', width: 128 },
  { id: 'Email', field: 'email', width: 260 },
];
const source = `import { createGrid, type ColumnDef } from '@warlockcode/warui-core';

type Order = { id: string; price: number };
const columns: ColumnDef<Order>[] = [
  { id: 'order', field: 'id' },
  { id: 'display-price', field: 'price', valueGetter: row => row.price.toFixed(2) },
];
const grid = createGrid({ rows: [{ id: 'W-100', price: 4 }], columns, strict: true });
`;

export default {
  featureId: 'GRID-A01-F02',
  title: 'Typed grid column definitions',
  description:
    'Edit column definitions. A valueGetter takes precedence over field lookup in TypeScript.',
  expectedBehavior:
    'A valid configuration rebuilds the grid with the new columns. Invalid changes show a path and keep the last valid grid.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Type',
      name: 'GridOptions<TRow>',
      description:
        'Accepts typed rows, column definitions and a strict validation flag.',
    },
    {
      kind: 'Type',
      name: 'ColumnDef<TRow>',
      description: 'Requires a unique id and accepts a field or a valueGetter.',
    },
    {
      kind: 'Field',
      name: 'field',
      description: 'Reads a top-level field when no getter is supplied.',
      type: 'Extract<keyof TRow, string>',
    },
    {
      kind: 'Field',
      name: 'valueGetter',
      description: 'Overrides field lookup and can compute a nested value.',
      type: '(row: TRow) => unknown',
    },
    {
      kind: 'Method',
      name: 'getColumns',
      description: 'Returns immutable column definitions.',
      type: '() => readonly ColumnDef<TRow>[]',
    },
    {
      kind: 'Error',
      name: 'GridConfigError',
      description: 'Includes a path for an invalid configuration.',
    },
  ],
  sources: {
    html: [
      {
        name: 'index.html',
        lang: 'html',
        code: `<link rel="stylesheet" href="styles.css" />
<div id="app"></div>
<script type="module" src="main.ts"></script>
`,
      },
      { name: 'main.ts', lang: 'ts', code: source },
      {
        name: 'styles.css',
        lang: 'css',
        code: '#app {\n  block-size: 20rem;\n}\n',
      },
    ],
    react: source,
    angular: source,
    vue: source,
    blazor: '// JavaScript module for Blazor interop\n' + source,
  },
  render(target) {
    const doc = target.ownerDocument;
    const build = (
      definitions: readonly ColumnDef<Person>[],
      warnings: string[],
    ) =>
      createGrid<Person>({
        rows: people,
        columns: definitions,
        strict: strict.checked,
        batching: 'sync',
        getRowId: (row) => String(row.id),
        defaultColDef: { sortable: true },
        onWarning: (message) => warnings.push(message),
      });
    const strict = doc.createElement('input');
    strict.type = 'checkbox';
    strict.checked = true;
    const demo = mountGridDemo<Person>(target, {
      grid: build(columns, []),
      editable: ['Name', 'Age', 'Company', 'Email'],
    });
    const editor = doc.createElement('textarea');
    editor.value = JSON.stringify(columns, null, 2);
    editor.rows = 9;
    editor.dir = 'ltr';
    editor.id = 'grid-a01-f02-columns';
    editor.setAttribute('aria-describedby', 'column-error');
    const label = doc.createElement('label');
    label.htmlFor = editor.id;
    label.textContent = 'Column definitions (JSON)';
    const error = doc.createElement('p');
    error.id = 'column-error';
    error.setAttribute('role', 'alert');
    const box = demo.box('Column definitions');
    const mode = doc.createElement('label');
    mode.append(strict, ' Strict validation');
    box.append(label, editor, mode, error);

    const apply = () => {
      const warnings: string[] = [];
      try {
        const definitions = JSON.parse(
          editor.value,
        ) as readonly ColumnDef<Person>[];
        const next = build(definitions, warnings);
        const previous = demo.grid;
        demo.setGrid(next);
        previous.dispose();
        error.textContent = warnings.join(' ');
        editor.removeAttribute('aria-invalid');
      } catch (problem) {
        error.textContent =
          problem instanceof Error
            ? `${problem.name}: ${problem.message}`
            : String(problem);
        editor.setAttribute('aria-invalid', 'true');
      }
    };
    box.append(demo.button('Apply', apply, { primary: true }));
  },
} satisfies Example;
