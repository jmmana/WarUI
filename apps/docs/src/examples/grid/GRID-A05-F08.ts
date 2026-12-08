import {
  createGrid,
  createOperatorPolicy,
  type FilterFieldSpec,
  type FilterOp,
} from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { mountGridDemo } from './_demo/index.js';

const source = `const policy = createOperatorPolicy({
  fields,
  typeOperatorDefaults: { string: ['eq', 'contains', 'startsWith'] },
  fieldOperators: { notes: ['startsWith', 'eq'] },
});
policy.getAllowedOperators('notes'); // menu options
policy.validateOperators(ast); // OPERATOR_NOT_ALLOWED at filter.op`;

const fields: Record<string, FilterFieldSpec> = {
  subject: { type: 'string' },
  notes: { type: 'string' },
  priority: { type: 'enum', options: ['low', 'high'] },
  created: { type: 'date' },
};

export default {
  featureId: 'GRID-A05-F08',
  title: 'Operator allowlist per field and type',
  description:
    'Restrict filter operators per type and per field. Menus and validation share one rule source.',
  expectedBehavior:
    'The operator menu shows only allowed operators. A pasted AST that uses contains on notes fails with OPERATOR_NOT_ALLOWED at the exact node path.',
  controls: [],
  api: [
    {
      kind: 'Function',
      name: 'createOperatorPolicy',
      description:
        'Builds the allowlist from fields, type defaults and field overrides.',
    },
    {
      kind: 'Option',
      name: 'typeOperatorDefaults',
      description: 'Narrowed operators per field type.',
    },
    {
      kind: 'Option',
      name: 'fieldOperators',
      description: 'Per-field operators, taking precedence over type defaults.',
    },
    {
      kind: 'Error',
      name: 'OPERATOR_NOT_ALLOWED',
      description: 'Reported by validateOperators at the node path.',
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
    const rows = [
      {
        subject: 'Printer jam',
        notes: 'Tray 2',
        priority: 'high',
        created: '2024-03-01',
      },
      {
        subject: 'Password reset',
        notes: 'Locked out',
        priority: 'low',
        created: '2024-03-02',
      },
      {
        subject: 'VPN down',
        notes: 'Remote site',
        priority: 'high',
        created: '2024-03-04',
      },
    ];
    const grid = createGrid<(typeof rows)[number]>({
      batching: 'sync',
      rows,
      columns: Object.keys(fields).map((id) => ({
        id,
        field: id as keyof (typeof rows)[number],
      })),
      defaultColDef: { sortable: true },
      getRowId: (row) => row.subject,
    });
    const demo = mountGridDemo(target, {
      grid,
      label: 'Tickets',
      height: 200,
      selection: 'none',
      editable: [],
      hideStatus: true,
    });
    const contains = demo.toggle('Allow contains on text type', true, () => {
      policy = build();
      paint();
    });
    const fieldSelect = demo.select(
      'Field',
      Object.keys(fields).map((name) => [name, name] as const),
      () => paint(),
    );
    const menu = doc.createElement('ul');
    menu.setAttribute('role', 'listbox');
    menu.setAttribute('aria-label', 'Allowed operators');
    demo.box('Operators').append(menu);

    const ast = doc.createElement('textarea');
    ast.value = '{"field":"notes","op":"contains","value":"x"}';
    const astLabel = doc.createElement('label');
    astLabel.append('AST to validate ', ast);
    demo.box('AST').append(astLabel);
    const result = demo.output('Validation result', '', 'Validation');

    const build = () => {
      const stringOps: FilterOp[] = contains.checked
        ? ['eq', 'contains', 'startsWith']
        : ['eq', 'startsWith'];
      return createOperatorPolicy({
        fields,
        typeOperatorDefaults: { string: stringOps },
        fieldOperators: { notes: ['startsWith', 'eq'] },
      });
    };
    let policy = build();
    const paint = () => {
      menu.replaceChildren(
        ...policy.getAllowedOperators(fieldSelect.value).map((op) => {
          const li = doc.createElement('li');
          li.setAttribute('role', 'option');
          li.textContent = op;
          return li;
        }),
      );
    };
    demo.button('Validate', () => {
      let parsed: unknown;
      try {
        parsed = JSON.parse(ast.value);
      } catch {
        result.value = 'Invalid JSON';
        return;
      }
      const r = policy.validateOperators(parsed);
      result.value = r.valid
        ? 'Valid'
        : r.errors.map((e) => `${e.code} at ${e.path}`).join('; ');
    });
    paint();
  },
} satisfies Example;
