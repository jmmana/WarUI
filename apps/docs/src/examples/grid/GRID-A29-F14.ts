import {
  createServerRowRequest,
  describeFilterAstResponse,
  validateFilterAst,
  type FilterAstNode,
} from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';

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
  controls: [
    {
      name: 'role',
      label: 'User role',
      type: 'select',
      default: 'viewer',
      options: [
        { label: 'Viewer', value: 'viewer' },
        { label: 'Manager', value: 'manager' },
      ],
    },
    { name: 'tamper', label: 'Tamper request', type: 'checkbox', default: false },
    {
      name: 'allowlist',
      label: 'Field allowlist (field:op|op, comma separated)',
      type: 'text',
      default: '',
    },
  ],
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
  render(host, values) {
    const doc = host.ownerDocument;
    const role = String(values.role);
    const allowlist = parseAllowlist(
      String(values.allowlist).trim() || defaults[role] || defaults.viewer!,
    );
    const filterModel: FilterAstNode = {
      type: 'group',
      op: 'and',
      children: [
        { type: 'condition', field: 'age', operator: 'gt', value: 30 },
        ...(values.tamper === true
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
    const request = createServerRowRequest({
      filterModel,
      sortModel: [{ field: 'name', direction: 'asc' }],
    });

    // In-browser mock server: it never trusts the client and validates again.
    const validation = validateFilterAst(request, {
      fieldAllowlist: allowlist,
    });
    const status = validation.ok ? 200 : 403;
    const body = validation.ok
      ? { rows: data.filter((r) => r.age > 30).map(({ name, age }) => ({ name, age })) }
      : { issues: validation.issues };

    const details = doc.createElement('details');
    const summary = doc.createElement('summary');
    summary.textContent = 'Request inspector';
    const pre = doc.createElement('pre');
    pre.textContent = JSON.stringify(request, null, 2);
    details.append(summary, pre);

    const responseHead = doc.createElement('h3');
    responseHead.textContent = 'Server response';
    const response = doc.createElement('pre');
    response.setAttribute('aria-label', 'Server response viewer');
    response.tabIndex = 0;
    response.textContent = `${status}\n${JSON.stringify(body, null, 2)}`;

    const alert = doc.createElement('p');
    alert.setAttribute('role', 'alert');
    const note = describeFilterAstResponse(status);
    const first = validation.issues[0];
    alert.textContent =
      status === 200
        ? ''
        : `${note.message}${first ? ` ${first.message}` : ''}`;

    const table = doc.createElement('table');
    const caption = doc.createElement('caption');
    caption.textContent = 'People';
    table.append(caption);
    if (status === 200) {
      const rows = (body as { rows: { name: string; age: number }[] }).rows;
      const head = doc.createElement('tr');
      for (const h of ['Name', 'Age']) {
        const th = doc.createElement('th');
        th.scope = 'col';
        th.textContent = h;
        head.append(th);
      }
      table.append(head);
      for (const r of rows) {
        const tr = doc.createElement('tr');
        for (const v of [r.name, String(r.age)]) {
          const td = doc.createElement('td');
          td.textContent = v;
          tr.append(td);
        }
        table.append(tr);
      }
    }
    host.append(details, alert, table, responseHead, response);
  },
} satisfies Example;
