import {
  createCellValidation,
  createGrid,
  WarValidators,
  type CellValidation,
  type ValidationRule,
} from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';

interface Employee {
  id: number;
  name: string;
  email: string;
  age: number;
}

const source = `columns: [
  { id: 'Email', rules: [WarValidators.required({ trim: true }), WarValidators.email()] },
  { id: 'Age', rules: [WarValidators.integer(), WarValidators.min(18), WarValidators.max(70)] },
]`;

const seed: Employee[] = [
  { id: 1, name: 'Ada', email: 'ada@example.org', age: 34 },
  { id: 2, name: '', email: 'lin@example.org', age: 29 },
  { id: 3, name: 'Sam', email: 'not-an-email', age: 41 },
  { id: 4, name: 'Eve', email: 'eve@example.org', age: 17 },
];

export default {
  featureId: 'GRID-A15-F02',
  title: 'Built-in declarative rules',
  description:
    'Employee grid validated by declarative rules with localized messages.',
  expectedBehavior:
    'Seeded invalid cells are flagged on load. Switching the locale updates the messages. A custom template is interpolated.',
  controls: [
    {
      name: 'locale',
      label: 'Locale',
      type: 'select',
      default: 'en',
      options: [
        { value: 'en', label: 'English' },
        { value: 'de', label: 'Deutsch' },
        { value: 'ar', label: 'العربية' },
      ],
    },
    {
      name: 'email',
      label: 'Require email format',
      type: 'checkbox',
      default: true,
    },
    {
      name: 'template',
      label: 'Custom message for Age minimum',
      type: 'text',
      default: '',
    },
  ],
  api: [
    {
      kind: 'Property',
      name: 'columns[].rules',
      description: 'Declarative rules of a column.',
    },
    {
      kind: 'Property',
      name: 'validationMessages',
      description: 'Grid-level message templates by rule key.',
    },
    {
      kind: 'Property',
      name: 'locale',
      description: 'Locale of default messages.',
    },
    {
      kind: 'Method',
      name: 'WarValidators',
      description: 'Factories for rule objects.',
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
    const template = String(values.template ?? '');
    const locale = String(values.locale);
    const grid = createGrid<Employee>({
      batching: 'sync',
      rows: seed.map((row) => ({ ...row })),
      columns: [
        { id: 'Name', field: 'name' },
        { id: 'Email', field: 'email' },
        { id: 'Age', field: 'age' },
      ],
      getRowId: (row) => row.id,
    });
    const emailRules: ValidationRule[] = [
      WarValidators.required({ trim: true }),
      ...(values.email === true ? [WarValidators.email()] : []),
    ];
    const status = doc.createElement('p');
    status.setAttribute('role', 'status');
    status.setAttribute('aria-label', 'Validation status');
    const inputs = new Map<string, HTMLInputElement>();
    const messages = new Map<string, HTMLElement>();
    let ready = false;
    let validation: CellValidation | undefined;
    const paint = (rowId: string, field: string) => {
      const id = `${rowId}:${field}`;
      const input = inputs.get(id);
      const message = messages.get(id);
      if (!input || !message || !validation) return;
      const aria = validation.getCellAria(rowId, field);
      input.setAttribute('aria-invalid', String(aria.invalid));
      if (aria.describedBy)
        input.setAttribute('aria-describedby', aria.describedBy);
      else input.removeAttribute('aria-describedby');
      message.textContent = aria.message;
    };
    const summary = () => {
      if (validation)
        status.textContent = `${validation.getInvalidCount()} invalid cells`;
    };
    validation = createCellValidation(grid, {
      locale,
      columns: [
        {
          id: 'Name',
          rules: [WarValidators.required({ trim: true })],
        },
        { id: 'Email', rules: emailRules },
        {
          id: 'Age',
          rules: [
            WarValidators.integer(),
            {
              rule: 'min',
              value: 18,
              ...(template ? { message: template } : {}),
            },
            WarValidators.max(70),
          ],
        },
      ],
      getRowId: (row) => row.id,
      onCellValidationChange(event) {
        if (!ready) return;
        paint(event.rowId, event.field);
        summary();
      },
    });
    ready = true;
    const table = doc.createElement('table');
    table.lang = locale;
    table.dir = validation.getDirection();
    table.createCaption().textContent = 'Employees';
    const head = table.createTHead().insertRow();
    for (const label of ['Name', 'Email', 'Age']) {
      const th = doc.createElement('th');
      th.scope = 'col';
      th.textContent = label;
      head.append(th);
    }
    const body = table.createTBody();
    for (const row of grid.getState().rows) {
      const rowId = String(row.id);
      const tr = body.insertRow();
      for (const [field, prop] of [
        ['Name', 'name'],
        ['Email', 'email'],
        ['Age', 'age'],
      ] as const) {
        const cell = tr.insertCell();
        const input = doc.createElement('input');
        input.type = 'text';
        input.value = String(row[prop]);
        input.setAttribute('aria-label', `${field} for employee ${rowId}`);
        const message = doc.createElement('span');
        message.id = validation.getErrorId(rowId, field);
        const v = validation;
        input.addEventListener('change', () => {
          const text = input.value;
          const value =
            field === 'Age' &&
            text.trim() !== '' &&
            Number.isFinite(Number(text))
              ? Number(text)
              : text;
          v.commit(rowId, field, value);
        });
        cell.append(input, message);
        inputs.set(`${rowId}:${field}`, input);
        messages.set(`${rowId}:${field}`, message);
        paint(rowId, field);
      }
    }
    summary();
    target.append(table, status);
  },
} satisfies Example;
