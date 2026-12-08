import {
  defineWarGrid,
  validatorsFromControls,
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
  // In Angular: WarNgValidationAdapter from '@warlockcode/warui-angular/validators'
  // with Validators.required and Validators.email. Any ValidatorFn works.
  const email = (control: { value: unknown }) =>
    String(control.value).includes('@') ? null : { email: true };
  const countryCode = (control: { value: unknown }) =>
    Promise.resolve(
      /^[A-Z]{2}$/.test(String(control.value)) ? null : { country: true },
    );
  grid.validation = {
    validators: validatorsFromControls(
      {
        email: { ngValidators: [email] },
        country: { ngAsyncValidators: [countryCode] },
      },
      { country: 'Use a two-letter country code' },
    ),
    summary: true,
  };
  target.append(grid);
}
