import { createGrid, validateQuery } from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { mountGridDemo } from './_demo/index.js';

const source = `const result = validateQuery(text, { validationMode: 'collect-all' });
for (const issue of result.issues) console.log(issue.code, issue.path, issue.message);`;

const sample = JSON.stringify(
  {
    v: 2,
    sort: [{ columnId: 'name', direction: 'up' }],
    filter: { columnId: 'name', text: 5 },
    page: { mode: 'offset', offset: 3, limit: 2 },
  },
  null,
  2,
);

export default {
  featureId: 'GRID-A05-F10',
  title: 'Schema validation with structured error report',
  description:
    'Validate a hand-written query AST and list every problem with a code and JSON Pointer path.',
  expectedBehavior:
    'Collect-all lists all four issues. Fail-fast lists only the first. Selecting an issue highlights its range in the text.',
  controls: [],
  api: [
    {
      kind: 'Function',
      name: 'validateQuery',
      description: 'Validates an AST and returns every issue.',
    },
    {
      kind: 'Property',
      name: 'validationMode',
      type: "'collect-all' | 'fail-fast'",
      description: 'Stops at the first issue when fail-fast.',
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
    const doc = target.ownerDocument;
    interface Issue {
      code: string;
      path: string;
      message: string;
    }
    const grid = createGrid<Issue>({
      batching: 'sync',
      rows: [],
      columns: [
        { id: 'code', field: 'code', header: 'Code', width: 200 },
        { id: 'path', field: 'path', header: 'Path', width: 200 },
        { id: 'message', field: 'message', header: 'Message', width: 380 },
      ],
      defaultColDef: { sortable: true },
      getRowId: (row) => `${row.code}${row.path}`,
    });
    const area = doc.createElement('textarea');
    area.rows = 12;
    area.cols = 60;
    area.value = sample;
    const label = doc.createElement('label');
    label.textContent = 'AST (JSON)';
    label.append(doc.createElement('br'), area);
    let mode: 'collect-all' | 'fail-fast' = 'collect-all';
    const select = (path: string, message: string) => {
      const key = path.split('/').pop() ?? '';
      const name = key.replace(/~1/g, '/').replace(/~0/g, '~');
      const at =
        /^\d+$/.test(name) || !name ? -1 : area.value.indexOf(`"${name}"`);
      area.focus();
      if (at >= 0) area.setSelectionRange(at, at + name.length + 2);
      else area.setSelectionRange(0, area.value.length);
      status.value = message;
    };
    const demo = mountGridDemo(target, {
      grid,
      label: 'Issues',
      height: 220,
      selection: 'single',
      editable: [],
      hideStatus: true,
      onRowActivate: (_id, row) => select(row.path, row.message),
    });
    demo.select(
      'Validation mode',
      [
        ['collect-all', 'Collect all'],
        ['fail-fast', 'Fail fast'],
      ],
      (value) => {
        mode = value === 'fail-fast' ? 'fail-fast' : 'collect-all';
        run();
      },
    );
    demo.button('Validate', () => run());
    demo.box('AST').append(label);
    const status = demo.output('Validation status', '', 'Status');
    const run = () => {
      const result = validateQuery(area.value, { validationMode: mode });
      status.value = result.ok
        ? 'Valid'
        : `${result.issues.length} issue${result.issues.length === 1 ? '' : 's'}`;
      grid.setRows(
        result.issues.map((issue) => ({
          code: issue.code,
          path: issue.path || '(root)',
          message: issue.message,
        })),
      );
      demo.refresh();
    };
    run();
  },
} satisfies Example;
