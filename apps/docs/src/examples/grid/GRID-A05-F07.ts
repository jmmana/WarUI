import {
  createGrid,
  createQuerySchema,
  validateQueryAst,
  type QuerySchemaField,
} from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { mountGridDemo } from './_demo/index.js';

const source = `const schema = createQuerySchema({
  fields: {
    name: { sortable: true, filterable: true },
    salary: { sortable: true, filterable: false }, // display only
  }, // 'ssn' is not declared
});
const result = validateQueryAst(ast, schema);
// FIELD_NOT_FILTERABLE at ast.filter.columnId, FIELD_UNKNOWN at ast.sort[0].columnId`;

const staff = [
  { name: 'Ada', salary: 120 },
  { name: 'Bo', salary: 95 },
];
const flags = ['sortable', 'filterable', 'groupable'] as const;

export default {
  featureId: 'GRID-A05-F07',
  title: 'Field allowlist',
  description:
    'Only fields declared in the query schema can appear in an AST, and each field is flagged separately for sortable, filterable and groupable use.',
  expectedBehavior:
    'The salary filter is disabled. A pasted AST that filters on salary or references ssn is rejected with FIELD_NOT_FILTERABLE and FIELD_UNKNOWN, each with a node path.',
  controls: [],
  api: [
    {
      kind: 'Function',
      name: 'createQuerySchema',
      description: 'Creates an immutable field allowlist.',
    },
    {
      kind: 'Function',
      name: 'validateQueryAst',
      description: 'Returns coded errors with node paths.',
    },
    {
      kind: 'Error',
      name: 'QueryValidationError',
      description: 'Thrown by assertQueryAst.',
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
    const doc = target.ownerDocument;
    const grid = createGrid<(typeof staff)[number]>({
      batching: 'sync',
      rows: staff,
      columns: [
        { id: 'name', field: 'name' },
        { id: 'salary', field: 'salary' },
      ],
      defaultColDef: { sortable: true },
      getRowId: (row) => row.name,
    });
    const demo = mountGridDemo(target, {
      grid,
      label: 'Employees',
      height: 200,
      selection: 'none',
      editable: [],
      hideStatus: true,
    });
    const caps = demo.box('Capabilities');
    const boxes = new Map<string, HTMLInputElement>();
    const group = doc.createElement('fieldset');
    const legend = doc.createElement('legend');
    legend.textContent = 'Field capabilities';
    group.append(legend);
    caps.append(group);
    for (const field of ['name', 'salary']) {
      for (const flag of flags) {
        const box = doc.createElement('input');
        box.type = 'checkbox';
        box.checked =
          flag === 'sortable' || (flag === 'filterable' && field === 'name');
        boxes.set(`${field}.${flag}`, box);
        const label = doc.createElement('label');
        label.append(box, ` ${field} ${flag}`);
        group.append(label, ' ');
      }
    }
    const filter = doc.createElement('input');
    filter.setAttribute('aria-label', 'Filter salary');
    filter.id = 'salary-filter';
    const tip = doc.createElement('span');
    tip.id = 'salary-filter-tip';
    tip.setAttribute('role', 'tooltip');
    filter.setAttribute('aria-describedby', tip.id);
    const ast = doc.createElement('textarea');
    ast.setAttribute('aria-label', 'Custom AST');
    ast.rows = 6;
    ast.value = JSON.stringify({
      sort: [{ columnId: 'ssn', direction: 'asc' }],
      filter: { columnId: 'salary', text: '1' },
    });
    const error = doc.createElement('p');
    error.setAttribute('role', 'alert');
    const status = demo.output('Validation result', '', 'Validation');
    demo.box('Validation').append(error);
    caps.append(filter, tip, ast);
    const schema = () => {
      const fields: Record<string, QuerySchemaField> = {};
      for (const field of ['name', 'salary'])
        fields[field] = {
          sortable: boxes.get(`${field}.sortable`)?.checked ?? false,
          filterable: boxes.get(`${field}.filterable`)?.checked ?? false,
          groupable: boxes.get(`${field}.groupable`)?.checked ?? false,
        };
      return createQuerySchema({ fields });
    };
    const sync = () => {
      const on = boxes.get('salary.filterable')?.checked === true;
      filter.setAttribute('aria-disabled', String(!on));
      filter.readOnly = !on;
      tip.textContent = on
        ? ''
        : 'Salary is display only and cannot be filtered.';
    };
    for (const box of boxes.values()) box.addEventListener('change', sync);
    demo.button('Validate', () => {
      error.textContent = '';
      status.value = '';
      let parsed: unknown;
      try {
        parsed = JSON.parse(ast.value);
      } catch {
        error.textContent = 'AST_INVALID at ast: not valid JSON';
        return;
      }
      const result = validateQueryAst(parsed, schema());
      if (result.valid) status.value = 'Valid AST';
      else
        error.textContent = result.errors
          .map((e) => `${e.code} at ${e.path}`)
          .join('; ');
    });
    sync();
  },
} satisfies Example;
