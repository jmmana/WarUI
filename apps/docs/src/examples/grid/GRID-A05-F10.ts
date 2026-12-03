import { validateQuery } from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';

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
  controls: [
    {
      name: 'validationMode',
      label: 'Validation mode',
      type: 'select',
      default: 'collect-all',
      options: [
        { value: 'collect-all', label: 'Collect all' },
        { value: 'fail-fast', label: 'Fail fast' },
      ],
    },
  ],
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
  render(target, values) {
    const doc = target.ownerDocument;
    const mode =
      values.validationMode === 'fail-fast' ? 'fail-fast' : 'collect-all';
    const label = doc.createElement('label');
    label.textContent = 'AST (JSON)';
    const area = doc.createElement('textarea');
    area.rows = 12;
    area.cols = 60;
    area.value = sample;
    label.append(doc.createElement('br'), area);
    const status = doc.createElement('p');
    status.setAttribute('role', 'status');
    const table = doc.createElement('table');
    table.setAttribute('aria-label', 'Issues');
    const head = table.createTHead().insertRow();
    for (const text of ['Code', 'Path', 'Message']) {
      const th = doc.createElement('th');
      th.scope = 'col';
      th.textContent = text;
      head.append(th);
    }
    const body = table.createTBody();
    const select = (path: string, message: string) => {
      const key = path.split('/').pop() ?? '';
      const name = key.replace(/~1/g, '/').replace(/~0/g, '~');
      const at =
        /^\d+$/.test(name) || !name ? -1 : area.value.indexOf(`"${name}"`);
      area.focus();
      if (at >= 0) area.setSelectionRange(at, at + name.length + 2);
      else area.setSelectionRange(0, area.value.length);
      status.textContent = message;
    };
    const run = () => {
      const result = validateQuery(area.value, { validationMode: mode });
      body.replaceChildren();
      status.textContent = result.ok
        ? 'Valid'
        : `${result.issues.length} issue${result.issues.length === 1 ? '' : 's'}`;
      for (const issue of result.issues) {
        const row = body.insertRow();
        row.insertCell().textContent = issue.code;
        const button = doc.createElement('button');
        button.type = 'button';
        button.textContent = issue.path || '(root)';
        button.addEventListener('click', () =>
          select(issue.path, issue.message),
        );
        row.insertCell().append(button);
        row.insertCell().textContent = issue.message;
      }
    };
    const validate = doc.createElement('button');
    validate.type = 'button';
    validate.textContent = 'Validate';
    validate.addEventListener('click', run);
    target.append(label, validate, status, table);
    run();
  },
} satisfies Example;
