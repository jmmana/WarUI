import {
  defineWarGrid,
  validationFromAnnotations,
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
  // What an ASP.NET endpoint would return for a Customer model.
  const { rules, unsupported } = validationFromAnnotations({
    version: 1,
    fields: {
      name: [
        { type: 'Required', errorMessage: 'A customer needs a name' },
        { type: 'StringLength', maximumLength: 20, minimumLength: 2 },
      ],
      email: [{ type: 'EmailAddress' }],
      credit: [{ type: 'Range', minimum: 0, maximum: 1000 }],
      country: [{ type: 'CreditCard' }],
    },
  });
  grid.validation = { rules, trigger: 'load', summary: true };
  const notes = document.createElement('p');
  notes.textContent = `Unsupported attributes: ${unsupported.join(', ')}`;
  target.append(notes, grid);
}
