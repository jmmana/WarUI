import {
  createGrid,
  createServerRowRequest,
  describeFilterAstResponse,
  validateFilterAst,
  type FilterAstNode,
} from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { mountGridDemo } from './_demo/index.js';

interface Person {
  name: string;
  age: number;
}

const source = `const request = createServerRowRequest({ filterModel, sortModel });
const result = validateFilterAst(request, { fieldAllowlist });
if (!result.ok) return { status: 403, body: result.issues };`;

const data = [
  { name: 'Ana', age: 31, salary: 5200 },
  { name: 'Luis', age: 45, salary: 7400 },
  { name: 'Marta', age: 38, salary: 6100 },
];
const defaults: Record<string, string> = {
  viewer: 'name:eq|contains,age:gt|lt|eq',
  manager: 'name:eq|contains,age:gt|lt|eq,salary:gt|lt|eq',
};

function parseAllowlist(text: string): Record<string, string[]> {
  const out: Record<string, string[]> = Object.create(null) as Record<
    string,
    string[]
  >;
  for (const part of text.split(',')) {
    const [field, ops = ''] = part.trim().split(':');
    if (field) out[field] = ops.split('|').filter(Boolean);
  }
  return out;
}

export default {
  featureId: 'GRID-A29-F14',
  title: 'Filter and query AST validation',
  description:
    'A mock server re-validates a typed, versioned filter AST against a per-role field allowlist.',
  expectedBehavior:
    'The inspector shows the JSON request. A tampered request is rejected with 403 and an alert; the manager role may filter on salary.',
  controls: [],
  api: [
    { kind: 'Method', name: 'validateFilterAst' },
    { kind: 'Method', name: 'createServerRowRequest' },
    { kind: 'Property', name: 'filterAstSchemaVersion' },
    { kind: 'Property', name: 'fieldAllowlist' },
    { kind: 'Property', name: 'request.filterModel' },
    { kind: 'Property', name: 'request.sortModel' },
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
    let role = 'viewer';
    let tamper = false;
    let allowText = '';

    const grid = createGrid<Person>({
      batching: 'sync',
      getRowId: (row) => row.name,
      defaultColDef: { sortable: true },
      rows: [],
      columns: [
        { id: 'name', field: 'name', header: 'Name' },
        { id: 'age', field: 'age', header: 'Age' },
      ],
    });
    const demo = mountGridDemo<Person>(target, {
      grid,
      label: 'People',
      height: 220,
      selection: 'single',
      editable: [],
      hideStatus: true,
      emptyText: 'No rows: the request was rejected.',
    });

    const details = doc.createElement('details');
    const summary = doc.createElement('summary');
    summary.textContent = 'Request inspector';
    const request = doc.createElement('pre');
    request.tabIndex = 0;
    details.append(summary, request);
    demo.box('Request').append(details);
    const alert = doc.createElement('p');
    alert.setAttribute('role', 'alert');
    demo.box('Validation').append(alert);
    const response = demo.code('Server response');
    response.setAttribute('aria-label', 'Server response viewer');

    const apply = () => {
      const allowlist = parseAllowlist(
        allowText.trim() || defaults[role] || defaults.viewer!,
      );
      const filterModel: FilterAstNode = {
        type: 'group',
        op: 'and',
        children: [
          { type: 'condition', field: 'age', operator: 'gt', value: 30 },
          ...(tamper
            ? [
                {
                  type: 'condition',
                  field: 'salary',
                  operator: 'gt',
                  value: 6000,
                } as FilterAstNode,
              ]
            : []),
        ],
      };
      const built = createServerRowRequest({
        filterModel,
        sortModel: [{ field: 'name', direction: 'asc' }],
      });
      request.textContent = JSON.stringify(built, null, 2);

      // In-browser mock server: it never trusts the client and validates again.
      const validation = validateFilterAst(built, {
        fieldAllowlist: allowlist,
      });
      const status = validation.ok ? 200 : 403;
      const rows = validation.ok
        ? data.filter((r) => r.age > 30).map(({ name, age }) => ({ name, age }))
        : [];
      const body = validation.ok ? { rows } : { issues: validation.issues };
      response.textContent = `${status}\n${JSON.stringify(body, null, 2)}`;
      const note = describeFilterAstResponse(status);
      const first = validation.issues[0];
      alert.textContent =
        status === 200
          ? ''
          : `${note.message}${first ? ` ${first.message}` : ''}`;
      grid.setRows(rows);
      demo.refresh();
    };
    demo.select(
      'User role',
      [
        ['viewer', 'Viewer'],
        ['manager', 'Manager'],
      ],
      (value) => {
        role = value;
        apply();
      },
      role,
    );
    demo.toggle('Tamper request', false, (on) => {
      tamper = on;
      apply();
    });
    demo.input(
      'Field allowlist (field:op|op, comma separated)',
      {},
      (value) => {
        allowText = value;
        apply();
      },
    );
    apply();
  },
} satisfies Example;
