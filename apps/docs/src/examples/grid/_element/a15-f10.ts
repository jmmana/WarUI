import {
  defineWarGrid,
  validationFromJsonSchema,
  type WarGridElement,
} from '@warlockcode/warui-core';

interface Row {
  id: number;
  name: string;
  email: string;
  credit: number;
  country: string;
}

export function mount(target: HTMLElement) {
  defineWarGrid();
  const grid = document.createElement('war-grid') as WarGridElement<Row>;
  grid.gridOptions = { getRowId: (row) => row.id };
  grid.columns = [
    { id: 'name', field: 'name', header: 'Name', width: 150, editable: true },
    {
      id: 'email',
      field: 'email',
      header: 'Email',
      width: 220,
      editable: true,
    },
    {
      id: 'credit',
      field: 'credit',
      header: 'Credit limit',
      width: 150,
      editable: true,
    },
    {
      id: 'country',
      field: 'country',
      header: 'Country',
      width: 150,
      editable: true,
    },
  ];
  grid.rowData = [
    {
      id: 1,
      name: 'Ana',
      email: 'ana@example.com',
      credit: 500,
      country: 'CO',
    },
    {
      id: 2,
      name: 'Ben',
      email: 'ben@example.com',
      credit: 900,
      country: 'MX',
    },
    {
      id: 3,
      name: 'Cleo',
      email: 'cleo@example.com',
      credit: 1200,
      country: 'CO',
    },
    {
      id: 4,
      name: 'Dev',
      email: 'dev@example.com',
      credit: 300,
      country: 'PE',
    },
  ];
  const button = (label: string, run: () => void) => {
    const element = target.appendChild(document.createElement('button'));
    element.type = 'button';
    element.textContent = label;
    element.addEventListener('click', run);
  };
  const schema = document.createElement('textarea');
  schema.setAttribute('aria-label', 'JSON Schema');
  schema.rows = 10;
  schema.cols = 60;
  schema.value = JSON.stringify(
    {
      type: 'object',
      required: ['name'],
      properties: {
        name: { type: 'string', minLength: 2 },
        email: { type: 'string', format: 'email' },
        credit: { type: 'integer', minimum: 0, maximum: 1000 },
        country: { enum: ['CO', 'MX'], readOnly: true },
      },
    },
    null,
    2,
  );
  const notes = document.createElement('output');
  const apply = () => {
    const { rules, validators, rowValidators, unsupported } =
      validationFromJsonSchema(JSON.parse(schema.value));
    grid.validation = {
      rules,
      validators,
      rowValidators,
      trigger: 'load',
      summary: true,
    };
    notes.value = `Unsupported: ${unsupported.join(', ') || 'none'}`;
  };
  target.append(schema);
  button('Apply schema', apply);
  target.append(notes, grid);
  apply();
}
