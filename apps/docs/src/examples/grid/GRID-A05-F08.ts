import {
  createOperatorPolicy,
  type FilterFieldSpec,
  type FilterOp,
} from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';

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
    const contains = doc.createElement('input');
    contains.type = 'checkbox';
    contains.checked = true;
    const containsLabel = doc.createElement('label');
    containsLabel.append(contains, ' Allow contains on text type');

    const fieldSelect = doc.createElement('select');
    for (const name of Object.keys(fields))
      fieldSelect.add(new Option(name, name));
    const fieldLabel = doc.createElement('label');
    fieldLabel.append('Field ', fieldSelect);

    const menu = doc.createElement('ul');
    menu.setAttribute('role', 'listbox');
    menu.setAttribute('aria-label', 'Allowed operators');

    const ast = doc.createElement('textarea');
    ast.value = '{"field":"notes","op":"contains","value":"x"}';
    const astLabel = doc.createElement('label');
    astLabel.append('AST to validate ', ast);
    const validate = doc.createElement('button');
    validate.type = 'button';
    validate.textContent = 'Validate';
    const result = doc.createElement('p');
    result.setAttribute('role', 'status');
    result.setAttribute('aria-label', 'Validation result');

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
    contains.addEventListener('change', () => {
      policy = build();
      paint();
    });
    fieldSelect.addEventListener('change', paint);
    validate.addEventListener('click', () => {
      let parsed: unknown;
      try {
        parsed = JSON.parse(ast.value);
      } catch {
        result.textContent = 'Invalid JSON';
        return;
      }
      const r = policy.validateOperators(parsed);
      result.textContent = r.valid
        ? 'Valid'
        : r.errors.map((e) => `${e.code} at ${e.path}`).join('; ');
    });
    target.append(containsLabel, fieldLabel, menu, astLabel, validate, result);
    paint();
  },
} satisfies Example;
