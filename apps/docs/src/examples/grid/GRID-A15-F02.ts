import {
  createCellEditing,
  createCellValidation,
  createGrid,
  WarValidators,
  type CellValidation,
  type ValidationRule,
} from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import {
  mountGridDemo,
  renderValidatedCell,
  validatedEditing,
} from './_demo/index.js';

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
    const template = String(values.template ?? '');
    const locale = String(values.locale);
    const grid = createGrid<Employee>({
      batching: 'sync',
      rows: [
        ...seed.map((row) => ({ ...row })),
        ...Array.from({ length: 496 }, (_, i) => ({
          id: i + 5,
          name: `Employee ${i + 5}`,
          email: `employee${i + 5}@example.org`,
          age: 20 + (i % 40),
        })),
      ],
      columns: [
        { id: 'Name', field: 'name', header: 'Name', width: 180 },
        { id: 'Email', field: 'email', header: 'Email', width: 280 },
        { id: 'Age', field: 'age', header: 'Age', width: 280 },
      ],
      getRowId: (row) => row.id,
      defaultColDef: { sortable: true },
    });
    const emailRules: ValidationRule[] = [
      WarValidators.required({ trim: true }),
      ...(values.email === true ? [WarValidators.email()] : []),
    ];
    let status: HTMLOutputElement | undefined;
    let demoRef: ReturnType<typeof mountGridDemo<Employee>> | undefined;
    let validation: CellValidation | undefined;
    const summary = () => {
      if (validation && status)
        status.value = `${validation.getInvalidCount()} invalid cells`;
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
      onCellValidationChange() {
        demoRef?.refresh();
        summary();
      },
    });
    const prop = { Name: 'name', Email: 'email', Age: 'age' } as const;
    const demo = mountGridDemo(target, {
      grid,
      label: 'Employees',
      selection: 'none',
      editable: ['Name', 'Email', 'Age'],
      createEditing: (g) =>
        validatedEditing(
          createCellEditing(g, {
            columns: ['Name', 'Email', 'Age'].map((id) => ({
              id,
              editable: true,
            })),
          }),
          () => validation,
          {
            parse: (columnId, text) =>
              columnId === 'Age' &&
              text.trim() !== '' &&
              Number.isFinite(Number(text))
                ? Number(text)
                : text,
          },
        ),
      renderCell: (cell, row, columnId, value) => {
        if (!validation || !(columnId in prop)) return false;
        renderValidatedCell(
          cell,
          validation,
          String(row.id),
          columnId,
          String(value),
        );
      },
    });
    demoRef = demo;
    demo.view.gridElement.lang = locale;
    demo.view.gridElement.dir = validation.getDirection();
    status = demo.output('Validation status', '', 'Validation');
    summary();
  },
} satisfies Example;
